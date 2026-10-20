import { defineStore } from 'pinia'

export type ToastType = 'success' | 'error' | 'info'
export interface ToastItem {
  id: number
  type: ToastType
  text: string
}

export const useToastStore = defineStore('toast', {
  state: () => ({ items: [] as ToastItem[] }),
  actions: {
    push(type: ToastType, text: string) {
      const id = Date.now()
      this.items.push({ id, type, text })
      setTimeout(() => {
        this.items = this.items.filter(t => t.id !== id)
      }, 3000)
    },
  },
})
