import { Handshake } from 'lucide-vue-next'
import type { Panel } from '../types'
import en from './locales/en.json'
import tr from './locales/tr.json'

export const crmPanel: Panel = {
  nav: {
    name: 'crm',
    labelKey: 'crm.title',
    icon: Handshake,
    children: [
      { name: 'crm-overview', labelKey: 'crm.nav.overview', path: '/panels/crm/overview' },
      { name: 'crm-deals', labelKey: 'crm.nav.deals', path: '/panels/crm/deals' },
    ],
  },
  route: {
    path: 'panels/crm',
    name: 'crm',
    redirect: { name: 'crm-overview' },
    meta: { requiresAuth: true, titleKey: 'crm.title' },
    children: [
      {
        path: 'overview',
        name: 'crm-overview',
        component: () => import('./OverviewView.vue'),
        meta: { requiresAuth: true, titleKey: 'crm.nav.overview' },
      },
      {
        path: 'deals',
        name: 'crm-deals',
        component: () => import('./DealsView.vue'),
        meta: { requiresAuth: true, titleKey: 'crm.nav.deals' },
      },
    ],
  },
  messages: { tr, en },
}
