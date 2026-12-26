import { FolderKanban } from 'lucide-vue-next'
import type { Panel } from '../types'
import en from './locales/en.json'
import tr from './locales/tr.json'

export const projectsPanel: Panel = {
  nav: {
    name: 'projects',
    labelKey: 'projects.title',
    icon: FolderKanban,
    children: [
      {
        name: 'projects-overview',
        labelKey: 'projects.nav.overview',
        path: '/panels/projects/overview',
      },
      { name: 'projects-list', labelKey: 'projects.nav.list', path: '/panels/projects/list' },
      { name: 'projects-tasks', labelKey: 'projects.nav.tasks', path: '/panels/projects/tasks' },
      { name: 'projects-team', labelKey: 'projects.nav.team', path: '/panels/projects/team' },
    ],
  },
  route: {
    path: 'panels/projects',
    name: 'projects',
    redirect: { name: 'projects-overview' },
    meta: { requiresAuth: true, titleKey: 'projects.title' },
    children: [
      {
        path: 'overview',
        name: 'projects-overview',
        component: () => import('./OverviewView.vue'),
        meta: { requiresAuth: true, titleKey: 'projects.nav.overview' },
      },
      {
        path: 'list',
        name: 'projects-list',
        component: () => import('./ProjectsView.vue'),
        meta: { requiresAuth: true, titleKey: 'projects.nav.list' },
      },
      {
        path: 'list/:id',
        name: 'projects-project',
        component: () => import('./ProjectView.vue'),
        meta: { requiresAuth: true, titleKey: 'projects.detail.title', parent: 'projects-list' },
      },
      {
        path: 'tasks',
        name: 'projects-tasks',
        component: () => import('./TasksView.vue'),
        meta: { requiresAuth: true, titleKey: 'projects.nav.tasks' },
      },
      {
        path: 'team',
        name: 'projects-team',
        component: () => import('./TeamView.vue'),
        meta: { requiresAuth: true, titleKey: 'projects.nav.team' },
      },
    ],
  },
  messages: { tr, en },
}
