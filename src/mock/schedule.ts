import type { ScheduleEntry } from '../types'
import { courses } from './courses'
import { allClasses } from './users'

export const schedule: ScheduleEntry[] = courses.flatMap((c, i) => {
  const n = (i % 2) + 1
  return Array.from({ length: n }, (_, j) => {
    const startSlot = ((i * 2 + j * 3) % 6) + 1
    return {
      id: `${c.id}-${j}`,
      courseId: c.id,
      teacherId: c.teacherId,
      classIds: [c.teacherId === 'T2021001' ? '软工2401' : allClasses[(i + j) % allClasses.length]],
      dayOfWeek: (i + j) % 5 + 1,
      startSlot,
      endSlot: startSlot + 1,
      weeks: i % 3 === 0 ? '1-8,10-16' : '1-16',
      location: `教${(i % 5) + 1}-${100 + (i % 20) * 3}`,
    }
  })
})
