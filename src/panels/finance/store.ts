import { toDateKey } from '@/lib/calendar'
import { createAccounts } from './accounts'
import type { Contact, ContactDraft } from './contacts'
import { createContacts } from './data/contacts'
import { createExpenses } from './data/expenses'
import { createInvoices } from './data/invoices'
import { expenseState, type Expense, type ExpenseDraft, type ExpenseSummary } from './expenses'
import { summarizeInvoice, type Invoice, type InvoiceDraft, type Payment } from './invoices'

/** Panelin ortak verisi: bütün sayfalar aynı kayıtları görür. Sayfa yenilenince başa döner. */
export const useFinanceStore = defineStore('panel-finance', () => {
  const contacts = shallowRef<Contact[]>(createContacts())
  /** Yeniden eskiye */
  const invoices = shallowRef<Invoice[]>(
    createInvoices(contacts.value.filter(({ kind }) => kind === 'customer')),
  )
  const expenses = shallowRef<Expense[]>(createExpenses())
  const now = useNow({ interval: 60_000 })
  const today = computed(() => toDateKey(now.value))

  const byId = computed(() => new Map(contacts.value.map((contact) => [contact.id, contact])))
  const customers = computed(() => contacts.value.filter(({ kind }) => kind === 'customer'))
  const suppliers = computed(() => contacts.value.filter(({ kind }) => kind === 'supplier'))

  /** Faturalar; ödenen, kalan ve durum hesaplanmış olarak. */
  const summaries = computed(() => {
    return invoices.value.flatMap((invoice) => {
      const contact = byId.value.get(invoice.contactId)
      return contact ? [summarizeInvoice(invoice, contact, today.value)] : []
    })
  })
  /** Giderler; tedarikçisi ve durumuyla. */
  const bills = computed<ExpenseSummary[]>(() =>
    expenses.value.map((expense) => ({
      ...expense,
      supplier: byId.value.get(expense.supplierId ?? '') ?? null,
      state: expenseState(expense, today.value),
    })),
  )
  const accounts = computed(() => createAccounts(contacts.value, summaries.value, bills.value))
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

  function addExpense(draft: ExpenseDraft): void {
    expenses.value = [{ ...draft, id: crypto.randomUUID() }, ...expenses.value]
  }

  function updateExpenses(ids: readonly string[], changes: Partial<ExpenseDraft>): void {
    expenses.value = expenses.value.map((item) =>
      ids.includes(item.id) ? { ...item, ...changes } : item,
    )
  }

  function removeExpense(id: string): void {
    expenses.value = expenses.value.filter((item) => item.id !== id)
  }

  function restoreExpenses(previous: readonly Expense[]): void {
    expenses.value = [...previous]
  }

  function addContact(draft: ContactDraft): string {
    const id = crypto.randomUUID()
    contacts.value = [...contacts.value, { ...draft, id }]
    return id
  }

  function updateContact(id: string, draft: ContactDraft): void {
    contacts.value = contacts.value.map((item) => (item.id === id ? { ...draft, id } : item))
  }

  return {
    contacts,
    invoices,
    summaries,
    expenses,
    bills,
    customers,
    suppliers,
    accounts,
    today,
    findInvoice,
    addInvoice,
    updateInvoice,
    removeInvoice,
    addPayment,
    restoreInvoices,
    addExpense,
    updateExpenses,
    removeExpense,
    restoreExpenses,
    addContact,
    updateContact,
  }
})
