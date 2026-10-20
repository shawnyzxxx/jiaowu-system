export function verifySlider(offset: number, target: number, tolerance = 4): boolean {
  return Math.abs(offset - target) <= tolerance
}

export function generateImageCaptcha(length = 4): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return out
}

export function verifyImageCaptcha(input: string, expected: string): boolean {
  return input.trim().toUpperCase() === expected.toUpperCase()
}
