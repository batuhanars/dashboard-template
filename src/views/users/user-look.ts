import { LogIn, MessageCircle, Pencil, Plus, Trash2, type LucideIcon } from 'lucide-vue-next'
import type { Tone } from '@/lib/tones'
import type { Activity, UserRole, UserStatus } from '@/types/api'

/** Kullanıcı ekranlarının ortak renk ve ikonları */
export const statusTone: Record<UserStatus, Tone> = {
  active: 'success',
  pending: 'warning',
  inactive: 'neutral',
}
export const roleTone: Record<UserRole, Tone> = {
  admin: 'info',
  editor: 'success',
  viewer: 'neutral',
}
export const activityLook: Record<Activity['type'], { icon: LucideIcon; tone: Tone }> = {
  login: { icon: LogIn, tone: 'info' },
  create: { icon: Plus, tone: 'success' },
  update: { icon: Pencil, tone: 'warning' },
  delete: { icon: Trash2, tone: 'danger' },
  comment: { icon: MessageCircle, tone: 'neutral' },
}
