import type { GradeLevel } from '../types'

export function scoreToGpa(score: number): number {
  if (score >= 90) return 4.0
  if (score >= 85) return 3.7
  if (score >= 82) return 3.3
  if (score >= 78) return 3.0
  if (score >= 75) return 2.7
  if (score >= 72) return 2.3
  if (score >= 68) return 2.0
  if (score >= 64) return 1.5
  if (score >= 60) return 1.0
  return 0
}

export function scoreToLevel(score: number): GradeLevel {
  if (score >= 90) return '优秀'
  if (score >= 80) return '良好'
  if (score >= 70) return '中等'
  if (score >= 60) return '及格'
  return '不及格'
}

export function calcAverageGpa(items: { score: number; credits: number }[]): number {
  const total = items.reduce((s, i) => s + i.credits, 0)
  if (total === 0) return 0
  const weighted = items.reduce((s, i) => s + scoreToGpa(i.score) * i.credits, 0)
  return Math.round((weighted / total) * 100) / 100
}
