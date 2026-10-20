import { defineStore } from 'pinia'
import type { User } from '../types'
import { useAuthStore } from './auth'

const KEY = 'jw.profile.overrides'

export const useProfileStore = defineStore('profile', {
  state: () => ({ overrides: {} as Partial<User> }),
  getters: {
    profile(state): User | null {
      const auth = useAuthStore()
      return auth.user ? { ...auth.user, ...state.overrides } : null
    },
  },
  actions: {
    init() {
      try {
        this.overrides = JSON.parse(localStorage.getItem(KEY) ?? '{}')
      } catch {
        this.overrides = {}
      }
    },
    update(patch: Partial<User>) {
      this.overrides = { ...this.overrides, ...patch }
      localStorage.setItem(KEY, JSON.stringify(this.overrides))
    },
  },
})
