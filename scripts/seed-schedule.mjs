import { writeFileSync } from 'node:fs'

const classNames = [
  '软工2401', '软工2402', '计科2401', '计科2402', '通信2401', '通信2402', '电信2401', '会计2401',
  '会计2402', '工商2401', '英语2401', '日语2401', '机械2401', '车辆2401', '数学2401', '统计2401',
]
const tid = i => `T2021${String(i + 1).padStart(3, '0')}`

const lines = [
  'CREATE TABLE IF NOT EXISTS schedule (',
  '  id INTEGER PRIMARY KEY AUTOINCREMENT,',
  '  course_code TEXT NOT NULL,',
  '  teacher_id TEXT NOT NULL,',
  '  class_name TEXT NOT NULL,',
  '  day_of_week INTEGER NOT NULL,',
  '  start_slot INTEGER NOT NULL,',
  '  end_slot INTEGER NOT NULL,',
  '  weeks TEXT NOT NULL,',
  '  location TEXT NOT NULL',
  ');',
  'DELETE FROM schedule;',
]

for (let i = 0; i < 40; i++) {
  const code = `C${String(i + 1).padStart(3, '0')}`
  const teacherId = tid(i % 15)
  const n = (i % 2) + 1
  for (let j = 0; j < n; j++) {
    const cls = teacherId === 'T2021001' ? '软工2401' : classNames[(i + j) % classNames.length]
    const startSlot = ((i * 2 + j * 3) % 6) + 1
    const dayOfWeek = (i + j) % 5 + 1
    const weeks = i % 3 === 0 ? '1-8,10-16' : '1-16'
    const location = `教${(i % 5) + 1}-${100 + (i % 20) * 3}`
    lines.push(`INSERT INTO schedule (course_code, teacher_id, class_name, day_of_week, start_slot, end_slot, weeks, location) VALUES ('${code}','${teacherId}','${cls}',${dayOfWeek},${startSlot},${startSlot + 1},'${weeks}','${location}');`)
  }
}

writeFileSync('schedule.sql', lines.join('\n') + '\n')
console.log('wrote schedule.sql with', lines.length, 'statements')
