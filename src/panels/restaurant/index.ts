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
      {
        name: 'restaurant-tables',
        labelKey: 'restaurant.nav.tables',
        path: '/panels/restaurant/tables',
      },
      { name: 'restaurant-menu', labelKey: 'restaurant.nav.menu', path: '/panels/restaurant/menu' },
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
      {
        path: 'tables',
        name: 'restaurant-tables',
        component: () => import('./TablesView.vue'),
        meta: { requiresAuth: true, titleKey: 'restaurant.nav.tables' },
      },
      {
        path: 'menu',
        name: 'restaurant-menu',
        component: () => import('./MenuView.vue'),
        meta: { requiresAuth: true, titleKey: 'restaurant.nav.menu' },
      },
    ],
  },
  messages: { tr, en },
}
