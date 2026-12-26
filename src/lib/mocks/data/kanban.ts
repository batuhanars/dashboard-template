import dayjs from 'dayjs'
import type { KanbanCard } from '@/lib/kanban'

type Seed = Omit<KanbanCard, 'title' | 'titleKey' | 'due'> & { dueInDays?: number }

const seeds: Seed[] = [
  {
    id: 'landing',
    column: 'todo',
    label: 'design',
    priority: 'high',
    dueInDays: 3,
    assignee: 'Elif Demir',
    checklist: { done: 0, total: 4 },
  },
  {
    id: 'faq',
    column: 'todo',
    label: 'content',
    priority: 'low',
    dueInDays: 9,
    assignee: 'Zeynep Kaya',
  },
  {
    id: 'export',
    column: 'todo',
    label: 'development',
    priority: 'medium',
    assignee: 'Mert Yıldız',
  },
  {
    id: 'onboarding',
    column: 'doing',
    label: 'design',
    priority: 'medium',
    dueInDays: 1,
    assignee: 'Elif Demir',
    checklist: { done: 3, total: 5 },
  },
  {
    id: 'payment',
    column: 'doing',
    label: 'development',
    priority: 'high',
    dueInDays: -1,
    assignee: 'Mert Yıldız',
    checklist: { done: 2, total: 6 },
  },
  {
    id: 'newsletter',
    column: 'review',
    label: 'content',
    priority: 'medium',
    dueInDays: 2,
    assignee: 'Zeynep Kaya',
    checklist: { done: 4, total: 4 },
  },
  {
    id: 'search',
    column: 'review',
    label: 'development',
    priority: 'low',
    dueInDays: 5,
    assignee: 'Can Öztürk',
  },
  {
    id: 'icons',
    column: 'done',
    label: 'design',
    priority: 'low',
    dueInDays: -4,
    assignee: 'Elif Demir',
    checklist: { done: 8, total: 8 },
  },
  {
    id: 'login',
    column: 'done',
    label: 'development',
    priority: 'high',
    dueInDays: -6,
    assignee: 'Can Öztürk',
  },
]

/** Teslim tarihleri sayfa açılışına göre hesaplanır. */
export function createKanbanCards(now = dayjs()): KanbanCard[] {
  return seeds.map(({ dueInDays, ...card }) => ({
    ...card,
    title: '',
    titleKey: `uiKit.kanban.sample.${card.id}`,
    due: dueInDays === undefined ? undefined : now.add(dueInDays, 'day').format('YYYY-MM-DD'),
  }))
}
