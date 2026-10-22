import { writeFileSync } from 'node:fs'

const classNames = [
  '软工2401', '软工2402', '计科2401', '计科2402', '通信2401', '通信2402', '电信2401', '会计2401',
  '会计2402', '工商2401', '英语2401', '日语2401', '机械2401', '车辆2401', '数学2401', '统计2401',
]
const tid = i => `T2021${String(i + 1).padStart(3, '0')}`

const L = []

// 1) 认证：给 students/teachers 加密码，建 admins 表
L.push(
  "ALTER TABLE students ADD COLUMN password TEXT NOT NULL DEFAULT '123456';",
  "ALTER TABLE teachers ADD COLUMN password TEXT NOT NULL DEFAULT '123456';",
  'CREATE TABLE IF NOT EXISTS admins (id TEXT PRIMARY KEY, name TEXT NOT NULL, password TEXT NOT NULL, college TEXT, created_at TEXT DEFAULT (datetime(\'now\')));',
  'DELETE FROM admins;',
  "INSERT INTO admins (id, name, password, college) VALUES ('admin','系统管理员','admin123','教务处');",
)

// 2) 通知公告表
L.push(
  'CREATE TABLE IF NOT EXISTS notifications (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, content TEXT NOT NULL, target_role TEXT, created_at TEXT DEFAULT (datetime(\'now\')));',
  'DELETE FROM notifications;',
  "INSERT INTO notifications (title, content, target_role) VALUES ('2024-2025学年第二学期选课通知','选课时间：第1-2周，请同学们按时完成选课。', NULL);",
  "INSERT INTO notifications (title, content, target_role) VALUES ('期中教学检查安排','第8周进行期中教学检查，请各学院做好准备。', NULL);",
  "INSERT INTO notifications (title, content, target_role) VALUES ('全国大学英语四六级考试报名','四六级考试报名即将开始，请留意教务处通知。', 'student');",
  "INSERT INTO notifications (title, content, target_role) VALUES ('成绩录入截止提醒','请各任课教师于第18周前完成成绩录入。', 'teacher');",
  "INSERT INTO notifications (title, content, target_role) VALUES ('寒假安全温馨提示','假期注意人身与财产安全，按时返校。', 'student');",
  "INSERT INTO notifications (title, content, target_role) VALUES ('教学工作量统计通知','请各学院本周内完成教学工作量统计上报。', 'teacher');",
)

// 3) 课表：加 semester 字段，重灌 3 个学期数据
L.push(
  "ALTER TABLE schedule ADD COLUMN semester TEXT NOT NULL DEFAULT '2024-2025-2';",
  'DELETE FROM schedule;',
)

const semesters = ['2023-2024-2', '2024-2025-1', '2024-2025-2']
for (let s = 0; s < semesters.length; s++) {
  for (let i = 0; i < 40; i++) {
    const code = `C${String(i + 1).padStart(3, '0')}`
    const teacherId = tid(i % 15)
    const n = (i % 2) + 1
    for (let j = 0; j < n; j++) {
      const cls = teacherId === 'T2021001' ? '软工2401' : classNames[(i + j + s) % classNames.length]
      const startSlot = ((i * 2 + j * 3 + s * 2) % 6) + 1
      const dayOfWeek = (i + j + s) % 5 + 1
      const weeks = (i + s) % 3 === 0 ? '1-8,10-16' : (i + s) % 3 === 1 ? '1-16' : '2-16'
      const location = `教${(i % 5) + 1}-${100 + ((i + s) % 20) * 3}`
      L.push(`INSERT INTO schedule (course_code, teacher_id, class_name, day_of_week, start_slot, end_slot, weeks, location, semester) VALUES ('${code}','${teacherId}','${cls}',${dayOfWeek},${startSlot},${startSlot + 1},'${weeks}','${location}','${semesters[s]}');`)
    }
  }
}

writeFileSync('migrate.sql', L.join('\n') + '\n')
console.log('wrote migrate.sql with', L.length, 'statements')
