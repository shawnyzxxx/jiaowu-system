import { execSync } from 'node:child_process'
import { writeFileSync, readFileSync } from 'node:fs'

const run = cmd => {
  try {
    return execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  } catch (e) {
    console.error((e.stdout || e.stderr || e.message || '').toString())
    throw e
  }
}

// ---- 数据生成（与线上一致）----
const colleges = ['计算机学院', '电子与信息工程学院', '经济管理学院', '外国语学院', '机械工程学院', '数学与统计学院']
const classDefs = [
  ['软工2401', '软件工程', '计算机学院'], ['软工2402', '软件工程', '计算机学院'],
  ['计科2401', '计算机科学与技术', '计算机学院'], ['计科2402', '计算机科学与技术', '计算机学院'],
  ['通信2401', '通信工程', '电子与信息工程学院'], ['通信2402', '通信工程', '电子与信息工程学院'],
  ['电信2401', '电子信息工程', '电子与信息工程学院'], ['会计2401', '会计学', '经济管理学院'],
  ['会计2402', '会计学', '经济管理学院'], ['工商2401', '工商管理', '经济管理学院'],
  ['英语2401', '英语', '外国语学院'], ['日语2401', '日语', '外国语学院'],
  ['机械2401', '机械设计制造及其自动化', '机械工程学院'], ['车辆2401', '车辆工程', '机械工程学院'],
  ['数学2401', '数学与应用数学', '数学与统计学院'], ['统计2401', '统计学', '数学与统计学院'],
]
const classNames = classDefs.map(c => c[0])
const courseNames = ['高等数学', '线性代数', '大学英语', '数据结构', '操作系统', '计算机网络', '数据库原理', '软件工程', '编译原理', '离散数学', '概率论与数理统计', '会计学原理', '宏观经济学', '机械制图', '电路分析', '信号与系统']
const tid = i => `T2021${String(i + 1).padStart(3, '0')}`
const scoreToGpa = s => (s >= 90 ? 4.0 : s >= 85 ? 3.7 : s >= 82 ? 3.3 : s >= 78 ? 3.0 : s >= 75 ? 2.7 : s >= 72 ? 2.3 : s >= 68 ? 2.0 : s >= 64 ? 1.5 : s >= 60 ? 1.0 : 0)
const scoreToLevel = s => (s >= 90 ? '优秀' : s >= 80 ? '良好' : s >= 70 ? '中等' : s >= 60 ? '及格' : '不及格')

function genSql() {
  const L = []
  L.push('CREATE TABLE IF NOT EXISTS students (id INTEGER PRIMARY KEY AUTOINCREMENT, student_id TEXT NOT NULL UNIQUE, name TEXT NOT NULL, gender TEXT, class_name TEXT, major TEXT, college TEXT, enrollment_year INTEGER, phone TEXT, email TEXT, status TEXT DEFAULT \'在读\', password TEXT NOT NULL DEFAULT \'123456\', created_at TEXT DEFAULT (datetime(\'now\')));')
  L.push('CREATE TABLE IF NOT EXISTS teachers (id INTEGER PRIMARY KEY AUTOINCREMENT, teacher_id TEXT NOT NULL UNIQUE, name TEXT NOT NULL, gender TEXT, title TEXT, department TEXT, phone TEXT, email TEXT, password TEXT NOT NULL DEFAULT \'123456\', created_at TEXT DEFAULT (datetime(\'now\')));')
  L.push('CREATE TABLE IF NOT EXISTS admins (id TEXT PRIMARY KEY, name TEXT NOT NULL, password TEXT NOT NULL, college TEXT, created_at TEXT DEFAULT (datetime(\'now\')));')
  L.push('CREATE TABLE IF NOT EXISTS courses (id INTEGER PRIMARY KEY AUTOINCREMENT, course_code TEXT NOT NULL UNIQUE, course_name TEXT NOT NULL, credit REAL, hours INTEGER, course_type TEXT, teacher_id TEXT, semester TEXT, created_at TEXT DEFAULT (datetime(\'now\')));')
  L.push('CREATE TABLE IF NOT EXISTS grades (id INTEGER PRIMARY KEY AUTOINCREMENT, student_id TEXT NOT NULL, course_code TEXT NOT NULL, course_name TEXT, score REAL, grade_point REAL, grade_level TEXT, semester TEXT, teacher_id TEXT, created_at TEXT DEFAULT (datetime(\'now\')));')
  L.push('CREATE TABLE IF NOT EXISTS schedule (id INTEGER PRIMARY KEY AUTOINCREMENT, course_code TEXT NOT NULL, teacher_id TEXT NOT NULL, class_name TEXT NOT NULL, day_of_week INTEGER NOT NULL, start_slot INTEGER NOT NULL, end_slot INTEGER NOT NULL, weeks TEXT NOT NULL, location TEXT NOT NULL, semester TEXT NOT NULL DEFAULT \'2024-2025-2\');')
  L.push('CREATE TABLE IF NOT EXISTS semesters (id TEXT PRIMARY KEY, name TEXT NOT NULL, ord INTEGER NOT NULL, current INTEGER NOT NULL DEFAULT 0);')
  L.push('CREATE TABLE IF NOT EXISTS notifications (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, content TEXT NOT NULL, target_role TEXT, created_at TEXT DEFAULT (datetime(\'now\')));')
  L.push('CREATE TABLE IF NOT EXISTS pdf_imports (id INTEGER PRIMARY KEY AUTOINCREMENT, file_name TEXT NOT NULL, file_size INTEGER, extracted_text TEXT, import_type TEXT, status TEXT DEFAULT \'pending\', created_at TEXT DEFAULT (datetime(\'now\')));')
  L.push('CREATE TABLE IF NOT EXISTS sms_codes (phone TEXT PRIMARY KEY, code TEXT NOT NULL, expires_at INTEGER NOT NULL);')
  L.push('CREATE TABLE IF NOT EXISTS qr_sessions (token TEXT PRIMARY KEY, status TEXT NOT NULL, user_id TEXT, role TEXT, expires_at INTEGER NOT NULL);')

  // 种子
  L.push('DELETE FROM admins; DELETE FROM students; DELETE FROM teachers; DELETE FROM courses; DELETE FROM grades; DELETE FROM schedule; DELETE FROM semesters; DELETE FROM notifications;')
  L.push("INSERT INTO admins (id, name, password, college) VALUES ('admin','系统管理员','admin123','教务处');")
  L.push("INSERT INTO semesters (id, name, ord, current) VALUES ('2024-2025-2','2024-2025学年第二学期',3,1);")
  L.push("INSERT INTO semesters (id, name, ord, current) VALUES ('2024-2025-1','2024-2025学年第一学期',2,0);")
  L.push("INSERT INTO semesters (id, name, ord, current) VALUES ('2023-2024-2','2023-2024学年第二学期',1,0);")

  for (let i = 0; i < 60; i++) {
    const d = classDefs[i % classDefs.length]
    let id = `2024${String(1000 + i)}`, name = `学生${i + 1}`, cls = d[0], major = d[1], college = d[2], year = 2021 + (i % 4)
    if (i === 0) { id = '2024010101'; name = '张明'; cls = '软工2401'; major = '软件工程'; college = '计算机学院'; year = 2024 }
    L.push(`INSERT INTO students (student_id, name, gender, class_name, major, college, enrollment_year, phone, email, status) VALUES ('${id}','${name}','${i % 2 ? '女' : '男'}','${cls}','${major}','${college}',${year},'138${String(10000000 + i)}','s${i + 1}@example.edu.cn','在读');`)
  }
  for (let i = 0; i < 15; i++) {
    let id = tid(i), name = `教师${i + 1}`, college = colleges[i % colleges.length], title = i % 3 === 0 ? '教授' : '副教授'
    if (i === 0) { id = 'T2021001'; name = '李华'; college = '计算机学院'; title = '副教授' }
    L.push(`INSERT INTO teachers (teacher_id, name, gender, title, department, phone, email) VALUES ('${id}','${name}','${i % 2 ? '女' : '男'}','${title}','${college}','139${String(20000000 + i)}','t${i + 1}@example.edu.cn');`)
  }
  for (let i = 0; i < 40; i++) {
    const code = `C${String(i + 1).padStart(3, '0')}`
    L.push(`INSERT INTO courses (course_code, course_name, credit, hours, course_type, teacher_id, semester) VALUES ('${code}','${courseNames[i % courseNames.length]}',${(i % 4) + 1},${((i % 4) + 1) * 16},'必修','${tid(i % 15)}','2024-2025-2');`)
  }
  for (let si = 0; si < 60; si++) {
    const sid = si === 0 ? '2024010101' : `2024${String(1000 + si)}`
    for (const term of ['2023-2024-2', '2024-2025-1']) {
      for (let k = 0; k < 8; k++) {
        const ci = (si + k) % 40
        const code = `C${String(ci + 1).padStart(3, '0')}`
        const score = 55 + ((si * 7 + k * 13) % 44)
        L.push(`INSERT INTO grades (student_id, course_code, course_name, score, grade_point, grade_level, semester, teacher_id) VALUES ('${sid}','${code}','${courseNames[ci % courseNames.length]}',${score},${scoreToGpa(score)},'${scoreToLevel(score)}','${term}','${tid(ci % 15)}');`)
      }
    }
  }
  const semesters = ['2023-2024-2', '2024-2025-1', '2024-2025-2']
  for (let s = 0; s < semesters.length; s++) {
    for (let i = 0; i < 40; i++) {
      const code = `C${String(i + 1).padStart(3, '0')}`, teacherId = tid(i % 15), n = (i % 2) + 1
      for (let j = 0; j < n; j++) {
        const cls = teacherId === 'T2021001' ? '软工2401' : classNames[(i + j + s) % classNames.length]
        const startSlot = ((i * 2 + j * 3 + s * 2) % 6) + 1
        const dayOfWeek = (i + j + s) % 5 + 1
        const weeks = (i + s) % 3 === 0 ? '1-8,10-16' : (i + s) % 3 === 1 ? '1-16' : '2-16'
        L.push(`INSERT INTO schedule (course_code, teacher_id, class_name, day_of_week, start_slot, end_slot, weeks, location, semester) VALUES ('${code}','${teacherId}','${cls}',${dayOfWeek},${startSlot},${startSlot + 1},'${weeks}','教${(i % 5) + 1}-${100 + ((i + s) % 20) * 3}','${semesters[s]}');`)
      }
    }
  }
  L.push("INSERT INTO notifications (title, content, target_role) VALUES ('2024-2025学年第二学期选课通知','选课时间：第1-2周，请同学们按时完成选课。', NULL);")
  L.push("INSERT INTO notifications (title, content, target_role) VALUES ('期中教学检查安排','第8周进行期中教学检查，请各学院做好准备。', NULL);")
  L.push("INSERT INTO notifications (title, content, target_role) VALUES ('全国大学英语四六级考试报名','四六级考试报名即将开始，请留意教务处通知。', 'student');")
  L.push("INSERT INTO notifications (title, content, target_role) VALUES ('成绩录入截止提醒','请各任课教师于第18周前完成成绩录入。', 'teacher');")

  writeFileSync('init.sql', L.join('\n') + '\n')
  return L.length
}

// ---- 主流程 ----
const list = run('npx wrangler d1 list')
if (!list.includes('jiaowu-db')) {
  console.log('未检测到数据库 jiaowu-db，正在创建…')
  const out = run('npx wrangler d1 create jiaowu-db')
  const m = out.match(/database id:\s*([0-9a-f-]+)/i) || out.match(/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i)
  if (!m) throw new Error('无法解析数据库 ID，请手动创建后重试')
  const cfgPath = 'wrangler.jsonc'
  const cfg = readFileSync(cfgPath, 'utf8')
  writeFileSync(cfgPath, cfg.replace(/"database_id":\s*"[^"]*"/, `"database_id": "${m[1]}"`))
  console.log('已创建数据库并更新 wrangler.jsonc:', m[1])
}

const n = genSql()
run('npx wrangler d1 execute jiaowu-db --remote --file init.sql')
console.log(`数据库初始化完成（${n} 条语句）`)
