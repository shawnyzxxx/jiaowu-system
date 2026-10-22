import { apiGet } from '../api/client'
import type { ScheduleRow } from '../api/types'

export async function getStudentSchedule(studentId: string, semesterId?: string): Promise<ScheduleRow[]> {
  const q = new URLSearchParams({ student_id: studentId })
  if (semesterId) q.set('semester', semesterId)
  return apiGet(`/api/schedule?${q.toString()}`)
}

export async function getTeacherSchedule(teacherId: string, semesterId?: string): Promise<ScheduleRow[]> {
  const q = new URLSearchParams({ teacher_id: teacherId })
  if (semesterId) q.set('semester', semesterId)
  return apiGet(`/api/schedule?${q.toString()}`)
}

export async function getAllSchedule(semesterId?: string): Promise<ScheduleRow[]> {
  const q = new URLSearchParams()
  if (semesterId) q.set('semester', semesterId)
  return apiGet(`/api/schedule?${q.toString()}`)
}
