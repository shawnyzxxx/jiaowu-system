import { describe, it, expect } from 'vitest'
import { filterByDay, weekInRange, slotLabel } from './schedule'
import type { ScheduleEntry } from '../types'

const e = (over: Partial<ScheduleEntry>): ScheduleEntry => ({
  id: 's1',
  courseId: 'c1',
  teacherId: 't1',
  classIds: ['k1'],
  dayOfWeek: 1,
  startSlot: 1,
  endSlot: 2,
  weeks: '1-16',
  location: 'A101',
  ...over,
})

describe('filterByDay', () => {
  it('keeps only the given day', () => {
    expect(filterByDay([e({ dayOfWeek: 1 }), e({ id: 's2', dayOfWeek: 3 })], 1)).toHaveLength(1)
  })
})

describe('weekInRange', () => {
  it('parses single and range segments', () => {
    expect(weekInRange('1-16', 8)).toBe(true)
    expect(weekInRange('1-8,10-16', 9)).toBe(false)
    expect(weekInRange('1-8,10-16', 12)).toBe(true)
  })
})

describe('slotLabel', () => {
  it('formats single and range slots', () => {
    expect(slotLabel(1, 1)).toBe('第1节')
    expect(slotLabel(1, 2)).toBe('第1-2节')
  })
})
