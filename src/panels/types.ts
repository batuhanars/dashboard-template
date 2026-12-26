import type { RouteRecordRaw } from 'vue-router'
import type { NavItem } from '@/lib/nav'
import type { Locale } from '@/stores/ui'

/** Vitrin paneli: menüsü, adresleri ve metinleri kendi klasöründe durur. */
export interface Panel {
  nav: NavItem
  route: RouteRecordRaw
  messages: Record<Locale, Record<string, unknown>>
}
