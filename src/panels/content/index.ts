import { Newspaper } from 'lucide-vue-next'
import type { Panel } from '../types'
import en from './locales/en.json'
import tr from './locales/tr.json'

export const contentPanel: Panel = {
  nav: {
    name: 'content',
    labelKey: 'content.title',
    icon: Newspaper,
    children: [
      {
        name: 'content-overview',
        labelKey: 'content.nav.overview',
        path: '/panels/content/overview',
      },
      { name: 'content-posts', labelKey: 'content.nav.posts', path: '/panels/content/posts' },
      { name: 'content-pages', labelKey: 'content.nav.pages', path: '/panels/content/pages' },
      { name: 'content-gallery', labelKey: 'content.nav.gallery', path: '/panels/content/gallery' },
    ],
  },
  route: {
    path: 'panels/content',
    name: 'content',
    redirect: { name: 'content-overview' },
    meta: { requiresAuth: true, titleKey: 'content.title' },
    children: [
      {
        path: 'overview',
        name: 'content-overview',
        component: () => import('./OverviewView.vue'),
        meta: { requiresAuth: true, titleKey: 'content.nav.overview' },
      },
      {
        path: 'posts',
        name: 'content-posts',
        component: () => import('./PostsView.vue'),
        meta: { requiresAuth: true, titleKey: 'content.nav.posts' },
      },
      {
        path: 'posts/new',
        name: 'content-post-new',
        component: () => import('./PostView.vue'),
        meta: { requiresAuth: true, titleKey: 'content.posts.new', parent: 'content-posts' },
      },
      {
        path: 'posts/:id',
        name: 'content-post',
        component: () => import('./PostView.vue'),
        meta: { requiresAuth: true, titleKey: 'content.posts.edit', parent: 'content-posts' },
      },
      {
        path: 'pages',
        name: 'content-pages',
        component: () => import('./PagesView.vue'),
        meta: { requiresAuth: true, titleKey: 'content.nav.pages' },
      },
      {
        path: 'pages/new',
        name: 'content-page-new',
        component: () => import('./PageView.vue'),
        meta: { requiresAuth: true, titleKey: 'content.pages.new', parent: 'content-pages' },
      },
      {
        path: 'pages/:id',
        name: 'content-page',
        component: () => import('./PageView.vue'),
        meta: { requiresAuth: true, titleKey: 'content.pages.edit', parent: 'content-pages' },
      },
      {
        path: 'gallery',
        name: 'content-gallery',
        component: () => import('./GalleryView.vue'),
        meta: { requiresAuth: true, titleKey: 'content.nav.gallery' },
      },
    ],
  },
  messages: { tr, en },
}
