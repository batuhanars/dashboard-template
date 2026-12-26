import dayjs from 'dayjs'
import { foldText } from '@/lib/search'
import { INVOICE_STATES } from '../invoices'
import { useFinanceStore } from '../store'

const FILTERS = ['all', ...INVOICE_STATES] as const
export type InvoiceFilter = (typeof FILTERS)[number]

const RATE_DAYS = 90

export function useInvoicesPage() {
  const { summaries, today } = storeToRefs(useFinanceStore())
  const { param, patch, search, range, pageIndex } = useListQuery()

  const state = computed<InvoiceFilter>({
    get: () => FILTERS.find((filter) => filter === param('state')) ?? 'all',
    set: (value) => patch({ state: value === 'all' ? undefined : value, page: undefined }),
  })
  const found = computed(() => {
    const query = foldText(search.value.trim())
    const { from, to } = range.value ?? { from: '', to: '9999' }
    return summaries.value.filter(
      ({ no, contact, issueDate }) =>
        issueDate >= from &&
        issueDate <= to &&
        foldText(`${no} ${contact.name} ${contact.person}`).includes(query),
    )
  })
  const byState = (value: InvoiceFilter) =>
    value === 'all' ? found.value : found.value.filter((invoice) => invoice.state === value)
  const counts = computed(() => FILTERS.map((value) => ({ value, count: byState(value).length })))
  const list = useListRows(
    computed(() => byState(state.value)),
    {
      no: (a, b) => a.no.localeCompare(b.no, 'tr', { numeric: true }),
      contact: (a, b) => a.contact.name.localeCompare(b.contact.name, 'tr'),
      issueDate: (a, b) => a.issueDate.localeCompare(b.issueDate),
      dueDate: (a, b) => a.dueDate.localeCompare(b.dueDate),
      total: (a, b) => a.total - b.total,
    },
    pageIndex,
  )

  const kpis = computed(() => {
    const issued = summaries.value.filter(({ status }) => status === 'issued')
    const since = dayjs(today.value).subtract(RATE_DAYS, 'day').format('YYYY-MM-DD')
    const month = today.value.slice(0, 7)
    // Tahsil süresi: kesildiği günden son ödemesine kadar
    const collected = issued.flatMap(({ state: invoiceState, issueDate, payments }) => {
      const paidAt = payments.at(-1)?.date
      return invoiceState === 'paid' && paidAt && paidAt > since
        ? [dayjs(paidAt).diff(issueDate, 'day')]
        : []
    })
    const sumRemaining = (items: typeof issued) =>
      items.reduce((sum, { remaining }) => sum + remaining, 0)
    return {
      receivable: sumRemaining(issued),
      overdue: sumRemaining(issued.filter((invoice) => invoice.state === 'overdue')),
      issued: issued
        .filter(({ issueDate }) => issueDate.startsWith(month))
        .reduce((sum, { total }) => sum + total, 0),
      collectDays: collected.length
        ? collected.reduce((sum, days) => sum + days, 0) / collected.length
        : 0,
    }
  })

  return { state, range, search, pageIndex, counts, kpis, ...list }
}
