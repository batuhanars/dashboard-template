import { UtensilsCrossed } from 'lucide-vue-next'
import type { Panel } from '../types'
import en from './locales/en.json'
import tr from './locales/tr.json'

export const restaurantPanel: Panel = {
  nav: {
    name: 'restaurant',
    labelKey: 'restaurant.title',
    icon: UtensilsCrossed,
    children: [
      {
        name: 'restaurant-overview',
        labelKey: 'restaurant.nav.overview',
        path: '/panels/restaurant/overview',
      },
      {
        name: 'restaurant-orders',
        labelKey: 'restaurant.nav.orders',
        path: '/panels/restaurant/orders',
      },
    ],
  },
  route: {
    path: 'panels/restaurant',
    name: 'restaurant',
    redirect: { name: 'restaurant-overview' },
    meta: { requiresAuth: true, titleKey: 'restaurant.title' },
    children: [
      {
        path: 'overview',
        name: 'restaurant-overview',
        component: () => import('./OverviewView.vue'),
        meta: { requiresAuth: true, titleKey: 'restaurant.nav.overview' },
      },
      {
        path: 'orders',
        name: 'restaurant-orders',
        component: () => import('./OrdersView.vue'),
        meta: { requiresAuth: true, titleKey: 'restaurant.nav.orders' },
      },
    ],
  },
  messages: { tr, en },
}
