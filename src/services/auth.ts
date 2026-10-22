import type { User } from '../types'
import { apiGet, apiPostJson } from '../api/client'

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

export async function updateProfile(id: string, role: string, phone: string, email: string): Promise<void> {
  await apiPostJson('/api/profile', { id, role, phone, email })
}

export function logout(): void {
  setSession(null)
}

// 短信登录（真实服务器端流程，验证码存 D1 并 5 分钟过期）
export async function sendSmsCode(phone: string): Promise<{ ok: boolean; devCode?: string }> {
  return apiPostJson<{ ok: boolean; devCode?: string }>('/api/auth/sms/send', { phone })
}

export async function verifySms(phone: string, code: string): Promise<User> {
  const user = await apiPostJson<User>('/api/auth/sms/verify', { phone, code })
  setSession(user)
  return user
}

// 扫码登录（真实二维码会话 + 轮询确认）
export async function qrCreate(): Promise<{ token: string }> {
  return apiPostJson('/api/auth/qr/create', {})
}

export async function qrStatus(token: string): Promise<{ status: string; user?: User }> {
  return apiGet(`/api/auth/qr/status?token=${encodeURIComponent(token)}`)
}

export async function qrConfirm(token: string, userId: string, role: string): Promise<{ ok: boolean }> {
  return apiPostJson('/api/auth/qr/confirm', { token, userId, role })
}
