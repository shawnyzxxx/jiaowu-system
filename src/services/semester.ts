import { apiGet, apiPostJson } from '../api/client'
import type { Semester } from '../types'

interface SemesterRow {
  id: string
  name: string
  ord: number
  current: number
}

export async function getSemesters(): Promise<Semester[]> {
  const rows = await apiGet<SemesterRow[]>('/api/semesters')
  return rows.map(r => ({ id: r.id, name: r.name, order: r.ord, current: r.current === 1 }))
}

export async function getCurrentSemester(): Promise<Semester> {
  const all = await getSemesters()
  return all.find(s => s.current) ?? all[0]
}

export async function setCurrentSemester(id: string): Promise<void> {
  await apiPostJson('/api/semesters/current', { id })
}
