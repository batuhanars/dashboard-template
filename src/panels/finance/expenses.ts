import type { Tone } from '@/lib/tones'
import type { Contact } from './contacts'

export const EXPENSE_CATEGORIES = [
  'salary',
  'rent',
  'tax',
  'software',
  'marketing',
  'travel',
  'utilities',
  'office',
] as const
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number]

/** Aylık bütçe, KDV dahil TL */
export const MONTHLY_BUDGET: Record<ExpenseCategory, number> = {
  salary: 360_000,
  rent: 80_000,
  tax: 140_000,
  software: 36_000,
  marketing: 40_000,
  travel: 20_000,
  utilities: 18_000,
  office: 14_000,
}

/** Bütün tarihler `YYYY-MM-DD`. */
export interface Expense {
  id: string
  title: string
  category: ExpenseCategory
  /** Maaş ve vergi gibi giderlerde cari yoktur */
  supplierId: string | null
  /** Belge tarihi */
  date: string
  dueDate: string
  /** KDV dahil, TL */
  amount: number
  /** Ödenmediyse null */
  paidAt: string | null
}

export type ExpenseDraft = Omit<Expense, 'id'>

export const EXPENSE_STATES = ['open', 'overdue', 'paid'] as const
export type ExpenseState = (typeof EXPENSE_STATES)[number]

export interface ExpenseSummary extends Expense {
  supplier: Contact | null
  state: ExpenseState
}

export const expenseTone: Record<ExpenseState, Tone> = {
  open: 'info',
  overdue: 'danger',
  paid: 'success',
}

export const expenseState = ({ paidAt, dueDate }: Expense, today: string): ExpenseState =>
  paidAt ? 'paid' : dueDate < today ? 'overdue' : 'open'
