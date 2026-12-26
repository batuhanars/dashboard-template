import { Building2 } from 'lucide-vue-next'
import type { Panel } from '../types'
import en from './locales/en.json'
import tr from './locales/tr.json'

export const realEstatePanel: Panel = {
  nav: {
    name: 'realestate',
    labelKey: 'realestate.title',
    icon: Building2,
    children: [
      {
        name: 'realestate-overview',
        labelKey: 'realestate.nav.overview',
        path: '/panels/realestate/overview',
      },
      {
        name: 'realestate-listings',
        labelKey: 'realestate.nav.listings',
        path: '/panels/realestate/listings',
      },
      {
        name: 'realestate-requests',
        labelKey: 'realestate.nav.requests',
        path: '/panels/realestate/requests',
      },
      {
        name: 'realestate-viewings',
        labelKey: 'realestate.nav.viewings',
        path: '/panels/realestate/viewings',
      },
    ],
  },
  route: {
    path: 'panels/realestate',
    name: 'realestate',
    redirect: { name: 'realestate-overview' },
    meta: { requiresAuth: true, titleKey: 'realestate.title' },
    children: [
      {
        path: 'overview',
        name: 'realestate-overview',
        component: () => import('./OverviewView.vue'),
        meta: { requiresAuth: true, titleKey: 'realestate.nav.overview' },
      },
      {
        path: 'listings',
        name: 'realestate-listings',
        component: () => import('./ListingsView.vue'),
        meta: { requiresAuth: true, titleKey: 'realestate.nav.listings' },
      },
      {
        path: 'listings/:no',
        name: 'realestate-listing',
        component: () => import('./ListingView.vue'),
        meta: {
          requiresAuth: true,
          titleKey: 'realestate.listing.detail',
          parent: 'realestate-listings',
        },
      },
      {
        path: 'requests',
        name: 'realestate-requests',
        component: () => import('./RequestsView.vue'),
        meta: { requiresAuth: true, titleKey: 'realestate.nav.requests' },
      },
      {
        path: 'viewings',
        name: 'realestate-viewings',
        component: () => import('./ViewingsView.vue'),
        meta: { requiresAuth: true, titleKey: 'realestate.nav.viewings' },
      },
    ],
  },
  messages: { tr, en },
}
