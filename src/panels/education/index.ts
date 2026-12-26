import { GraduationCap } from 'lucide-vue-next'
import type { Panel } from '../types'
import en from './locales/en.json'
import tr from './locales/tr.json'

export const educationPanel: Panel = {
  nav: {
    name: 'education',
    labelKey: 'education.title',
    icon: GraduationCap,
    children: [
      {
        name: 'education-overview',
        labelKey: 'education.nav.overview',
        path: '/panels/education/overview',
      },
      {
        name: 'education-courses',
        labelKey: 'education.nav.courses',
        path: '/panels/education/courses',
      },
      {
        name: 'education-students',
        labelKey: 'education.nav.students',
        path: '/panels/education/students',
      },
      {
        name: 'education-assignments',
        labelKey: 'education.nav.assignments',
        path: '/panels/education/assignments',
      },
    ],
  },
  route: {
    path: 'panels/education',
    name: 'education',
    redirect: { name: 'education-overview' },
    meta: { requiresAuth: true, titleKey: 'education.title' },
    children: [
      {
        path: 'overview',
        name: 'education-overview',
        component: () => import('./OverviewView.vue'),
        meta: { requiresAuth: true, titleKey: 'education.nav.overview' },
      },
      {
        path: 'courses',
        name: 'education-courses',
        component: () => import('./CoursesView.vue'),
        meta: { requiresAuth: true, titleKey: 'education.nav.courses' },
      },
      {
        path: 'courses/new',
        name: 'education-course-new',
        component: () => import('./CourseEditView.vue'),
        meta: { requiresAuth: true, titleKey: 'education.course.new', parent: 'education-courses' },
      },
      {
        path: 'courses/:id',
        name: 'education-course',
        component: () => import('./CourseView.vue'),
        meta: {
          requiresAuth: true,
          titleKey: 'education.course.detail',
          parent: 'education-courses',
        },
      },
      {
        path: 'courses/:id/edit',
        name: 'education-course-edit',
        component: () => import('./CourseEditView.vue'),
        meta: {
          requiresAuth: true,
          titleKey: 'education.course.edit',
          parent: 'education-courses',
        },
      },
      {
        path: 'students',
        name: 'education-students',
        component: () => import('./StudentsView.vue'),
        meta: { requiresAuth: true, titleKey: 'education.nav.students' },
      },
      {
        path: 'students/:id',
        name: 'education-student',
        component: () => import('./StudentView.vue'),
        meta: {
          requiresAuth: true,
          titleKey: 'education.student.detail',
          parent: 'education-students',
        },
      },
      {
        path: 'assignments',
        name: 'education-assignments',
        component: () => import('./AssignmentsView.vue'),
        meta: { requiresAuth: true, titleKey: 'education.nav.assignments' },
      },
    ],
  },
  messages: { tr, en },
}
