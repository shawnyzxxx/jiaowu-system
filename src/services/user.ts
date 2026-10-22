import { apiGet } from '../api/client'
import type { StudentRow, TeacherRow } from '../api/types'

export async function getStudents(): Promise<StudentRow[]> {
  return apiGet('/api/students')
}

export async function getTeachers(): Promise<TeacherRow[]> {
  return apiGet('/api/teachers')
}
