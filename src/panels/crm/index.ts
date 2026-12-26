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
      { name: 'crm-customers', labelKey: 'crm.nav.customers', path: '/panels/crm/customers' },
      { name: 'crm-quotes', labelKey: 'crm.nav.quotes', path: '/panels/crm/quotes' },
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
      {
        path: 'customers',
        name: 'crm-customers',
        component: () => import('./CustomersView.vue'),
        meta: { requiresAuth: true, titleKey: 'crm.nav.customers' },
      },
      {
        path: 'customers/:id',
        name: 'crm-customer',
        component: () => import('./CustomerView.vue'),
        meta: { requiresAuth: true, titleKey: 'crm.customer.detail', parent: 'crm-customers' },
      },
      {
        path: 'quotes',
        name: 'crm-quotes',
        component: () => import('./QuotesView.vue'),
        meta: { requiresAuth: true, titleKey: 'crm.nav.quotes' },
      },
      {
        path: 'quotes/new',
        name: 'crm-quote-new',
        component: () => import('./QuoteEditView.vue'),
        meta: { requiresAuth: true, titleKey: 'crm.quote.new', parent: 'crm-quotes' },
      },
      {
        path: 'quotes/:no',
        name: 'crm-quote',
        component: () => import('./QuoteView.vue'),
        meta: { requiresAuth: true, titleKey: 'crm.quote.detail', parent: 'crm-quotes' },
      },
      {
        path: 'quotes/:no/edit',
        name: 'crm-quote-edit',
        component: () => import('./QuoteEditView.vue'),
        meta: { requiresAuth: true, titleKey: 'crm.quote.edit', parent: 'crm-quotes' },
      },
    ],
  },
  messages: { tr, en },
}
