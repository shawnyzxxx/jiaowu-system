import { describe, it, expect } from 'vitest'
import { scoreToGpa, scoreToLevel, calcAverageGpa } from './gpa'

describe('scoreToGpa', () => {
  it('maps the 4.0 scale boundaries', () => {
    expect(scoreToGpa(90)).toBe(4.0)
    expect(scoreToGpa(85)).toBe(3.7)
    expect(scoreToGpa(82)).toBe(3.3)
    expect(scoreToGpa(78)).toBe(3.0)
    expect(scoreToGpa(75)).toBe(2.7)
    expect(scoreToGpa(72)).toBe(2.3)
    expect(scoreToGpa(68)).toBe(2.0)
    expect(scoreToGpa(64)).toBe(1.5)
    expect(scoreToGpa(60)).toBe(1.0)
    expect(scoreToGpa(59)).toBe(0)
  })
})

describe('scoreToLevel', () => {
  it('maps five levels', () => {
    expect(scoreToLevel(95)).toBe('优秀')
    expect(scoreToLevel(82)).toBe('良好')
    expect(scoreToLevel(75)).toBe('中等')
    expect(scoreToLevel(66)).toBe('及格')
    expect(scoreToLevel(40)).toBe('不及格')
  })
})

describe('calcAverageGpa', () => {
  it('weights by credits', () => {
    expect(calcAverageGpa([{ score: 90, credits: 3 }, { score: 80, credits: 2 }])).toBe(3.6)
  })
  it('returns 0 for empty list', () => {
    expect(calcAverageGpa([])).toBe(0)
  })
})
