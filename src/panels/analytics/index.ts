import { ChartSpline } from 'lucide-vue-next'
import type { Panel } from '../types'
import en from './locales/en.json'
import tr from './locales/tr.json'

export const analyticsPanel: Panel = {
  nav: {
    name: 'analytics',
    labelKey: 'analytics.title',
    icon: ChartSpline,
    children: [
      {
        name: 'analytics-overview',
        labelKey: 'analytics.nav.overview',
        path: '/panels/analytics/overview',
      },
      { name: 'analytics-live', labelKey: 'analytics.nav.live', path: '/panels/analytics/live' },
      { name: 'analytics-pages', labelKey: 'analytics.nav.pages', path: '/panels/analytics/pages' },
      {
        name: 'analytics-conversions',
        labelKey: 'analytics.nav.conversions',
        path: '/panels/analytics/conversions',
      },
    ],
  },
  route: {
    path: 'panels/analytics',
    name: 'analytics',
    redirect: { name: 'analytics-overview' },
    meta: { requiresAuth: true, titleKey: 'analytics.title' },
    children: [
      {
        path: 'overview',
        name: 'analytics-overview',
        component: () => import('./OverviewView.vue'),
        meta: { requiresAuth: true, titleKey: 'analytics.nav.overview' },
      },
      {
        path: 'live',
        name: 'analytics-live',
        component: () => import('./LiveView.vue'),
        meta: { requiresAuth: true, titleKey: 'analytics.nav.live' },
      },
      {
        path: 'pages',
        name: 'analytics-pages',
        component: () => import('./PagesView.vue'),
        meta: { requiresAuth: true, titleKey: 'analytics.nav.pages' },
      },
      {
        path: 'pages/:id',
        name: 'analytics-page',
        component: () => import('./PageView.vue'),
        meta: { requiresAuth: true, titleKey: 'analytics.page.title', parent: 'analytics-pages' },
      },
      {
        path: 'conversions',
        name: 'analytics-conversions',
        component: () => import('./ConversionsView.vue'),
        meta: { requiresAuth: true, titleKey: 'analytics.nav.conversions' },
      },
    ],
  },
  messages: { tr, en },
}
