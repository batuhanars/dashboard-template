import { HeartPulse } from 'lucide-vue-next'
import type { Panel } from '../types'
import en from './locales/en.json'
import tr from './locales/tr.json'

export const healthPanel: Panel = {
  nav: {
    name: 'health',
    labelKey: 'health.title',
    icon: HeartPulse,
    children: [
      { name: 'health-overview', labelKey: 'health.nav.overview', path: '/panels/health/overview' },
      { name: 'health-flow', labelKey: 'health.nav.flow', path: '/panels/health/flow' },
      { name: 'health-patients', labelKey: 'health.nav.patients', path: '/panels/health/patients' },
      { name: 'health-labs', labelKey: 'health.nav.labs', path: '/panels/health/labs' },
    ],
  },
  route: {
    path: 'panels/health',
    name: 'health',
    redirect: { name: 'health-overview' },
    meta: { requiresAuth: true, titleKey: 'health.title' },
    children: [
      {
        path: 'overview',
        name: 'health-overview',
        component: () => import('./OverviewView.vue'),
        meta: { requiresAuth: true, titleKey: 'health.nav.overview' },
      },
      {
        path: 'flow',
        name: 'health-flow',
        component: () => import('./FlowView.vue'),
        meta: { requiresAuth: true, titleKey: 'health.nav.flow' },
      },
      {
        path: 'patients',
        name: 'health-patients',
        component: () => import('./PatientsView.vue'),
        meta: { requiresAuth: true, titleKey: 'health.nav.patients' },
      },
      {
        path: 'patients/:id',
        name: 'health-patient',
        component: () => import('./PatientView.vue'),
        meta: { requiresAuth: true, titleKey: 'health.patient.detail', parent: 'health-patients' },
      },
      {
        path: 'patients/:id/prescribe',
        name: 'health-prescribe',
        component: () => import('./PrescribeView.vue'),
        meta: {
          requiresAuth: true,
          titleKey: 'health.prescription.new',
          parent: 'health-patients',
        },
      },
      {
        path: 'prescriptions/:no',
        name: 'health-prescription',
        component: () => import('./PrescriptionView.vue'),
        meta: {
          requiresAuth: true,
          titleKey: 'health.prescription.detail',
          parent: 'health-patients',
        },
      },
      {
        path: 'labs',
        name: 'health-labs',
        component: () => import('./LabsView.vue'),
        meta: { requiresAuth: true, titleKey: 'health.nav.labs' },
      },
      {
        path: 'labs/:id',
        name: 'health-lab',
        component: () => import('./LabView.vue'),
        meta: { requiresAuth: true, titleKey: 'health.lab.detail', parent: 'health-labs' },
      },
    ],
  },
  messages: { tr, en },
}
