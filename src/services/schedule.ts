import { apiGet } from '../api/client'
import type { ScheduleRow } from '../api/types'

export async function getStudentSchedule(studentId: string): Promise<ScheduleRow[]> {
  return apiGet(`/api/schedule?student_id=${encodeURIComponent(studentId)}`)
}

export async function getTeacherSchedule(teacherId: string): Promise<ScheduleRow[]> {
  return apiGet(`/api/schedule?teacher_id=${encodeURIComponent(teacherId)}`)
}

export async function getAllSchedule(): Promise<ScheduleRow[]> {
  return apiGet('/api/schedule')
}
