import { CalendarClock } from 'lucide-vue-next'
import type { Panel } from '../types'
import en from './locales/en.json'
import tr from './locales/tr.json'

export const bookingPanel: Panel = {
  nav: {
    name: 'booking',
    labelKey: 'booking.title',
    icon: CalendarClock,
    children: [
      {
        name: 'booking-overview',
        labelKey: 'booking.nav.overview',
        path: '/panels/booking/overview',
      },
      {
        name: 'booking-calendar',
        labelKey: 'booking.nav.calendar',
        path: '/panels/booking/calendar',
      },
    ],
  },
  route: {
    path: 'panels/booking',
    name: 'booking',
    redirect: { name: 'booking-overview' },
    meta: { requiresAuth: true, titleKey: 'booking.title' },
    children: [
      {
        path: 'overview',
        name: 'booking-overview',
        component: () => import('./OverviewView.vue'),
        meta: { requiresAuth: true, titleKey: 'booking.nav.overview' },
      },
      {
        path: 'calendar',
        name: 'booking-calendar',
        component: () => import('./CalendarView.vue'),
        meta: { requiresAuth: true, titleKey: 'booking.nav.calendar' },
      },
    ],
  },
  messages: { tr, en },
}
