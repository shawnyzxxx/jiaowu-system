import { describe, it, expect } from 'vitest'
import { verifySlider, generateImageCaptcha, verifyImageCaptcha } from './captcha'

describe('verifySlider', () => {
  it('passes only within tolerance', () => {
    expect(verifySlider(100, 100)).toBe(true)
    expect(verifySlider(103, 100)).toBe(true)
    expect(verifySlider(105, 100)).toBe(false)
  })
})

describe('verifyImageCaptcha', () => {
  it('is case-insensitive and trims', () => {
    expect(verifyImageCaptcha(' ab12 ', 'AB12')).toBe(true)
    expect(verifyImageCaptcha('ab13', 'AB12')).toBe(false)
  })
})

describe('generateImageCaptcha', () => {
  it('returns 4 chars', () => {
    expect(generateImageCaptcha(4)).toHaveLength(4)
  })
})
