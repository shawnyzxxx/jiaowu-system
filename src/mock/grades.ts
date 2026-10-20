import type { Grade } from '../types'
import { scoreToGpa } from '../lib/gpa'
import { users } from './users'
import { courses } from './courses'

const students = users.filter(u => u.role === 'student')

const published: Grade[] = students.flatMap((stu, si) => {
  return ['2023-2024-2', '2024-2025-1'].flatMap(term =>
    Array.from({ length: 8 }, (_, k) => {
      const course = courses[(si + k) % courses.length]
      const score = 55 + ((si * 7 + k * 13) % 44)
      return {
        id: `${stu.id}-${course.id}-${term}`,
        studentId: stu.id,
        courseId: course.id,
        term,
        score,
        gpa: scoreToGpa(score),
        status: 'published' as const,
      }
    }),
  )
})

const draftTerm = '2024-2025-2'
const teacherCourses = courses.filter(c => c.teacherId === 'T2021001')
const classStudents = students.filter(s => s.className === '软工2401')
const drafts: Grade[] = teacherCourses.flatMap(c =>
  classStudents.map(s => ({
    id: `${s.id}-${c.id}-${draftTerm}`,
    studentId: s.id,
    courseId: c.id,
    term: draftTerm,
    score: 0,
    gpa: 0,
    status: 'draft' as const,
  })),
)

export const grades: Grade[] = [...published, ...drafts]
