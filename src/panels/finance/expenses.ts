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

/** Bütün tarihler `YYYY-MM-DD`. */
export interface Expense {
  id: string
  category: ExpenseCategory
  /** Ödemenin yapılacağı kişi ya da kurum */
  payee: string
  dueDate: string
  /** KDV dahil, TL */
  amount: number
  /** Ödenmediyse null */
  paidAt: string | null
}
