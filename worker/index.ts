import { extractText } from 'unpdf'

interface Env {
  DB: D1Database
  ASSETS: Fetcher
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

function parseScorePdf(text: string, students: { student_id: string; name: string }[]): ParsedRow[] {
  const rows: ParsedRow[] = []
  const nameById = new Map(students.map(s => [s.student_id, s.name]))
  const ids = students.map(s => s.student_id)

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue

    let sid: string | undefined
    for (const id of ids) {
      if (line.includes(id)) {
        sid = id
        break
      }
    }
    if (!sid) continue

    const nums = line.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? []
    const score = nums.filter(n => n >= 0 && n <= 100).pop()
    if (score == null) continue

    rows.push({ student_id: sid, name: nameById.get(sid) ?? '', score })
  }
  return rows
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
  if (!(file instanceof File)) return json({ error: '缺少 PDF 文件' }, 400)

  const buf = new Uint8Array(await file.arrayBuffer())
  const { text } = await extractText(buf, { mergePages: true })

  const { results } = await env.DB.prepare('SELECT student_id, name FROM students').all()
  const students = results as unknown as { student_id: string; name: string }[]
  const rows = parseScorePdf(text, students)

  await env.DB.prepare(
    'INSERT INTO pdf_imports (file_name, file_size, extracted_text, import_type, status) VALUES (?, ?, ?, ?, ?)',
  )
    .bind(file.name, file.size, text, 'score', dryRun ? 'preview' : 'done')
    .run()

  if (!dryRun) {
    for (const r of rows) {
      const gp = scoreToGpa(r.score)
      const level = scoreToLevel(r.score)
      const existing = await env.DB.prepare(
        'SELECT id FROM grades WHERE student_id = ? AND course_code = ? AND semester = ?',
      )
        .bind(r.student_id, courseCode, semester)
        .first<{ id: number }>()

      if (existing) {
        await env.DB.prepare(
          'UPDATE grades SET score = ?, grade_point = ?, grade_level = ?, course_name = ?, teacher_id = ? WHERE id = ?',
        )
          .bind(r.score, gp, level, courseName, teacherId, existing.id)
          .run()
      } else {
        await env.DB.prepare(
          'INSERT INTO grades (student_id, course_code, course_name, score, grade_point, grade_level, semester, teacher_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        )
          .bind(r.student_id, courseCode, courseName, r.score, gp, level, semester, teacherId)
          .run()
      }
    }
  }

  return json({ rows, count: rows.length, dryRun, file: file.name })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (request.method === 'OPTIONS') return json(null, 204)

    if (url.pathname.startsWith('/api/')) {
      try {
        if (url.pathname === '/api/health' && request.method === 'GET') {
          const r = await env.DB.prepare('SELECT 1 AS ok').first()
          return json({ ok: true, db: !!r })
        }
        if (url.pathname === '/api/students' && request.method === 'GET') {
          const { results } = await env.DB.prepare('SELECT * FROM students ORDER BY student_id').all()
          return json(results)
        }
        if (url.pathname === '/api/teachers' && request.method === 'GET') {
          const { results } = await env.DB.prepare('SELECT * FROM teachers ORDER BY teacher_id').all()
          return json(results)
        }
        if (url.pathname === '/api/courses' && request.method === 'GET') {
          const { results } = await env.DB.prepare('SELECT * FROM courses ORDER BY course_code').all()
          return json(results)
        }
        if (url.pathname === '/api/grades' && request.method === 'GET') {
          const studentId = url.searchParams.get('student_id')
          const semester = url.searchParams.get('semester')
          const teacherId = url.searchParams.get('teacher_id')
          const conds: string[] = []
          const params: (string | number | null)[] = []
          if (studentId) {
            conds.push('student_id = ?')
            params.push(studentId)
          }
          if (semester) {
            conds.push('semester = ?')
            params.push(semester)
          }
          if (teacherId) {
            conds.push('teacher_id = ?')
            params.push(teacherId)
          }
          let sql = 'SELECT * FROM grades'
          if (conds.length) sql += ' WHERE ' + conds.join(' AND ')
          sql += ' ORDER BY semester DESC, course_code'
          const { results } = await env.DB.prepare(sql).bind(...params).all()
          return json(results)
        }
        if (url.pathname === '/api/schedule' && request.method === 'GET') {
          const studentId = url.searchParams.get('student_id')
          const teacherId = url.searchParams.get('teacher_id')
          const base = 'SELECT s.id, s.course_code, s.teacher_id, s.class_name, s.day_of_week, s.start_slot, s.end_slot, s.weeks, s.location, c.course_name, t.name AS teacher_name FROM schedule s LEFT JOIN courses c ON c.course_code = s.course_code LEFT JOIN teachers t ON t.teacher_id = s.teacher_id'
          if (studentId) {
            const stu = await env.DB.prepare('SELECT class_name FROM students WHERE student_id = ?').bind(studentId).first<{ class_name: string | null }>()
            if (!stu?.class_name) return json([])
            const { results } = await env.DB.prepare(`${base} WHERE s.class_name = ? ORDER BY s.day_of_week, s.start_slot`).bind(stu.class_name).all()
            return json(results)
          }
          if (teacherId) {
            const { results } = await env.DB.prepare(`${base} WHERE s.teacher_id = ? ORDER BY s.day_of_week, s.start_slot`).bind(teacherId).all()
            return json(results)
          }
          const { results } = await env.DB.prepare(`${base} ORDER BY s.day_of_week, s.start_slot`).all()
          return json(results)
        }
        if (url.pathname === '/api/pdf/import' && request.method === 'POST') {
          return await handlePdfImport(request, env)
        }
        return json({ error: 'not found' }, 404)
      } catch (e) {
        return json({ error: (e as Error).message }, 500)
      }
    }

    return env.ASSETS.fetch(request)
  },
}
