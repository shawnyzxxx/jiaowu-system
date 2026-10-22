import { writeFileSync } from 'node:fs'

const colleges = ['计算机学院', '电子与信息工程学院', '经济管理学院', '外国语学院', '机械工程学院', '数学与统计学院']
const classDefs = [
  ['软工2401', '软件工程', '计算机学院'],
  ['软工2402', '软件工程', '计算机学院'],
  ['计科2401', '计算机科学与技术', '计算机学院'],
  ['计科2402', '计算机科学与技术', '计算机学院'],
  ['通信2401', '通信工程', '电子与信息工程学院'],
  ['通信2402', '通信工程', '电子与信息工程学院'],
  ['电信2401', '电子信息工程', '电子与信息工程学院'],
  ['会计2401', '会计学', '经济管理学院'],
  ['会计2402', '会计学', '经济管理学院'],
  ['工商2401', '工商管理', '经济管理学院'],
  ['英语2401', '英语', '外国语学院'],
  ['日语2401', '日语', '外国语学院'],
  ['机械2401', '机械设计制造及其自动化', '机械工程学院'],
  ['车辆2401', '车辆工程', '机械工程学院'],
  ['数学2401', '数学与应用数学', '数学与统计学院'],
  ['统计2401', '统计学', '数学与统计学院'],
]
const courseNames = [
  '高等数学', '线性代数', '大学英语', '数据结构', '操作系统', '计算机网络', '数据库原理', '软件工程',
  '编译原理', '离散数学', '概率论与数理统计', '会计学原理', '宏观经济学', '机械制图', '电路分析', '信号与系统',
]

const scoreToGpa = s => (s >= 90 ? 4.0 : s >= 85 ? 3.7 : s >= 82 ? 3.3 : s >= 78 ? 3.0 : s >= 75 ? 2.7 : s >= 72 ? 2.3 : s >= 68 ? 2.0 : s >= 64 ? 1.5 : s >= 60 ? 1.0 : 0)
const scoreToLevel = s => (s >= 90 ? '优秀' : s >= 80 ? '良好' : s >= 70 ? '中等' : s >= 60 ? '及格' : '不及格')
const tid = i => `T2021${String(i + 1).padStart(3, '0')}`

const lines = ['DELETE FROM grades;', 'DELETE FROM pdf_imports;', 'DELETE FROM courses;', 'DELETE FROM students;', 'DELETE FROM teachers;']

for (let i = 0; i < 60; i++) {
  const d = classDefs[i % classDefs.length]
  let id = `2024${String(1000 + i)}`
  let name = `学生${i + 1}`
  let cls = d[0], major = d[1], college = d[2], year = 2021 + (i % 4)
  let phone = `138${String(10000000 + i)}`, email = `s${i + 1}@example.edu.cn`
  if (i === 0) {
    id = '2024010101'; name = '张明'; cls = '软工2401'; major = '软件工程'; college = '计算机学院'; year = 2024
    phone = '13800000001'; email = 'zhangming@example.edu.cn'
  }
  lines.push(`INSERT INTO students (student_id, name, gender, class_name, major, college, enrollment_year, phone, email, status) VALUES ('${id}','${name}','${i % 2 ? '女' : '男'}','${cls}','${major}','${college}',${year},'${phone}','${email}','在读');`)
}

for (let i = 0; i < 15; i++) {
  let id = tid(i)
  let name = `教师${i + 1}`
  let college = colleges[i % colleges.length], title = i % 3 === 0 ? '教授' : '副教授'
  if (i === 0) { id = 'T2021001'; name = '李华'; college = '计算机学院'; title = '副教授' }
  lines.push(`INSERT INTO teachers (teacher_id, name, gender, title, department, phone, email) VALUES ('${id}','${name}','${i % 2 ? '女' : '男'}','${title}','${college}','139${String(20000000 + i)}','t${i + 1}@example.edu.cn');`)
}

for (let i = 0; i < 40; i++) {
  const code = `C${String(i + 1).padStart(3, '0')}`
  const name = courseNames[i % courseNames.length]
  const credit = (i % 4) + 1
  const college = colleges[i % colleges.length]
  const teacherId = tid(i % 15)
  lines.push(`INSERT INTO courses (course_code, course_name, credit, hours, course_type, teacher_id, semester) VALUES ('${code}','${name}',${credit},${credit * 16},'必修','${teacherId}','2024-2025-2');`)
}

for (let si = 0; si < 60; si++) {
  const sid = si === 0 ? '2024010101' : `2024${String(1000 + si)}`
  for (const term of ['2023-2024-2', '2024-2025-1']) {
    for (let k = 0; k < 8; k++) {
      const ci = (si + k) % 40
      const code = `C${String(ci + 1).padStart(3, '0')}`
      const name = courseNames[ci % courseNames.length]
      const score = 55 + ((si * 7 + k * 13) % 44)
      lines.push(`INSERT INTO grades (student_id, course_code, course_name, score, grade_point, grade_level, semester, teacher_id) VALUES ('${sid}','${code}','${name}',${score},${scoreToGpa(score)},'${scoreToLevel(score)}','${term}','${tid(ci % 15)}');`)
    }
  }
}

writeFileSync('seed.sql', lines.join('\n') + '\n')
console.log(`wrote seed.sql with ${lines.length} statements`)
