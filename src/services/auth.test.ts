import { describe, it, expect, beforeAll } from 'vitest'
import { login } from './auth'

beforeAll(() => {
  globalThis.localStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
    clear: () => {},
    key: () => null,
    length: 0,
  } as Storage
})

describe('login', () => {
  it('gives the same message for wrong password and nonexistent account', async () => {
    const wrongPw = login('2024010101', 'nope').catch(e => e.message)
    const noUser = login('9999999999', 'x').catch(e => e.message)
    expect(await wrongPw).toBe('学号/工号或密码错误')
    expect(await noUser).toBe('学号/工号或密码错误')
  })

  it('returns the user on success', async () => {
    const u = await login('2024010101', '123456')
    expect(u.name).toBe('张明')
  })
})
