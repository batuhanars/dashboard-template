import { Blocks, Component as Cube, LayoutDashboard, Settings, Users } from 'lucide-vue-next'
import type { Component } from 'vue'
import { panels } from '@/panels'

export interface SubNavItem {
  name: string
  labelKey: string
  path: string
}

export interface NavItem {
  name: string
  labelKey: string
  icon: Component
  path?: string
  children?: SubNavItem[]
}

export interface NavGroup {
  labelKey?: string
  items: NavItem[]
}

export const navGroups: NavGroup[] = [
  {
    items: [{ name: 'home', labelKey: 'nav.dashboard', icon: LayoutDashboard, path: '/' }],
  },
  {
    labelKey: 'nav.group.management',
    items: [
      { name: 'users', labelKey: 'nav.users', icon: Users, path: '/users' },
      { name: 'settings', labelKey: 'nav.settings', icon: Settings, path: '/settings' },
    ],
  },
  { labelKey: 'nav.group.panels', items: panels.map((panel) => panel.nav) },
  {
    labelKey: 'nav.group.resources',
    items: [
      {
        name: 'gallery',
        labelKey: 'nav.gallery',
        icon: Cube,
        children: [
          { name: 'gallery-buttons', labelKey: 'nav.galleryButtons', path: '/components/buttons' },
          { name: 'gallery-inputs', labelKey: 'nav.galleryInputs', path: '/components/inputs' },
          {
            name: 'gallery-selection',
            labelKey: 'nav.gallerySelection',
            path: '/components/selection',
          },
          {
            name: 'gallery-overlays',
            labelKey: 'nav.galleryOverlays',
            path: '/components/overlays',
          },
          { name: 'gallery-content', labelKey: 'nav.galleryContent', path: '/components/content' },
        ],
      },
      {
        name: 'ui-kit',
        labelKey: 'nav.uiKit',
        icon: Blocks,
        children: [
          { name: 'ui-kit-charts', labelKey: 'nav.uiKitCharts', path: '/ui-kit/charts' },
          { name: 'ui-kit-process', labelKey: 'nav.uiKitProcess', path: '/ui-kit/process' },
          { name: 'ui-kit-tables', labelKey: 'nav.uiKitTables', path: '/ui-kit/tables' },
          { name: 'ui-kit-forms', labelKey: 'nav.uiKitForms', path: '/ui-kit/forms' },
          { name: 'ui-kit-editor', labelKey: 'nav.uiKitEditor', path: '/ui-kit/editor' },
          { name: 'ui-kit-widgets', labelKey: 'nav.uiKitWidgets', path: '/ui-kit/widgets' },
          { name: 'ui-kit-calendar', labelKey: 'nav.uiKitCalendar', path: '/ui-kit/calendar' },
          { name: 'ui-kit-maps', labelKey: 'nav.uiKitMaps', path: '/ui-kit/maps' },
          { name: 'ui-kit-messages', labelKey: 'nav.uiKitMessages', path: '/ui-kit/messages' },
          { name: 'ui-kit-inbox', labelKey: 'nav.uiKitInbox', path: '/ui-kit/inbox' },
          { name: 'ui-kit-kanban', labelKey: 'nav.uiKitKanban', path: '/ui-kit/kanban' },
        ],
      },
    ],
  },
]
