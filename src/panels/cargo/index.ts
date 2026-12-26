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
      { name: 'cargo-couriers', labelKey: 'cargo.nav.couriers', path: '/panels/cargo/couriers' },
      { name: 'cargo-branches', labelKey: 'cargo.nav.branches', path: '/panels/cargo/branches' },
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
      {
        path: 'couriers',
        name: 'cargo-couriers',
        component: () => import('./CouriersView.vue'),
        meta: { requiresAuth: true, titleKey: 'cargo.nav.couriers' },
      },
      {
        path: 'couriers/:id',
        name: 'cargo-courier',
        component: () => import('./CourierView.vue'),
        meta: { requiresAuth: true, titleKey: 'cargo.courier.detail', parent: 'cargo-couriers' },
      },
      {
        path: 'branches',
        name: 'cargo-branches',
        component: () => import('./BranchesView.vue'),
        meta: { requiresAuth: true, titleKey: 'cargo.nav.branches' },
      },
    ],
  },
  messages: { tr, en },
}
