import { apiGet, apiPostJson } from '../api/client'
import type { StudentRow, TeacherRow } from '../api/types'

export async function getStudents(): Promise<StudentRow[]> {
  return apiGet('/api/students')
}

export async function getTeachers(): Promise<TeacherRow[]> {
  return apiGet('/api/teachers')
}

export async function createUser(payload: Record<string, unknown>): Promise<void> {
  await apiPostJson('/api/admin/users/create', payload)
}

export async function updateUser(payload: Record<string, unknown>): Promise<void> {
  await apiPostJson('/api/admin/users/update', payload)
}

export async function deleteUser(role: string, id: string): Promise<void> {
  await apiPostJson('/api/admin/users/delete', { role, id })
}
