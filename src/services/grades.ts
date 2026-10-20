import type { Course, Grade, User } from '../types'
import { grades } from '../mock/grades'
import { courses } from '../mock/courses'
import { users } from '../mock/users'
import { scoreToGpa } from '../lib/gpa'
import { delay } from './http'

const OVERRIDES_KEY = 'jw.grades.overrides'
const PUBLISHED_KEY = 'jw.grades.published'

function overrides(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(OVERRIDES_KEY) ?? '{}')
  } catch {
    return {}
  }
}

function saveOverrides(o: Record<string, number>): void {
  localStorage.setItem(OVERRIDES_KEY, JSON.stringify(o))
}

function withOverride(g: Grade, ov: Record<string, number>): Grade {
  if (ov[g.id] == null) return g
  return { ...g, score: ov[g.id], gpa: scoreToGpa(ov[g.id]) }
}

export async function getStudentGrades(studentId: string, semesterId?: string): Promise<Grade[]> {
  await delay(null)
  const ov = overrides()
  return grades
    .filter(g => g.studentId === studentId && g.status === 'published')
    .filter(g => !semesterId || g.term === semesterId)
    .map(g => withOverride(g, ov))
}

export async function getAllPublishedGrades(semesterId?: string): Promise<Grade[]> {
  await delay(null)
  const ov = overrides()
  return grades
    .filter(g => g.status === 'published')
    .filter(g => !semesterId || g.term === semesterId)
    .map(g => withOverride(g, ov))
}

export interface RosterCourse {
  course: Course
  classId: string
  students: User[]
  grades: Grade[]
}

export async function getCourseRoster(teacherId: string): Promise<RosterCourse[]> {
  await delay(null)
  const ov = overrides()
  const classId = '软工2401'
  const students = users.filter(u => u.role === 'student' && u.className === classId)
  return courses
    .filter(c => c.teacherId === teacherId)
    .map(c => {
      const gs = grades.filter(g => g.courseId === c.id && g.term === '2024-2025-2')
      return { course: c, classId, students, grades: gs.map(g => withOverride(g, ov)) }
    })
}

export async function saveGrade(gradeId: string, score: number): Promise<void> {
  await delay(null, 150)
  const o = overrides()
  o[gradeId] = score
  saveOverrides(o)
}

export async function publishGrades(teacherId: string, courseId: string): Promise<void> {
  await delay(null, 150)
  const o = JSON.parse(localStorage.getItem(PUBLISHED_KEY) ?? '[]') as string[]
  if (!o.includes(`${teacherId}:${courseId}`)) o.push(`${teacherId}:${courseId}`)
  localStorage.setItem(PUBLISHED_KEY, JSON.stringify(o))
}
