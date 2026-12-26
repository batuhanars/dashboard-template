import { toDateKey } from '@/lib/calendar'
import { moveCard } from '@/lib/kanban'
import { createCompanies, salesReps } from './data/companies'
import { createDeals } from './data/deals'
import { createQuotes } from './data/quotes'
import { summarizeCustomers, type CompanyDraft } from './customers'
import {
  stageChanges,
  type Company,
  type Deal,
  type DealDraft,
  type DealStage,
  type LossReason,
} from './deals'
import { quoteTotals, type Quote, type QuoteDraft } from './quotes'

/** Teklif gönderilince bu aşamalardaki fırsat "teklif verildi"ye geçer. */
const BEFORE_PROPOSAL: DealStage[] = ['lead', 'contact']

/** Panelin ortak verisi: bütün sayfalar aynı kayıtları görür. Sayfa yenilenince başa döner. */
export const useCrmStore = defineStore('panel-crm', () => {
  const companies = shallowRef<Company[]>(createCompanies())
  /** Dizideki sıra panodaki sıradır. */
  const deals = shallowRef<Deal[]>(createDeals(companies.value))
  /** Yeniden eskiye */
  const quotes = shallowRef<Quote[]>(createQuotes(deals.value))
  const now = useNow({ interval: 60_000 })
  const today = computed(() => toDateKey(now.value))

  const customers = computed(() => summarizeCustomers(companies.value, deals.value, today.value))

  const find = (id: string) => deals.value.find((deal) => deal.id === id)

  function companyOf(id: string): Company {
    const company = companies.value.find((item) => item.id === id)
    if (!company) throw new Error('Fırsatın şirketi bulunamadı')
    return company
  }

  function add({ companyId, ...draft }: DealDraft): void {
    const base: Deal = {
      ...draft,
      id: crypto.randomUUID(),
      company: companyOf(companyId),
      stage: 'lead',
      createdAt: today.value,
      stageSince: today.value,
      closedAt: null,
    }
    const deal = { ...base, ...stageChanges(base, draft.stage, today.value, draft.lossReason) }
    // Yeni fırsat sütununun başında görünür
    deals.value = [deal, ...deals.value]
  }

  function update(id: string, changes: Partial<Deal>): void {
    deals.value = deals.value.map((deal) => (deal.id === id ? { ...deal, ...changes } : deal))
  }

  function edit(id: string, { companyId, stage, lossReason, ...draft }: DealDraft): void {
    const deal = find(id)
    if (!deal) return
    update(id, {
      ...draft,
      company: companyOf(companyId),
      ...stageChanges({ ...deal, ...draft }, stage, today.value, lossReason),
    })
  }

  function move(id: string, stage: DealStage, beforeId: string | null): void {
    const deal = find(id)
    if (deal)
      deals.value = moveCard(deals.value, id, stageChanges(deal, stage, today.value), beforeId)
  }

  function lose(id: string, reason: LossReason): void {
    const deal = find(id)
    if (deal) update(id, stageChanges(deal, 'lost', today.value, reason))
  }

  function addCompany(draft: CompanyDraft): string {
    const id = crypto.randomUUID()
    companies.value = [{ ...draft, id }, ...companies.value]
    return id
  }

  function updateCompany(id: string, draft: CompanyDraft): void {
    const company = { ...draft, id }
    companies.value = companies.value.map((item) => (item.id === id ? company : item))
    deals.value = deals.value.map((deal) => (deal.company.id === id ? { ...deal, company } : deal))
  }

  const findQuote = (no: string) => quotes.value.find((quote) => quote.no === no)

  function addQuote(draft: QuoteDraft): string {
    const last = Math.max(0, ...quotes.value.map(({ no }) => Number(no.replace(/\D/g, ''))))
    const no = `T-${last + 1}`
    const quote: Quote = {
      ...draft,
      no,
      status: 'draft',
      createdAt: today.value,
      sentAt: null,
      decidedAt: null,
    }
    quotes.value = [quote, ...quotes.value]
    return no
  }

  function updateQuote(no: string, changes: Partial<Quote>): void {
    quotes.value = quotes.value.map((quote) => (quote.no === no ? { ...quote, ...changes } : quote))
  }

  function removeQuote(no: string): void {
    quotes.value = quotes.value.filter((quote) => quote.no !== no)
  }

  /** Teklif gidince ya da yanıtlanınca bağlı fırsat da ilerler. */
  function sendQuote(no: string): void {
    const quote = findQuote(no)
    if (!quote) return
    updateQuote(no, { status: 'sent', sentAt: today.value })
    const deal = find(quote.dealId)
    if (deal && BEFORE_PROPOSAL.includes(deal.stage))
      update(deal.id, stageChanges(deal, 'proposal', today.value))
  }

  function acceptQuote(no: string): void {
    const quote = findQuote(no)
    if (!quote) return
    updateQuote(no, { status: 'accepted', decidedAt: today.value })
    const deal = find(quote.dealId)
    if (deal)
      update(deal.id, {
        value: quoteTotals(quote).net,
        ...stageChanges(deal, 'won', today.value),
      })
  }

  function rejectQuote(no: string): void {
    updateQuote(no, { status: 'rejected', decidedAt: today.value })
  }

  /** Geri alma: silinen teklif eski yerine döner. */
  function restoreQuote(previous: readonly Quote[], deal?: Deal): void {
    quotes.value = [...previous]
    if (deal) update(deal.id, deal)
  }

  return {
    companies,
    customers,
    deals,
    quotes,
    reps: salesReps,
    today,
    find,
    add,
    edit,
    update,
    move,
    lose,
    addCompany,
    updateCompany,
    findQuote,
    addQuote,
    updateQuote,
    removeQuote,
    sendQuote,
    acceptQuote,
    rejectQuote,
    restoreQuote,
  }
})
