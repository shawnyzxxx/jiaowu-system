import type { Role, User, UserStatus } from '../types'
import { users } from '../mock/users'
import { delay } from './http'

export async function getUsers(role?: Role, keyword?: string): Promise<User[]> {
  await delay(null)
  return users
    .filter(u => !role || u.role === role)
    .filter(u => !keyword || u.name.includes(keyword) || u.id.includes(keyword))
}

export async function addUser(input: Omit<User, 'status'> & { status?: UserStatus }): Promise<User> {
  await delay(null, 150)
  const u: User = { ...input, status: input.status ?? 'active' }
  users.push(u)
  return u
}

export async function setUserStatus(id: string, status: UserStatus): Promise<void> {
  await delay(null, 150)
  const u = users.find(x => x.id === id)
  if (u) u.status = status
}
