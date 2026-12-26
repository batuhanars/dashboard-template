import { Landmark } from 'lucide-vue-next'
import type { Panel } from '../types'
import en from './locales/en.json'
import tr from './locales/tr.json'

export const financePanel: Panel = {
  nav: {
    name: 'finance',
    labelKey: 'finance.title',
    icon: Landmark,
    children: [
      {
        name: 'finance-overview',
        labelKey: 'finance.nav.overview',
        path: '/panels/finance/overview',
      },
      {
        name: 'finance-invoices',
        labelKey: 'finance.nav.invoices',
        path: '/panels/finance/invoices',
      },
    ],
  },
  route: {
    path: 'panels/finance',
    name: 'finance',
    redirect: { name: 'finance-overview' },
    meta: { requiresAuth: true, titleKey: 'finance.title' },
    children: [
      {
        path: 'overview',
        name: 'finance-overview',
        component: () => import('./OverviewView.vue'),
        meta: { requiresAuth: true, titleKey: 'finance.nav.overview' },
      },
      {
        path: 'invoices',
        name: 'finance-invoices',
        component: () => import('./InvoicesView.vue'),
        meta: { requiresAuth: true, titleKey: 'finance.nav.invoices' },
      },
      {
        path: 'invoices/new',
        name: 'finance-invoice-new',
        component: () => import('./InvoiceEditView.vue'),
        meta: { requiresAuth: true, titleKey: 'finance.invoice.new', parent: 'finance-invoices' },
      },
      {
        path: 'invoices/:no',
        name: 'finance-invoice',
        component: () => import('./InvoiceView.vue'),
        meta: {
          requiresAuth: true,
          titleKey: 'finance.invoice.detail',
          parent: 'finance-invoices',
        },
      },
      {
        path: 'invoices/:no/edit',
        name: 'finance-invoice-edit',
        component: () => import('./InvoiceEditView.vue'),
        meta: { requiresAuth: true, titleKey: 'finance.invoice.edit', parent: 'finance-invoices' },
      },
    ],
  },
  messages: { tr, en },
}
