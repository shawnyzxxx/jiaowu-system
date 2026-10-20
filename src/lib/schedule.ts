import type { ScheduleEntry } from '../types'

export function filterByDay(entries: ScheduleEntry[], day: number): ScheduleEntry[] {
  return entries.filter(e => e.dayOfWeek === day)
}

export function weekInRange(weeks: string, week: number): boolean {
  return weeks.split(',').some(seg => {
    const [a, b] = seg.split('-').map(Number)
    const end = Number.isFinite(b) ? b : a
    return week >= a && week <= end
  })
}

export function slotLabel(start: number, end: number): string {
  return start === end ? `第${start}节` : `第${start}-${end}节`
}
