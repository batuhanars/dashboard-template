import { toDateKey } from '@/lib/calendar'
import { moveCard } from '@/lib/kanban'
import { createCompanies, salesReps } from './data/companies'
import { createDeals } from './data/deals'
import {
  stageChanges,
  type Company,
  type Deal,
  type DealDraft,
  type DealStage,
  type LossReason,
} from './deals'

/** Panelin ortak verisi: bütün sayfalar aynı kayıtları görür. Sayfa yenilenince başa döner. */
export const useCrmStore = defineStore('panel-crm', () => {
  const companies = shallowRef<Company[]>(createCompanies())
  /** Dizideki sıra panodaki sıradır. */
  const deals = shallowRef<Deal[]>(createDeals(companies.value))
  const now = useNow({ interval: 60_000 })
  const today = computed(() => toDateKey(now.value))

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

  return { companies, deals, reps: salesReps, today, find, add, edit, update, move, lose }
})
