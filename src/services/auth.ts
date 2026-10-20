import type { Role, User } from '../types'
import { users } from '../mock/users'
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
  await delay(null, 300)
  const user = users.find(u => u.id === account)
  if (!user || user.password !== password) {
    throw new Error('学号/工号或密码错误')
  }
  if (user.status === 'disabled') {
    throw new Error('账号已被停用，请联系管理员')
  }
  setSession(user)
  return user
}

export function logout(): void {
  setSession(null)
}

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

export async function changePassword(userId: string, oldPwd: string, newPwd: string): Promise<void> {
  await delay(null, 150)
  const u = users.find(x => x.id === userId)
  if (!u || u.password !== oldPwd) throw new Error('原密码不正确')
  u.password = newPwd
  const s = getSession()
  if (s?.id === userId) setSession(u)
}
