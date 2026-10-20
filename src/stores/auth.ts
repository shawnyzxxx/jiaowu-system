import { defineStore } from 'pinia'
import type { Role, User } from '../types'
import * as auth from '../services/auth'

export const useAuthStore = defineStore('auth', {
  state: () => ({ user: null as User | null }),
  getters: {
    isAuthenticated: s => !!s.user,
    role: s => (s.user?.role ?? null) as Role | null,
  },
  actions: {
    init() {
      this.user = auth.getSession()
    },
    async login(account: string, password: string) {
      this.user = await auth.login(account, password)
    },
    async loginBySms(phone: string, code: string) {
      this.user = await auth.verifySms(phone, code)
    },
    async loginByQr(role: Role = 'student') {
      this.user = await auth.qrLogin(role)
    },
    logout() {
      auth.logout()
      this.user = null
    },
  },
})
