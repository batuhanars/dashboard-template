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
      {
        name: 'booking-appointments',
        labelKey: 'booking.nav.appointments',
        path: '/panels/booking/appointments',
      },
      {
        name: 'booking-clients',
        labelKey: 'booking.nav.clients',
        path: '/panels/booking/clients',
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
      {
        path: 'appointments',
        name: 'booking-appointments',
        component: () => import('./AppointmentsView.vue'),
        meta: { requiresAuth: true, titleKey: 'booking.nav.appointments' },
      },
      {
        path: 'clients',
        name: 'booking-clients',
        component: () => import('./ClientsView.vue'),
        meta: { requiresAuth: true, titleKey: 'booking.nav.clients' },
      },
      {
        path: 'clients/:id',
        name: 'booking-client',
        component: () => import('./ClientView.vue'),
        meta: {
          requiresAuth: true,
          titleKey: 'booking.client.detail',
          parent: 'booking-clients',
        },
      },
    ],
  },
  messages: { tr, en },
}
