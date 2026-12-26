import { ShoppingBag } from 'lucide-vue-next'
import type { Panel } from '../types'
import en from './locales/en.json'
import tr from './locales/tr.json'

export const ecommercePanel: Panel = {
  nav: {
    name: 'ecommerce',
    labelKey: 'ecommerce.title',
    icon: ShoppingBag,
    children: [
      {
        name: 'ecommerce-overview',
        labelKey: 'ecommerce.nav.overview',
        path: '/panels/ecommerce/overview',
      },
      {
        name: 'ecommerce-orders',
        labelKey: 'ecommerce.nav.orders',
        path: '/panels/ecommerce/orders',
      },
      {
        name: 'ecommerce-products',
        labelKey: 'ecommerce.nav.products',
        path: '/panels/ecommerce/products',
      },
      {
        name: 'ecommerce-customers',
        labelKey: 'ecommerce.nav.customers',
        path: '/panels/ecommerce/customers',
      },
      {
        name: 'ecommerce-support',
        labelKey: 'ecommerce.nav.support',
        path: '/panels/ecommerce/support',
      },
    ],
  },
  route: {
    path: 'panels/ecommerce',
    name: 'ecommerce',
    redirect: { name: 'ecommerce-overview' },
    meta: { requiresAuth: true, titleKey: 'ecommerce.title' },
    children: [
      {
        path: 'overview',
        name: 'ecommerce-overview',
        component: () => import('./OverviewView.vue'),
        meta: { requiresAuth: true, titleKey: 'ecommerce.nav.overview' },
      },
      {
        path: 'orders',
        name: 'ecommerce-orders',
        component: () => import('./OrdersView.vue'),
        meta: { requiresAuth: true, titleKey: 'ecommerce.nav.orders' },
      },
      {
        path: 'orders/:no',
        name: 'ecommerce-order',
        component: () => import('./OrderView.vue'),
        meta: {
          requiresAuth: true,
          titleKey: 'ecommerce.order.detail',
          parent: 'ecommerce-orders',
        },
      },
      {
        path: 'products',
        name: 'ecommerce-products',
        component: () => import('./ProductsView.vue'),
        meta: { requiresAuth: true, titleKey: 'ecommerce.nav.products' },
      },
      {
        path: 'customers',
        name: 'ecommerce-customers',
        component: () => import('./CustomersView.vue'),
        meta: { requiresAuth: true, titleKey: 'ecommerce.nav.customers' },
      },
      {
        path: 'customers/:id',
        name: 'ecommerce-customer',
        component: () => import('./CustomerView.vue'),
        meta: {
          requiresAuth: true,
          titleKey: 'ecommerce.customer.detail',
          parent: 'ecommerce-customers',
        },
      },
      {
        path: 'support',
        name: 'ecommerce-support',
        component: () => import('./SupportView.vue'),
        meta: { requiresAuth: true, titleKey: 'ecommerce.nav.support' },
      },
    ],
  },
  messages: { tr, en },
}
