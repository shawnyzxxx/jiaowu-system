import { extractText } from 'unpdf'

interface Env {
  DB: D1Database
  ASSETS: Fetcher
  AI?: { run: (model: string, input: Record<string, unknown>) => Promise<{ response?: string }> }
  DEEPSEEK_API_KEY?: string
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

const DEEPSEEK_MODEL = 'deepseek-chat'

async function runDeepSeek(env: Env, prompt: string): Promise<string> {
  const ak = env.DEEPSEEK_API_KEY
  if (!ak) throw new Error(未配置 DEEPSEEK_API_KEY 环境变量)
  const res = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${ak}`,
    },
    body: JSON.stringify({
      model: DEEPSEEK_MODEL,
      messages: [
        { role: 'system', content: '你是教务数据提取助手。你必须只输出一个 JSON 数组，不要输出任何解释、markdown 或其他文字。不要编造文本中不存在的记录。' },
        { role: 'user', content: prompt },
      ],
      max_tokens: 2000,
      temperature: 0,
    }),
  })
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[]; error?: { message?: string } }
  if (data.error) throw new Error(`DeepSeek 错误：${data.error.message ?? '未知'}`)
  return data.choices?.[0]?.message?.content ?? ''
}

interface AiRow {
  student_id: string
  name: string
  class_name: string
  course: string
  score: number
  semester: string
}

async function extractRowsWithAI(env: Env, text: string): Promise<AiRow[]> {
  const prompt = `请从下面的文本中提取每条学生成绩记录，字段为：学号、姓名、班级、课程、成绩、学期。
规则：学号为 8-12 位数字；成绩为 0-100 的数字；其他字段按文本判断，缺失则为空字符串。
文本中实际存在几条记录，就输出几条，绝对不要重复或凭空编造。

文本如下：
${text}`

  const run = () => runDeepSeek(env, prompt)
  let parsed = tryParseRows(await run())
  if (!parsed) {
    const retry = await run()
    parsed = tryParseRows(retry)
    if (!parsed) throw new Error(`AI 返回结果无法解析：${retry.slice(0, 300)}`)
  }
  const rows = dedupeRows(parsed)
  // 缺失的学期从其他行推断补齐
  const semester = rows.find(r => r.semester)?.semester
  if (semester) {
    for (const r of rows) if (!r.semester) r.semester = semester
  }
  return rows
}

function tryParseRows(raw: string): Record<string, unknown>[] | null {
  const cleaned = raw.replace(/```json|```/g, '').trim()
  const start = cleaned.indexOf('[')
  const end = cleaned.lastIndexOf(']')
  if (start >= 0 && end > start) {
    try {
      return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>[]
    } catch {
      /* fall through */
    }
  }
  const s2 = cleaned.indexOf('{')
  const e2 = cleaned.lastIndexOf('}')
  if (s2 >= 0 && e2 > s2) {
    try {
      const obj = JSON.parse(cleaned.slice(s2, e2 + 1)) as Record<string, unknown>
      return [obj]
    } catch {
      /* fall through */
    }
  }
  return null
}

function dedupeRows(arr: Record<string, unknown>[]): AiRow[] {
  const seen = new Set<string>()
  return arr
    .map(r => ({
      student_id: String(r.学号 ?? r.student_id ?? '').trim(),
      name: String(r.姓名 ?? r.name ?? '').trim(),
      class_name: String(r.班级 ?? r.class_name ?? '').trim(),
      course: String(r.课程 ?? r.course ?? r.course_name ?? '').trim(),
      score: Number(r.成绩 ?? r.score ?? 0),
      semester: String(r.学期 ?? r.semester ?? '').trim(),
    }))
    .filter(r => {
      if (!r.student_id || !r.course || r.score <= 0) return false
      const key = `${r.student_id}|${r.course}|${r.score}|${r.semester}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
}

async function autoImportRows(env: Env, rows: AiRow[]): Promise<number> {
  let count = 0
  for (const r of rows) {
    const stu = await env.DB.prepare('SELECT student_id FROM students WHERE student_id = ?').bind(r.student_id).first()
    if (!stu) {
      await env.DB.prepare('INSERT INTO students (student_id, name, class_name, major, college, enrollment_year, phone, email, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(r.student_id, r.name || `学生${r.student_id.slice(-4)}`, r.class_name || null, null, null, null, '', '', '在读')
        .run()
    } else if (r.name) {
      await env.DB.prepare('UPDATE students SET name = ?, class_name = COALESCE(?, class_name) WHERE student_id = ?')
        .bind(r.name, r.class_name || null, r.student_id)
        .run()
    }

    const course = await env.DB.prepare('SELECT course_code FROM courses WHERE course_name = ?').bind(r.course).first<{ course_code: string }>()
    let courseCode: string
    if (course) {
      courseCode = course.course_code
    } else {
      courseCode = 'C' + String(Math.floor(1000 + Math.random() * 9000))
      await env.DB.prepare('INSERT INTO courses (course_code, course_name, credit, hours, course_type, teacher_id, semester) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(courseCode, r.course, 3, 48, '必修', null, r.semester || null)
        .run()
    }

    const gp = scoreToGpa(r.score)
    const level = scoreToLevel(r.score)
    const existing = await env.DB.prepare('SELECT id FROM grades WHERE student_id = ? AND course_code = ? AND semester = ?').bind(r.student_id, courseCode, r.semester).first<{ id: number }>()
    if (existing) {
      await env.DB.prepare('UPDATE grades SET score = ?, grade_point = ?, grade_level = ?, course_name = ? WHERE id = ?').bind(r.score, gp, level, r.course, existing.id).run()
    } else {
      await env.DB.prepare('INSERT INTO grades (student_id, course_code, course_name, score, grade_point, grade_level, semester, teacher_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(r.student_id, courseCode, r.course, r.score, gp, level, r.semester, null)
        .run()
    }
    count++
  }
  return count
}

async function handleAiImport(request: Request, env: Env): Promise<Response> {
  const form = await request.formData()
  const file = form.get('file')
  const dryRun = form.get('dry_run') === 'true'
  if (!(file instanceof File)) return json({ error: '缺少文件' }, 400)
  const buf = new Uint8Array(await file.arrayBuffer())
  const { text } = await extractText(buf, { mergePages: true })
  const rows = await extractRowsWithAI(env, text)
  if (dryRun) return json({ rows, count: rows.length, dryRun })
  const count = await autoImportRows(env, rows)
  return json({ rows, count, dryRun })
}

async function handleAdminUserCreate(request: Request, env: Env): Promise<Response> {
  const b = (await request.json()) as Record<string, unknown>
  const role = String(b.role ?? '')
  const id = String(b.id ?? '')
  if (!role || !id) return json({ error: '缺少角色或账号' }, 400)
  if (role === 'student') {
    const ex = await env.DB.prepare('SELECT student_id FROM students WHERE student_id = ?').bind(id).first()
    if (ex) return json({ error: '该学号已存在' }, 400)
    await env.DB.prepare('INSERT INTO students (student_id, name, gender, class_name, major, college, enrollment_year, phone, email, password, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, String(b.name ?? ''), String(b.gender ?? ''), b.class_name ? String(b.class_name) : null, b.major ? String(b.major) : null, b.college ? String(b.college) : null, b.enrollment_year ? Number(b.enrollment_year) : null, String(b.phone ?? ''), String(b.email ?? ''), String(b.password ?? '123456'), String(b.status ?? '在读'))
      .run()
  } else if (role === 'teacher') {
    const ex = await env.DB.prepare('SELECT teacher_id FROM teachers WHERE teacher_id = ?').bind(id).first()
    if (ex) return json({ error: '该工号已存在' }, 400)
    await env.DB.prepare('INSERT INTO teachers (teacher_id, name, gender, title, department, phone, email, password) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, String(b.name ?? ''), String(b.gender ?? ''), b.title ? String(b.title) : null, b.college ? String(b.college) : null, String(b.phone ?? ''), String(b.email ?? ''), String(b.password ?? '123456'))
      .run()
  } else {
    return json({ error: '角色错误' }, 400)
  }
  return json({ ok: true })
}

async function handleAdminUserUpdate(request: Request, env: Env): Promise<Response> {
  const b = (await request.json()) as Record<string, unknown>
  const role = String(b.role ?? '')
  const id = String(b.id ?? '')
  if (role === 'student') {
    await env.DB.prepare('UPDATE students SET name=?, gender=?, class_name=?, major=?, college=?, enrollment_year=?, phone=?, email=?, status=? WHERE student_id=?')
      .bind(String(b.name ?? ''), String(b.gender ?? ''), b.class_name ? String(b.class_name) : null, b.major ? String(b.major) : null, b.college ? String(b.college) : null, b.enrollment_year ? Number(b.enrollment_year) : null, String(b.phone ?? ''), String(b.email ?? ''), String(b.status ?? '在读'), id)
      .run()
  } else if (role === 'teacher') {
    await env.DB.prepare('UPDATE teachers SET name=?, gender=?, title=?, department=?, phone=?, email=? WHERE teacher_id=?')
      .bind(String(b.name ?? ''), String(b.gender ?? ''), b.title ? String(b.title) : null, b.college ? String(b.college) : null, String(b.phone ?? ''), String(b.email ?? ''), id)
      .run()
  }
  return json({ ok: true })
}

async function handleAdminUserDelete(request: Request, env: Env): Promise<Response> {
  const b = (await request.json()) as Record<string, unknown>
  const role = String(b.role ?? '')
  const id = String(b.id ?? '')
  if (role === 'student') {
    await env.DB.prepare('DELETE FROM grades WHERE student_id = ?').bind(id).run()
    await env.DB.prepare('DELETE FROM students WHERE student_id = ?').bind(id).run()
  } else if (role === 'teacher') {
    await env.DB.prepare('DELETE FROM teachers WHERE teacher_id = ?').bind(id).run()
  }
  return json({ ok: true })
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
        if (url.pathname === '/api/import/ai' && request.method === 'POST') return await handleAiImport(request, env)
        if (url.pathname === '/api/admin/users/create' && request.method === 'POST') return await handleAdminUserCreate(request, env)
        if (url.pathname === '/api/admin/users/update' && request.method === 'POST') return await handleAdminUserUpdate(request, env)
        if (url.pathname === '/api/admin/users/delete' && request.method === 'POST') return await handleAdminUserDelete(request, env)

        return json({ error: 'not found' }, 404)
      } catch (e) {
        return json({ error: (e as Error).message }, 500)
      }
    }

    return env.ASSETS.fetch(request)
  },
}
