import { BellRing, CircleCheck, Users } from 'lucide-vue-next'
import type { Component } from 'vue'
import type { EventCategory } from '@/lib/calendar'
import type { Tone } from '@/lib/tones'

export const categoryMeta: Record<EventCategory, { icon: Component; tone: Tone; border: string }> =
  {
    meeting: { icon: Users, tone: 'info', border: 'border-info/50' },
    task: { icon: CircleCheck, tone: 'success', border: 'border-success/50' },
    reminder: { icon: BellRing, tone: 'warning', border: 'border-warning/50' },
  }
