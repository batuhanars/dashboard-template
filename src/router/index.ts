import { createRouter, createWebHistory } from 'vue-router'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import AuthLayout from '@/layouts/AuthLayout.vue'
import { panels } from '@/panels'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: DashboardLayout,
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('@/views/dashboard/DashboardView.vue'),
          meta: { requiresAuth: true, titleKey: 'nav.dashboard' },
        },
        {
          path: 'users',
          name: 'users',
          component: () => import('@/views/users/UsersListView.vue'),
          meta: { requiresAuth: true, titleKey: 'nav.users' },
        },
        {
          path: 'users/:id',
          name: 'user-detail',
          component: () => import('@/views/users/UserDetailView.vue'),
          meta: { requiresAuth: true, titleKey: 'users.detail.title', parent: 'users' },
        },
        {
          path: 'settings',
          name: 'settings',
          component: () => import('@/views/settings/SettingsView.vue'),
          meta: { requiresAuth: true, titleKey: 'nav.settings' },
        },
        ...panels.map((panel) => panel.route),
        {
          path: 'ui-kit',
          name: 'ui-kit',
          redirect: { name: 'ui-kit-charts' },
          meta: { requiresAuth: true, titleKey: 'nav.uiKit' },
          children: [
            {
              path: 'charts',
              name: 'ui-kit-charts',
              component: () => import('@/views/ui-kit/UiKitChartsView.vue'),
              meta: { requiresAuth: true, titleKey: 'nav.uiKitCharts' },
            },
            {
              path: 'process',
              name: 'ui-kit-process',
              component: () => import('@/views/ui-kit/UiKitProcessView.vue'),
              meta: { requiresAuth: true, titleKey: 'nav.uiKitProcess' },
            },
            {
              path: 'tables',
              name: 'ui-kit-tables',
              component: () => import('@/views/ui-kit/UiKitTablesView.vue'),
              meta: { requiresAuth: true, titleKey: 'nav.uiKitTables' },
            },
            {
              path: 'feedback',
              name: 'ui-kit-feedback',
              component: () => import('@/views/ui-kit/UiKitFeedbackView.vue'),
              meta: { requiresAuth: true, titleKey: 'nav.uiKitFeedback' },
            },
            {
              path: 'forms',
              name: 'ui-kit-forms',
              component: () => import('@/views/ui-kit/UiKitFormsView.vue'),
              meta: { requiresAuth: true, titleKey: 'nav.uiKitForms' },
            },
            {
              path: 'widgets',
              name: 'ui-kit-widgets',
              component: () => import('@/views/ui-kit/UiKitWidgetsView.vue'),
              meta: { requiresAuth: true, titleKey: 'nav.uiKitWidgets' },
            },
            {
              path: 'calendar',
              name: 'ui-kit-calendar',
              component: () => import('@/views/ui-kit/UiKitCalendarView.vue'),
              meta: { requiresAuth: true, titleKey: 'nav.uiKitCalendar' },
            },
            {
              path: 'maps',
              name: 'ui-kit-maps',
              component: () => import('@/views/ui-kit/UiKitMapsView.vue'),
              meta: { requiresAuth: true, titleKey: 'nav.uiKitMaps' },
            },
            {
              path: 'messages',
              name: 'ui-kit-messages',
              component: () => import('@/views/ui-kit/UiKitMessagesView.vue'),
              meta: { requiresAuth: true, titleKey: 'nav.uiKitMessages' },
            },
            {
              path: 'inbox',
              name: 'ui-kit-inbox',
              component: () => import('@/views/ui-kit/UiKitInboxView.vue'),
              meta: { requiresAuth: true, titleKey: 'nav.uiKitInbox' },
            },
            {
              path: 'kanban',
              name: 'ui-kit-kanban',
              component: () => import('@/views/ui-kit/UiKitKanbanView.vue'),
              meta: { requiresAuth: true, titleKey: 'nav.uiKitKanban' },
            },
          ],
        },
      ],
    },
    {
      path: '/login',
      component: AuthLayout,
      children: [
        {
          path: '',
          name: 'login',
          component: () => import('@/views/auth/LoginView.vue'),
          meta: { requiresAuth: false },
        },
      ],
    },
    {
      path: '/forgot-password',
      component: AuthLayout,
      children: [
        {
          path: '',
          name: 'forgot-password',
          component: () => import('@/views/auth/ForgotPasswordView.vue'),
          meta: { requiresAuth: false },
        },
      ],
    },
  ],
})

export default router
