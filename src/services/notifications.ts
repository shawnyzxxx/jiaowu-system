import { apiGet } from '../api/client'
import type { NotificationRow } from '../api/types'

export async function getNotifications(role?: string): Promise<NotificationRow[]> {
  return apiGet(`/api/notifications${role ? `?role=${encodeURIComponent(role)}` : ''}`)
}
