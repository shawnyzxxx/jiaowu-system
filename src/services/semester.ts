import type { Semester } from '../types'
import { semesters } from '../mock/semesters'
import { delay } from './http'

const KEY = 'jw.semester.current'

export async function getSemesters(): Promise<Semester[]> {
  await delay(null)
  return semesters
}

export async function getCurrentSemester(): Promise<Semester> {
  await delay(null)
  const id = localStorage.getItem(KEY)
  return semesters.find(s => s.id === id) ?? semesters.find(s => s.current) ?? semesters[0]
}

export async function setCurrentSemester(id: string): Promise<void> {
  await delay(null, 100)
  localStorage.setItem(KEY, id)
  semesters.forEach(s => {
    s.current = s.id === id
  })
}
