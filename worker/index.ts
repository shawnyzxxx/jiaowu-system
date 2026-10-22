import { extractText } from 'unpdf'

interface Env {
  DB: D1Database
  ASSETS: Fetcher
  SMS_ACCESS_KEY_ID?: string
  SMS_ACCESS_KEY_SECRET?: string
  SMS_SIGN_NAME?: string
  SMS_TEMPLATE_CODE?: string
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json',
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET,POST,OPTIONS',
      'access-control-allow-headers': 'content-type',
    },
  })
}

const PALETTE = ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6']
function colorFor(id: string): string {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997
  return PALETTE[h % PALETTE.length]
}

function scoreToGpa(score: number): number {
  if (score >= 90) return 4.0
  if (score >= 85) return 3.7
  if (score >= 82) return 3.3
  if (score >= 78) return 3.0
  if (score >= 75) return 2.7
  if (score >= 72) return 2.3
  if (score >= 68) return 2.0
  if (score >= 64) return 1.5
  if (score >= 60) return 1.0
  return 0
}

function scoreToLevel(score: number): string {
  if (score >= 90) return '优秀'
  if (score >= 80) return '良好'
  if (score >= 70) return '中等'
  if (score >= 60) return '及格'
  return '不及格'
}

interface ParsedRow {
  student_id: string
  name: string
  score: number
}

function parseScoreRows(text: string, students: { student_id: string; name: string }[]): ParsedRow[] {
  const rows: ParsedRow[] = []
  const nameById = new Map(students.map(s => [s.student_id, s.name]))
  const ids = students.map(s => s.student_id)

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    // 跳过表头行（含学号/姓名/成绩等关键词，且不含具体学号）
    if (/学号|姓名|序号|成绩单|课程|绩点|学分|班级|总评/.test(line) && !/\d{6,}/.test(line)) continue

    let sid: string | undefined
    for (const id of ids) {
      if (line.includes(id)) {
        sid = id
        break
      }
    }
    if (!sid) continue

    const nums = line.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? []
    const sidNum = Number(sid)
    const candidates = nums.filter(n => n >= 0 && n <= 100 && n !== sidNum)
    // 成绩通常在 40-100；退而求其次取 >6（排除学分 1-6 和绩点 0-4）；最后任意 0-100
    const score = candidates.filter(n => n >= 40).pop() ?? candidates.filter(n => n > 6).pop() ?? candidates.pop()
    if (score == null) continue
    rows.push({ student_id: sid, name: nameById.get(sid) ?? '', score })
  }
  return rows
}

async function loadStudents(env: Env): Promise<{ student_id: string; name: string }[]> {
  const { results } = await env.DB.prepare('SELECT student_id, name FROM students').all()
  return results as unknown as { student_id: string; name: string }[]
}

async function upsertGrade(env: Env, r: ParsedRow, courseCode: string, courseName: string, semester: string, teacherId: string): Promise<void> {
  const gp = scoreToGpa(r.score)
  const level = scoreToLevel(r.score)
  const existing = await env.DB.prepare('SELECT id FROM grades WHERE student_id = ? AND course_code = ? AND semester = ?')
    .bind(r.student_id, courseCode, semester)
    .first<{ id: number }>()
  if (existing) {
    await env.DB.prepare('UPDATE grades SET score = ?, grade_point = ?, grade_level = ?, course_name = ?, teacher_id = ? WHERE id = ?')
      .bind(r.score, gp, level, courseName, teacherId, existing.id)
      .run()
  } else {
    await env.DB.prepare('INSERT INTO grades (student_id, course_code, course_name, score, grade_point, grade_level, semester, teacher_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(r.student_id, courseCode, courseName, r.score, gp, level, semester, teacherId)
      .run()
  }
}

async function handleLogin(request: Request, env: Env): Promise<Response> {
  const body = (await request.json()) as { account?: string; password?: string }
  const account = String(body.account ?? '')
  const password = String(body.password ?? '')
  if (!account || !password) return json({ error: '请输入账号和密码' }, 400)

  const admin = await env.DB.prepare('SELECT * FROM admins WHERE id = ?').bind(account).first<Record<string, unknown>>()
  if (admin && admin.password === password) {
    return json({ id: admin.id, role: 'admin', name: admin.name, college: (admin.college as string) ?? '教务处', phone: '', email: '', avatarColor: '#10233f', status: 'active' })
  }

  const teacher = await env.DB.prepare('SELECT * FROM teachers WHERE teacher_id = ?').bind(account).first<Record<string, unknown>>()
  if (teacher && teacher.password === password) {
    return json({ id: teacher.teacher_id, role: 'teacher', name: teacher.name, college: teacher.department, title: teacher.title, phone: teacher.phone ?? '', email: teacher.email ?? '', avatarColor: colorFor(String(teacher.teacher_id)), status: 'active' })
  }
  if (teacher) return json({ error: '账号或密码错误' }, 401)

  const student = await env.DB.prepare('SELECT * FROM students WHERE student_id = ?').bind(account).first<Record<string, unknown>>()
  if (student && student.password === password) {
    const status = student.status === '在读' ? 'active' : (student.status as string)
    return json({ id: student.student_id, role: 'student', name: student.name, college: student.college, major: student.major, className: student.class_name, admissionYear: student.enrollment_year, phone: student.phone ?? '', email: student.email ?? '', avatarColor: colorFor(String(student.student_id)), status })
  }
  if (student) return json({ error: '账号或密码错误' }, 401)

  return json({ error: '账号或密码错误' }, 401)
}

async function handleChangePassword(request: Request, env: Env): Promise<Response> {
  const body = (await request.json()) as { id?: string; role?: string; oldPassword?: string; newPassword?: string }
  const id = String(body.id ?? '')
  const role = String(body.role ?? '')
  const oldPassword = String(body.oldPassword ?? '')
  const newPassword = String(body.newPassword ?? '')
  if (newPassword.length < 6) return json({ error: '新密码至少 6 位' }, 400)

  let table = ''
  let col = ''
  if (role === 'admin') { table = 'admins'; col = 'id' }
  else if (role === 'teacher') { table = 'teachers'; col = 'teacher_id' }
  else { table = 'students'; col = 'student_id' }

  const row = await env.DB.prepare(`SELECT password FROM ${table} WHERE ${col} = ?`).bind(id).first<{ password: string }>()
  if (!row || row.password !== oldPassword) return json({ error: '原密码不正确' }, 400)
  await env.DB.prepare(`UPDATE ${table} SET password = ? WHERE ${col} = ?`).bind(newPassword, id).run()
  return json({ ok: true })
}

async function handlePdfImport(request: Request, env: Env): Promise<Response> {
  const form = await request.formData()
  const file = form.get('file')
  const courseCode = String(form.get('course_code') ?? '')
  const courseName = String(form.get('course_name') ?? '')
  const semester = String(form.get('semester') ?? '')
  const teacherId = String(form.get('teacher_id') ?? '')
  const dryRun = form.get('dry_run') === 'true'

  if (!courseCode || !semester) return json({ error: '缺少课程或学期' }, 400)
  if (!(file instanceof File)) return json({ error: '缺少文件' }, 400)

  const buf = new Uint8Array(await file.arrayBuffer())
  const { text } = await extractText(buf, { mergePages: true })
  const students = await loadStudents(env)
  const rows = parseScoreRows(text, students)

  await env.DB.prepare('INSERT INTO pdf_imports (file_name, file_size, extracted_text, import_type, status) VALUES (?, ?, ?, ?, ?)')
    .bind(file.name, file.size, text, 'score', dryRun ? 'preview' : 'done')
    .run()

  if (!dryRun) {
    for (const r of rows) await upsertGrade(env, r, courseCode, courseName, semester, teacherId)
  }
  return json({ rows, count: rows.length, dryRun, file: file.name })
}

async function handleCsvImport(request: Request, env: Env): Promise<Response> {
  const form = await request.formData()
  const file = form.get('file')
  const courseCode = String(form.get('course_code') ?? '')
  const courseName = String(form.get('course_name') ?? '')
  const semester = String(form.get('semester') ?? '')
  const teacherId = String(form.get('teacher_id') ?? '')
  const dryRun = form.get('dry_run') === 'true'

  if (!courseCode || !semester) return json({ error: '缺少课程或学期' }, 400)
  if (!(file instanceof File)) return json({ error: '缺少文件' }, 400)

  const text = await file.text()
  const students = await loadStudents(env)
  const rows = parseScoreRows(text, students)

  if (!dryRun) {
    for (const r of rows) await upsertGrade(env, r, courseCode, courseName, semester, teacherId)
  }
  return json({ rows, count: rows.length, dryRun, file: file.name })
}

async function findUser(env: Env, id: string, role: string): Promise<Record<string, unknown> | null> {
  if (role === 'admin') return env.DB.prepare('SELECT * FROM admins WHERE id = ?').bind(id).first<Record<string, unknown>>()
  if (role === 'teacher') return env.DB.prepare('SELECT * FROM teachers WHERE teacher_id = ?').bind(id).first<Record<string, unknown>>()
  return env.DB.prepare('SELECT * FROM students WHERE student_id = ?').bind(id).first<Record<string, unknown>>()
}

function toUser(row: Record<string, unknown>, role: string): Record<string, unknown> {
  if (role === 'admin') return { id: row.id, role, name: row.name, college: row.college ?? '教务处', phone: '', email: '', avatarColor: '#10233f', status: 'active' }
  if (role === 'teacher') return { id: row.teacher_id, role, name: row.name, college: row.department, title: row.title, phone: row.phone ?? '', email: row.email ?? '', avatarColor: colorFor(String(row.teacher_id)), status: 'active' }
  return { id: row.student_id, role, name: row.name, college: row.college, major: row.major, className: row.class_name, admissionYear: row.enrollment_year, phone: row.phone ?? '', email: row.email ?? '', avatarColor: colorFor(String(row.student_id)), status: row.status === '在读' ? 'active' : String(row.status) }
}

function randomCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000))
}

function aliyunPercentEncode(str: string): string {
  return encodeURIComponent(str).replace(/\+/g, '%20').replace(/\*/g, '%2A').replace(/%7E/g, '~')
}

async function hmacSha1(key: string, data: string): Promise<string> {
  const enc = new TextEncoder()
  const keyData = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', keyData, enc.encode(data))
  let bin = ''
  const bytes = new Uint8Array(sig)
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i])
  return btoa(bin)
}

async function aliyunRpc(env: Env, action: string, bizParams: Record<string, string>): Promise<Record<string, unknown>> {
  const params: Record<string, string> = {
    AccessKeyId: env.SMS_ACCESS_KEY_ID!,
    Action: action,
    Format: 'JSON',
    RegionId: 'cn-hangzhou',
    SignatureMethod: 'HMAC-SHA1',
    SignatureNonce: crypto.randomUUID(),
    SignatureVersion: '1.0',
    Timestamp: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
    Version: '2017-05-25',
    ...bizParams,
  }
  const canonical = Object.keys(params)
    .sort()
    .map(k => `${aliyunPercentEncode(k)}=${aliyunPercentEncode(params[k])}`)
    .join('&')
  const stringToSign = `GET&${aliyunPercentEncode('/')}&${aliyunPercentEncode(canonical)}`
  const signature = await hmacSha1(`${env.SMS_ACCESS_KEY_SECRET!}&`, stringToSign)
  const url = `https://dypnsapi.aliyuncs.com/?${canonical}&Signature=${aliyunPercentEncode(signature)}`
  const res = await fetch(url, { method: 'GET' })
  return (await res.json()) as Record<string, unknown>
}

async function sendSmsVerifyCode(env: Env, phone: string): Promise<string | null> {
  const data = await aliyunRpc(env, 'SendSmsVerifyCode', {
    PhoneNumber: phone,
    SignName: env.SMS_SIGN_NAME!,
    TemplateCode: env.SMS_TEMPLATE_CODE!,
    TemplateParam: '{"code":"##code##"}',
    CodeType: '1',
    CodeLength: '6',
    ReturnVerifyCode: 'true',
  })
  if (data.Code !== 'OK') throw new Error(`短信发送失败：${data.Message ?? data.Code}`)
  const model = data.Model as { VerifyCode?: string } | undefined
  return model?.VerifyCode ?? null
}

async function checkSmsVerifyCode(env: Env, phone: string, code: string): Promise<boolean> {
  const data = await aliyunRpc(env, 'CheckSmsVerifyCode', {
    PhoneNumber: phone,
    VerifyCode: code,
  })
  return data.Code === 'OK'
}

async function handleSmsSend(request: Request, env: Env): Promise<Response> {
  const body = (await request.json()) as { phone?: string }
  const phone = String(body.phone ?? '')
  if (!/^1\d{10}$/.test(phone)) return json({ error: '手机号格式不正确' }, 400)
  const stu = await env.DB.prepare('SELECT student_id FROM students WHERE phone = ?').bind(phone).first()
  const tea = await env.DB.prepare('SELECT teacher_id FROM teachers WHERE phone = ?').bind(phone).first()
  if (!stu && !tea) return json({ error: '该手机号未绑定账号' }, 400)

  const configured = env.SMS_ACCESS_KEY_ID && env.SMS_ACCESS_KEY_SECRET && env.SMS_SIGN_NAME && env.SMS_TEMPLATE_CODE
  if (configured) {
    try {
      const returnedCode = await sendSmsVerifyCode(env, phone)
      return json({ ok: true, devCode: returnedCode ?? undefined })
    } catch (e) {
      return json({ error: (e as Error).message }, 500)
    }
  }

  // 未配置短信服务商：本地生成验证码并存库，便于联调
  const code = randomCode()
  const expiresAt = Date.now() + 5 * 60 * 1000
  await env.DB.prepare('INSERT INTO sms_codes (phone, code, expires_at) VALUES (?, ?, ?) ON CONFLICT(phone) DO UPDATE SET code = excluded.code, expires_at = excluded.expires_at')
    .bind(phone, code, expiresAt)
    .run()
  return json({ ok: true, devCode: code })
}

async function handleSmsVerify(request: Request, env: Env): Promise<Response> {
  const body = (await request.json()) as { phone?: string; code?: string }
  const phone = String(body.phone ?? '')
  const code = String(body.code ?? '')
  const configured = env.SMS_ACCESS_KEY_ID && env.SMS_ACCESS_KEY_SECRET && env.SMS_SIGN_NAME && env.SMS_TEMPLATE_CODE
  if (configured) {
    try {
      const ok = await checkSmsVerifyCode(env, phone, code)
      if (!ok) return json({ error: '验证码错误或已过期' }, 400)
    } catch (e) {
      return json({ error: (e as Error).message }, 500)
    }
  } else {
    const row = await env.DB.prepare('SELECT code, expires_at FROM sms_codes WHERE phone = ?').bind(phone).first<{ code: string; expires_at: number }>()
    if (!row || row.code !== code) return json({ error: '验证码错误' }, 400)
    if (row.expires_at < Date.now()) return json({ error: '验证码已过期' }, 400)
    await env.DB.prepare('DELETE FROM sms_codes WHERE phone = ?').bind(phone).run()
  }
  const stu = await env.DB.prepare('SELECT * FROM students WHERE phone = ?').bind(phone).first<Record<string, unknown>>()
  if (stu) return json(toUser(stu, 'student'))
  const tea = await env.DB.prepare('SELECT * FROM teachers WHERE phone = ?').bind(phone).first<Record<string, unknown>>()
  if (tea) return json(toUser(tea, 'teacher'))
  return json({ error: '未找到用户' }, 400)
}

async function handleQrCreate(env: Env): Promise<Response> {
  const token = crypto.randomUUID()
  const expiresAt = Date.now() + 5 * 60 * 1000
  await env.DB.prepare('INSERT INTO qr_sessions (token, status, expires_at) VALUES (?, ?, ?)').bind(token, 'pending', expiresAt).run()
  return json({ token })
}

async function handleQrStatus(request: Request, env: Env): Promise<Response> {
  const token = new URL(request.url).searchParams.get('token') ?? ''
  const row = await env.DB.prepare('SELECT * FROM qr_sessions WHERE token = ?').bind(token).first<Record<string, unknown>>()
  if (!row || (row.expires_at as number) < Date.now()) return json({ status: 'expired' })
  if (row.status === 'confirmed') {
    const user = await findUser(env, String(row.user_id), String(row.role))
    return json({ status: 'confirmed', user: user ? toUser(user, String(row.role)) : null })
  }
  return json({ status: row.status })
}

async function handleQrConfirm(request: Request, env: Env): Promise<Response> {
  const body = (await request.json()) as { token?: string; userId?: string; role?: string }
  const token = String(body.token ?? '')
  const userId = String(body.userId ?? '')
  const role = String(body.role ?? '')
  if (!token || !userId) return json({ error: '参数错误' }, 400)
  const row = await env.DB.prepare('SELECT * FROM qr_sessions WHERE token = ?').bind(token).first<Record<string, unknown>>()
  if (!row || (row.expires_at as number) < Date.now()) return json({ error: '二维码已失效' }, 400)
  await env.DB.prepare('UPDATE qr_sessions SET status = ?, user_id = ?, role = ? WHERE token = ?').bind('confirmed', userId, role, token).run()
  return json({ ok: true })
}

async function handleProfileGet(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const id = url.searchParams.get('id') ?? ''
  const role = url.searchParams.get('role') ?? ''
  const user = await findUser(env, id, role)
  if (!user) return json({ error: '未找到用户' }, 404)
  return json(toUser(user, role))
}

async function handleProfileUpdate(request: Request, env: Env): Promise<Response> {
  const body = (await request.json()) as { id?: string; role?: string; phone?: string; email?: string }
  const id = String(body.id ?? '')
  const role = String(body.role ?? '')
  const phone = String(body.phone ?? '')
  const email = String(body.email ?? '')
  if (role === 'teacher') {
    await env.DB.prepare('UPDATE teachers SET phone = ?, email = ? WHERE teacher_id = ?').bind(phone, email, id).run()
  } else if (role === 'student') {
    await env.DB.prepare('UPDATE students SET phone = ?, email = ? WHERE student_id = ?').bind(phone, email, id).run()
  }
  return json({ ok: true })
}

async function handleStats(env: Env): Promise<Response> {
  const [students, teachers, courses, schedule] = await Promise.all([
    env.DB.prepare('SELECT COUNT(*) AS c FROM students').first<{ c: number }>(),
    env.DB.prepare('SELECT COUNT(*) AS c FROM teachers').first<{ c: number }>(),
    env.DB.prepare('SELECT COUNT(*) AS c FROM courses').first<{ c: number }>(),
    env.DB.prepare('SELECT COUNT(*) AS c FROM schedule').first<{ c: number }>(),
  ])
  return json({ students: students?.c ?? 0, teachers: teachers?.c ?? 0, courses: courses?.c ?? 0, schedule: schedule?.c ?? 0 })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (request.method === 'OPTIONS') return json(null, 204)

    if (url.pathname.startsWith('/api/')) {
      try {
        if (url.pathname === '/api/auth/login' && request.method === 'POST') return await handleLogin(request, env)
        if (url.pathname === '/api/auth/change-password' && request.method === 'POST') return await handleChangePassword(request, env)

        if (url.pathname === '/api/health' && request.method === 'GET') {
          const r = await env.DB.prepare('SELECT 1 AS ok').first()
          return json({ ok: true, db: !!r })
        }
        if (url.pathname === '/api/auth/sms/send' && request.method === 'POST') return await handleSmsSend(request, env)
        if (url.pathname === '/api/auth/sms/verify' && request.method === 'POST') return await handleSmsVerify(request, env)
        if (url.pathname === '/api/auth/qr/create' && request.method === 'POST') return await handleQrCreate(env)
        if (url.pathname === '/api/auth/qr/status' && request.method === 'GET') return await handleQrStatus(request, env)
        if (url.pathname === '/api/auth/qr/confirm' && request.method === 'POST') return await handleQrConfirm(request, env)
        if (url.pathname === '/api/stats' && request.method === 'GET') return await handleStats(env)
        if (url.pathname === '/api/profile' && request.method === 'GET') return await handleProfileGet(request, env)
        if (url.pathname === '/api/profile' && request.method === 'POST') return await handleProfileUpdate(request, env)
        if (url.pathname === '/api/semesters' && request.method === 'GET') {
          const { results } = await env.DB.prepare('SELECT * FROM semesters ORDER BY ord').all()
          return json(results)
        }
        if (url.pathname === '/api/semesters/current' && request.method === 'POST') {
          const body = (await request.json()) as { id?: string }
          const id = String(body.id ?? '')
          await env.DB.prepare('UPDATE semesters SET current = 0').run()
          await env.DB.prepare('UPDATE semesters SET current = 1 WHERE id = ?').bind(id).run()
          return json({ ok: true })
        }
        if (url.pathname === '/api/students' && request.method === 'GET') {
          const { results } = await env.DB.prepare('SELECT id, student_id, name, gender, class_name, major, college, enrollment_year, phone, email, status FROM students ORDER BY student_id').all()
          return json(results)
        }
        if (url.pathname === '/api/teachers' && request.method === 'GET') {
          const { results } = await env.DB.prepare('SELECT id, teacher_id, name, gender, title, department, phone, email FROM teachers ORDER BY teacher_id').all()
          return json(results)
        }
        if (url.pathname === '/api/courses' && request.method === 'GET') {
          const { results } = await env.DB.prepare('SELECT * FROM courses ORDER BY course_code').all()
          return json(results)
        }
        if (url.pathname === '/api/notifications' && request.method === 'GET') {
          const role = url.searchParams.get('role')
          let sql = 'SELECT * FROM notifications'
          if (role) sql += ' WHERE target_role IS NULL OR target_role = ?'
          const { results } = role
            ? await env.DB.prepare(`${sql} ORDER BY id DESC`).bind(role).all()
            : await env.DB.prepare(`${sql} ORDER BY id DESC`).all()
          return json(results)
        }
        if (url.pathname === '/api/grades' && request.method === 'GET') {
          const studentId = url.searchParams.get('student_id')
          const semester = url.searchParams.get('semester')
          const teacherId = url.searchParams.get('teacher_id')
          const conds: string[] = []
          const params: (string | number | null)[] = []
          if (studentId) { conds.push('student_id = ?'); params.push(studentId) }
          if (semester) { conds.push('semester = ?'); params.push(semester) }
          if (teacherId) { conds.push('teacher_id = ?'); params.push(teacherId) }
          let sql = 'SELECT * FROM grades'
          if (conds.length) sql += ' WHERE ' + conds.join(' AND ')
          sql += ' ORDER BY semester DESC, course_code'
          const { results } = await env.DB.prepare(sql).bind(...params).all()
          return json(results)
        }
        if (url.pathname === '/api/schedule' && request.method === 'GET') {
          const studentId = url.searchParams.get('student_id')
          const teacherId = url.searchParams.get('teacher_id')
          const semester = url.searchParams.get('semester')
          const base = 'SELECT s.id, s.course_code, s.teacher_id, s.class_name, s.day_of_week, s.start_slot, s.end_slot, s.weeks, s.location, s.semester, c.course_name, t.name AS teacher_name FROM schedule s LEFT JOIN courses c ON c.course_code = s.course_code LEFT JOIN teachers t ON t.teacher_id = s.teacher_id'
          if (studentId) {
            const stu = await env.DB.prepare('SELECT class_name FROM students WHERE student_id = ?').bind(studentId).first<{ class_name: string | null }>()
            if (!stu?.class_name) return json([])
            if (semester) {
              const { results } = await env.DB.prepare(`${base} WHERE s.class_name = ? AND s.semester = ? ORDER BY s.day_of_week, s.start_slot`).bind(stu.class_name, semester).all()
              return json(results)
            }
            const { results } = await env.DB.prepare(`${base} WHERE s.class_name = ? ORDER BY s.semester DESC, s.day_of_week, s.start_slot`).bind(stu.class_name).all()
            return json(results)
          }
          if (teacherId) {
            if (semester) {
              const { results } = await env.DB.prepare(`${base} WHERE s.teacher_id = ? AND s.semester = ? ORDER BY s.day_of_week, s.start_slot`).bind(teacherId, semester).all()
              return json(results)
            }
            const { results } = await env.DB.prepare(`${base} WHERE s.teacher_id = ? ORDER BY s.semester DESC, s.day_of_week, s.start_slot`).bind(teacherId).all()
            return json(results)
          }
          if (semester) {
            const { results } = await env.DB.prepare(`${base} WHERE s.semester = ? ORDER BY s.day_of_week, s.start_slot`).bind(semester).all()
            return json(results)
          }
          const { results } = await env.DB.prepare(`${base} ORDER BY s.semester DESC, s.day_of_week, s.start_slot`).all()
          return json(results)
        }
        if (url.pathname === '/api/roster' && request.method === 'GET') {
          const courseCode = url.searchParams.get('course_code')
          const semester = url.searchParams.get('semester')
          if (!courseCode) return json({ error: '缺少课程' }, 400)
          let sql = 'SELECT DISTINCT class_name FROM schedule WHERE course_code = ?'
          const params: (string | null)[] = [courseCode]
          if (semester) { sql += ' AND semester = ?'; params.push(semester) }
          const { results: clsRows } = await env.DB.prepare(sql).bind(...params).all<{ class_name: string }>()
          const classNames = clsRows.map(r => r.class_name)
          if (!classNames.length) return json({ class_names: [], students: [] })
          const ph = classNames.map(() => '?').join(',')
          const { results: students } = await env.DB.prepare(`SELECT student_id, name FROM students WHERE class_name IN (${ph}) ORDER BY student_id`).bind(...classNames).all()
          return json({ class_names: classNames, students })
        }
        if (url.pathname === '/api/pdf/import' && request.method === 'POST') return await handlePdfImport(request, env)
        if (url.pathname === '/api/import/csv' && request.method === 'POST') return await handleCsvImport(request, env)

        return json({ error: 'not found' }, 404)
      } catch (e) {
        return json({ error: (e as Error).message }, 500)
      }
    }

    return env.ASSETS.fetch(request)
  },
}
