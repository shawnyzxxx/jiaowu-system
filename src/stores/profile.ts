import { defineStore } from 'pinia'
import type { User } from '../types'
import { useAuthStore } from './auth'
import { updateProfile, setSession } from '../services/auth'

export const useProfileStore = defineStore('profile', {
  getters: {
    profile(): User | null {
      return useAuthStore().user
    },
  },
  actions: {
    init() {},
    async update(patch: Partial<User>) {
      const auth = useAuthStore()
      if (!auth.user) return
      await updateProfile(
        auth.user.id,
        auth.user.role,
        patch.phone ?? auth.user.phone,
        patch.email ?? auth.user.email,
      )
      auth.user = { ...auth.user, ...patch }
      setSession(auth.user)
    },
  },
})
