import type { Tone } from '@/lib/tones'

export type KanbanColumnId = 'todo' | 'doing' | 'review' | 'done'
export type KanbanPriority = 'low' | 'medium' | 'high'
export type KanbanLabel = 'design' | 'development' | 'content'

export interface KanbanCard {
  id: string
  column: KanbanColumnId
  title: string
  /** Örnek kartların çevrilebilir başlığı; verilirse `title` yerine gösterilir. */
  titleKey?: string
  label?: KanbanLabel
  priority?: KanbanPriority
  /** YYYY-MM-DD */
  due?: string
  assignee?: string
  checklist?: { done: number; total: number }
}

export const KANBAN_COLUMNS: { id: KanbanColumnId; dotClass: string }[] = [
  { id: 'todo', dotClass: 'bg-chart-muted' },
  { id: 'doing', dotClass: 'bg-chart-1' },
  { id: 'review', dotClass: 'bg-chart-warning' },
  { id: 'done', dotClass: 'bg-chart-success' },
]

export const priorityTone: Record<KanbanPriority, Tone> = {
  low: 'neutral',
  medium: 'warning',
  high: 'danger',
}

export const labelDotClass: Record<KanbanLabel, string> = {
  design: 'bg-chart-5',
  development: 'bg-chart-1',
  content: 'bg-chart-3',
}

/** Kartı `changes` ile günceller ve `beforeId` kartının önüne, verilmezse listenin sonuna koyar. */
export function moveCard<T extends { id: string }>(
  cards: readonly T[],
  id: string,
  changes: Partial<T>,
  beforeId: string | null,
): T[] {
  const card = cards.find((item) => item.id === id)
  if (!card || beforeId === id) return [...cards]
  const others = cards.filter((item) => item.id !== id)
  const index = beforeId ? others.findIndex((item) => item.id === beforeId) : -1
  const position = index === -1 ? others.length : index
  return [...others.slice(0, position), { ...card, ...changes }, ...others.slice(position)]
}
