import type { ScheduleEntry } from '../types'
import { schedule } from '../mock/schedule'
import { users } from '../mock/users'
import { delay } from './http'

export async function getStudentSchedule(studentId: string): Promise<ScheduleEntry[]> {
  await delay(null)
  const cls = users.find(u => u.id === studentId)?.className
  return schedule.filter(e => e.classIds.includes(cls ?? ''))
}

export async function getTeacherSchedule(teacherId: string): Promise<ScheduleEntry[]> {
  await delay(null)
  return schedule.filter(e => e.teacherId === teacherId)
}

export async function getAllSchedule(): Promise<ScheduleEntry[]> {
  await delay(null)
  return schedule
}
