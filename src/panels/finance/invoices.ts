import dayjs from 'dayjs'
import { documentTotals, toCents, type DocumentLine } from '@/lib/documents'
import type { Tone } from '@/lib/tones'

/** Kesilen faturanın kalemleri; adı `finance.service.<service>` metninden gelir. */
export const SERVICES = [
  'development',
  'design',
  'maintenance',
  'hosting',
  'training',
  'consulting',
] as const
export type Service = (typeof SERVICES)[number]

export const PAYMENT_METHODS = ['transfer', 'card', 'cheque', 'cash'] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

export interface Contact {
  id: string
  name: string
  person: string
  email: string
  phone: string
}

export interface Payment {
  id: string
  date: string
  amount: number
  method: PaymentMethod
}

/** Bütün tarihler `YYYY-MM-DD`. */
export interface Invoice {
  no: string
  contactId: string
  status: 'draft' | 'issued' | 'cancelled'
  issueDate: string
  dueDate: string
  lines: DocumentLine<Service>[]
  /** Yüzde, 0–100 */
  discount: number
  note: string
  /** Eskiden yeniye */
  payments: Payment[]
}

export type InvoiceDraft = Pick<
  Invoice,
  'contactId' | 'issueDate' | 'dueDate' | 'lines' | 'discount' | 'note'
>

/** Listede görünen durum: ödeme ve vade bilgisinden türer. */
export const INVOICE_STATES = ['draft', 'open', 'overdue', 'paid', 'cancelled'] as const
export type InvoiceState = (typeof INVOICE_STATES)[number]

export interface InvoiceSummary extends Invoice {
  contact: Contact
  total: number
  paid: number
  /** Taslak ve iptalde sıfır */
  remaining: number
  state: InvoiceState
  /** Vadesi geçen gün sayısı; geçmediyse sıfır */
  daysLate: number
}

export const DUE_DAYS = 30

export const invoiceTone: Record<InvoiceState, Tone> = {
  draft: 'neutral',
  open: 'info',
  overdue: 'danger',
  paid: 'success',
  cancelled: 'neutral',
}

function stateOf(status: Invoice['status'], remaining: number, daysLate: number): InvoiceState {
  if (status !== 'issued') return status
  if (!remaining) return 'paid'
  return daysLate ? 'overdue' : 'open'
}

export function summarizeInvoice(
  invoice: Invoice,
  contact: Contact,
  today: string,
): InvoiceSummary {
  const { total } = documentTotals(invoice)
  const paid = toCents(invoice.payments.reduce((sum, { amount }) => sum + amount, 0))
  const remaining = invoice.status === 'issued' ? Math.max(0, toCents(total - paid)) : 0
  const daysLate = remaining ? Math.max(0, dayjs(today).diff(invoice.dueDate, 'day')) : 0
  const state = stateOf(invoice.status, remaining, daysLate)
  return { ...invoice, contact, total, paid, remaining, state, daysLate }
}
