import { toDateKey } from '@/lib/calendar'
import { createContacts } from './data/contacts'
import { createExpenses } from './data/expenses'
import { createInvoices } from './data/invoices'
import type { Expense } from './expenses'
import {
  summarizeInvoice,
  type Contact,
  type Invoice,
  type InvoiceDraft,
  type Payment,
} from './invoices'

/** Panelin ortak verisi: bütün sayfalar aynı kayıtları görür. Sayfa yenilenince başa döner. */
export const useFinanceStore = defineStore('panel-finance', () => {
  const contacts = shallowRef<Contact[]>(createContacts())
  /** Yeniden eskiye */
  const invoices = shallowRef<Invoice[]>(createInvoices(contacts.value))
  const expenses = shallowRef<Expense[]>(createExpenses())
  const now = useNow({ interval: 60_000 })
  const today = computed(() => toDateKey(now.value))

  /** Faturalar; ödenen, kalan ve durum hesaplanmış olarak. */
  const summaries = computed(() => {
    const byId = new Map(contacts.value.map((contact) => [contact.id, contact]))
    return invoices.value.flatMap((invoice) => {
      const contact = byId.get(invoice.contactId)
      return contact ? [summarizeInvoice(invoice, contact, today.value)] : []
    })
  })
  const findInvoice = (no: string) => summaries.value.find((invoice) => invoice.no === no)

  function addInvoice(draft: InvoiceDraft): string {
    const last = Math.max(0, ...invoices.value.map(({ no }) => Number(no.replace(/\D/g, ''))))
    const no = `F-${last + 1}`
    invoices.value = [{ ...draft, no, status: 'draft', payments: [] }, ...invoices.value]
    return no
  }

  function updateInvoice(no: string, changes: Partial<Invoice>): void {
    invoices.value = invoices.value.map((item) => (item.no === no ? { ...item, ...changes } : item))
  }

  function removeInvoice(no: string): void {
    invoices.value = invoices.value.filter((item) => item.no !== no)
  }

  function addPayment(no: string, payment: Omit<Payment, 'id'>): void {
    const invoice = invoices.value.find((item) => item.no === no)
    if (!invoice) return
    const payments = [...invoice.payments, { ...payment, id: crypto.randomUUID() }]
    updateInvoice(no, { payments: payments.sort((a, b) => a.date.localeCompare(b.date)) })
  }

  /** Geri alma: listenin önceki hali döner. */
  function restoreInvoices(previous: readonly Invoice[]): void {
    invoices.value = [...previous]
  }

  function setExpensePaid(id: string, paidAt: string | null): void {
    expenses.value = expenses.value.map((item) => (item.id === id ? { ...item, paidAt } : item))
  }

  return {
    contacts,
    invoices,
    summaries,
    expenses,
    today,
    findInvoice,
    addInvoice,
    updateInvoice,
    removeInvoice,
    addPayment,
    restoreInvoices,
    setExpensePaid,
  }
})
