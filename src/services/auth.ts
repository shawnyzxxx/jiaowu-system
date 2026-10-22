import type { Role, User } from '../types'
import { users } from '../mock/users'
import { apiPostJson } from '../api/client'
import { delay } from './http'

const SESSION_KEY = 'jw.auth'

export function getSession(): User | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as User) : null
  } catch {
    return null
  }
}

export function setSession(u: User | null): void {
  if (u) localStorage.setItem(SESSION_KEY, JSON.stringify(u))
  else localStorage.removeItem(SESSION_KEY)
}

export async function login(account: string, password: string): Promise<User> {
  const user = await apiPostJson<User>('/api/auth/login', { account, password })
  setSession(user)
  return user
}

export async function changePassword(id: string, role: string, oldPassword: string, newPassword: string): Promise<void> {
  await apiPostJson('/api/auth/change-password', { id, role, oldPassword, newPassword })
}

export function logout(): void {
  setSession(null)
}

// 以下两种为演示登录（无真实短信/扫码服务）
export async function sendSmsCode(_phone: string): Promise<void> {
  await delay(null, 300)
}

export async function verifySms(phone: string, code: string): Promise<User> {
  await delay(null, 300)
  if (code !== '123456') throw new Error('验证码错误')
  const user = users.find(u => u.phone === phone)
  if (!user) throw new Error('该手机号未绑定账号')
  setSession(user)
  return user
}

export async function qrLogin(role: Role = 'student'): Promise<User> {
  await delay(null, 1500)
  const user = users.find(u => u.role === role && u.status === 'active')
  if (!user) throw new Error('无可用账号')
  setSession(user)
  return user
}
