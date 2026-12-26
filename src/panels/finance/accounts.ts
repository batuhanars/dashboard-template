import type { Contact } from './contacts'
import type { ExpenseSummary } from './expenses'
import type { InvoiceSummary } from './invoices'

export const LEDGER_KINDS = ['invoice', 'collection', 'bill', 'payment'] as const
export type LedgerKind = (typeof LEDGER_KINDS)[number]

/** Hesap hareketi. Borç bakiyeyi artırır (bize borçlanır), alacak azaltır. */
export interface LedgerEntry {
  key: string
  date: string
  kind: LedgerKind
  /** Fatura numarası ya da giderin adı */
  reference: string
  /** Hareketin faturası varsa numarası */
  invoiceNo: string | null
  debit: number
  credit: number
}

export interface Account extends Contact {
  /** Eskiden yeniye */
  entries: LedgerEntry[]
  /** Artıysa biz alacaklıyız, eksiyse borçluyuz */
  balance: number
  /** Vadesi geçen kısım, yönünden bağımsız */
  overdue: number
  lastDate: string | null
}

function invoiceEntries({ no, issueDate, total, payments }: InvoiceSummary): LedgerEntry[] {
  const base = { reference: no, invoiceNo: no }
  return [
    { ...base, key: no, date: issueDate, kind: 'invoice', debit: total, credit: 0 },
    ...payments.map(
      ({ id, date, amount }): LedgerEntry => ({
        ...base,
        key: `${no}-${id}`,
        date,
        kind: 'collection',
        debit: 0,
        credit: amount,
      }),
    ),
  ]
}

function expenseEntries({ id, title, date, amount, paidAt }: ExpenseSummary): LedgerEntry[] {
  const base = { reference: title, invoiceNo: null }
  const bill: LedgerEntry = { ...base, key: id, date, kind: 'bill', debit: 0, credit: amount }
  return paidAt
    ? [
        bill,
        { ...base, key: `${id}-paid`, date: paidAt, kind: 'payment', debit: amount, credit: 0 },
      ]
    : [bill]
}

export const netOf = (entries: readonly LedgerEntry[]) =>
  Math.round(entries.reduce((sum, { debit, credit }) => sum + debit - credit, 0) * 100) / 100

export function createAccounts(
  contacts: readonly Contact[],
  invoices: readonly InvoiceSummary[],
  expenses: readonly ExpenseSummary[],
): Account[] {
  return contacts.map((contact) => {
    const issued = invoices.filter(
      ({ contactId, status }) => contactId === contact.id && status === 'issued',
    )
    const bills = expenses.filter(({ supplierId }) => supplierId === contact.id)
    const entries = [...issued.flatMap(invoiceEntries), ...bills.flatMap(expenseEntries)].sort(
      (a, b) => a.date.localeCompare(b.date),
    )
    const overdue =
      issued.reduce((sum, { state, remaining }) => sum + (state === 'overdue' ? remaining : 0), 0) +
      bills.reduce((sum, { state, amount }) => sum + (state === 'overdue' ? amount : 0), 0)
    return {
      ...contact,
      entries,
      balance: netOf(entries),
      overdue,
      lastDate: entries.at(-1)?.date ?? null,
    }
  })
}
