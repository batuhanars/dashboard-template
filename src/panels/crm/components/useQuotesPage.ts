import dayjs from 'dayjs'
import { foldText } from '@/lib/search'
import { QUOTE_STATES, quoteState, quoteTotals, type Quote } from '../quotes'
import { useCrmStore } from '../store'

const FILTERS = ['all', ...QUOTE_STATES] as const
export type QuoteFilter = (typeof FILTERS)[number]

const RATE_DAYS = 90
const EXPIRING_DAYS = 3

export interface QuoteRow extends Quote {
  company: string
  net: number
}

export function useQuotesPage() {
  const store = useCrmStore()
  const { quotes, today } = storeToRefs(store)
  const { param, patch, search, range, pageIndex } = useListQuery()

  const state = computed<QuoteFilter>({
    get: () => FILTERS.find((filter) => filter === param('state')) ?? 'all',
    set: (value) => patch({ state: value === 'all' ? undefined : value, page: undefined }),
  })
  const all = computed<QuoteRow[]>(() => {
    const names = new Map(store.deals.map(({ id, company }) => [id, company.name]))
    return quotes.value.map((quote) => ({
      ...quote,
      company: names.get(quote.dealId) ?? '',
      net: quoteTotals(quote).net,
    }))
  })
  const found = computed(() => {
    const query = foldText(search.value.trim())
    const { from, to } = range.value ?? { from: '', to: '9999' }
    return all.value.filter(
      ({ no, company, createdAt }) =>
        createdAt >= from && createdAt <= to && foldText(`${no} ${company}`).includes(query),
    )
  })
  const byState = (value: QuoteFilter) =>
    value === 'all'
      ? found.value
      : found.value.filter((quote) => quoteState(quote, today.value) === value)
  const counts = computed(() => FILTERS.map((value) => ({ value, count: byState(value).length })))
  const list = useListRows(
    computed(() => byState(state.value)),
    {
      no: (a, b) => a.no.localeCompare(b.no, 'tr', { numeric: true }),
      company: (a, b) => a.company.localeCompare(b.company, 'tr'),
      createdAt: (a, b) => a.createdAt.localeCompare(b.createdAt),
      validUntil: (a, b) => a.validUntil.localeCompare(b.validUntil),
      net: (a, b) => a.net - b.net,
    },
    pageIndex,
  )

  const kpis = computed(() => {
    const day = (offset: number) => dayjs(today.value).add(offset, 'day').format('YYYY-MM-DD')
    const waiting = all.value.filter((quote) => quoteState(quote, today.value) === 'sent')
    const decided = all.value.filter(({ decidedAt }) => decidedAt && decidedAt > day(-RATE_DAYS))
    const accepted = decided.filter(({ status }) => status === 'accepted')
    const responseDays = decided.reduce(
      (sum, { sentAt, decidedAt }) => sum + dayjs(decidedAt).diff(sentAt, 'day'),
      0,
    )
    return {
      waiting: waiting.reduce((sum, { net }) => sum + net, 0),
      expiring: waiting.filter(({ validUntil }) => validUntil <= day(EXPIRING_DAYS)).length,
      acceptance: decided.length ? (accepted.length / decided.length) * 100 : 0,
      response: decided.length ? Math.round(responseDays / decided.length) : 0,
    }
  })

  return { state, range, search, pageIndex, counts, kpis, ...list }
}
