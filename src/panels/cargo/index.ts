import { Truck } from 'lucide-vue-next'
import type { Panel } from '../types'
import en from './locales/en.json'
import tr from './locales/tr.json'

export const cargoPanel: Panel = {
  nav: {
    name: 'cargo',
    labelKey: 'cargo.title',
    icon: Truck,
    children: [
      { name: 'cargo-overview', labelKey: 'cargo.nav.overview', path: '/panels/cargo/overview' },
      { name: 'cargo-shipments', labelKey: 'cargo.nav.shipments', path: '/panels/cargo/shipments' },
    ],
  },
  route: {
    path: 'panels/cargo',
    name: 'cargo',
    redirect: { name: 'cargo-overview' },
    meta: { requiresAuth: true, titleKey: 'cargo.title' },
    children: [
      {
        path: 'overview',
        name: 'cargo-overview',
        component: () => import('./OverviewView.vue'),
        meta: { requiresAuth: true, titleKey: 'cargo.nav.overview' },
      },
      {
        path: 'shipments',
        name: 'cargo-shipments',
        component: () => import('./ShipmentsView.vue'),
        meta: { requiresAuth: true, titleKey: 'cargo.nav.shipments' },
      },
      {
        path: 'shipments/:no',
        name: 'cargo-shipment',
        component: () => import('./ShipmentView.vue'),
        meta: {
          requiresAuth: true,
          titleKey: 'cargo.shipment.detail',
          parent: 'cargo-shipments',
        },
      },
    ],
  },
  messages: { tr, en },
}
