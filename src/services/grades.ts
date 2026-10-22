import { apiGet, apiPost } from '../api/client'
import type { AiImportResult, CourseRow, GradeRow, PdfImportResult, RosterRow } from '../api/types'

export async function getStudentGrades(studentId: string, semesterId?: string): Promise<GradeRow[]> {
  const q = new URLSearchParams({ student_id: studentId })
  if (semesterId) q.set('semester', semesterId)
  return apiGet<GradeRow[]>(`/api/grades?${q.toString()}`)
}

export async function getAllGrades(semesterId?: string): Promise<GradeRow[]> {
  const q = new URLSearchParams()
  if (semesterId) q.set('semester', semesterId)
  return apiGet<GradeRow[]>(`/api/grades?${q.toString()}`)
}

export async function getTeacherGrades(teacherId: string, semesterId?: string): Promise<GradeRow[]> {
  const q = new URLSearchParams({ teacher_id: teacherId })
  if (semesterId) q.set('semester', semesterId)
  return apiGet<GradeRow[]>(`/api/grades?${q.toString()}`)
}

export async function getAllCourses(): Promise<CourseRow[]> {
  return apiGet<CourseRow[]>('/api/courses')
}

export async function getTeacherCourses(teacherId: string): Promise<CourseRow[]> {
  const all = await apiGet<CourseRow[]>('/api/courses')
  return all.filter(c => c.teacher_id === teacherId)
}

export async function importPdf(form: FormData): Promise<PdfImportResult> {
  return apiPost<PdfImportResult>('/api/pdf/import', form)
}

export async function importCsv(form: FormData): Promise<PdfImportResult> {
  return apiPost<PdfImportResult>('/api/import/csv', form)
}

export async function getRoster(courseCode: string, semesterId: string): Promise<{ class_names: string[]; students: RosterRow[] }> {
  return apiGet(`/api/roster?course_code=${encodeURIComponent(courseCode)}&semester=${encodeURIComponent(semesterId)}`)
}

export async function importAi(form: FormData): Promise<AiImportResult> {
  return apiPost<AiImportResult>('/api/import/ai', form)
}
