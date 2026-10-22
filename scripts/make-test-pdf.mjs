import { PDFDocument, StandardFonts } from 'pdf-lib'
import { writeFileSync } from 'node:fs'

const doc = await PDFDocument.create()
const font = await doc.embedFont(StandardFonts.Helvetica)
const page = doc.addPage([612, 792])

// 软工2401 班的 4 名学生（学号 + 成绩）
const rows = ['2024010101  95', '20241016  88', '20241032  76', '20241048  62']

let y = 720
page.drawText('Course: C001  Semester: 2024-2025-2', { x: 72, y, size: 12, font })
y -= 30
for (const line of rows) {
  page.drawText(line, { x: 72, y, size: 12, font })
  y -= 24
}

writeFileSync('test.pdf', await doc.save())
console.log('wrote test.pdf with', rows.length, 'rows')
