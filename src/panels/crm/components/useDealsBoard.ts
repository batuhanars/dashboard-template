import dayjs from 'dayjs'
import { formatCompact } from '@/lib/format'
import { foldText } from '@/lib/search'
import { BOARD_STAGES, stageDotClass, type BoardStage, type Deal } from '../deals'
import { totalValue } from '../stats'
import { useCrmStore } from '../store'
import { useDealActions } from './useDealActions'

/** Kazanılanlar sütununda gösterilen gün sayısı; eskiler panoyu doldurmaz. */
export const WON_DAYS = 30

/** Fırsat panosu: süzgeçler adreste durur, sütun başlıkları süzülenlerin toplamını gösterir. */
export function useDealsBoard() {
  const { t, locale } = useI18n()
  const store = useCrmStore()
  const { filter, search } = useListQuery()
  const { move: moveDeal, lose } = useDealActions()

  const ownerFilter = filter('owner')
  const ownerId = computed<string | null>({
    get: () => store.reps.find(({ id }) => id === ownerFilter.value)?.id ?? null,
    set: (value) => (ownerFilter.value = value ?? ''),
  })
  const draggingId = ref<string | null>(null)
  /** Ekran okuyucuya taşıma sonucunu bildirir. */
  const announcement = ref('')

  const visible = computed(() => {
    const query = foldText(search.value.trim())
    const wonSince = dayjs(store.today).subtract(WON_DAYS, 'day').format('YYYY-MM-DD')
    return store.deals.filter(
      (deal) =>
        deal.stage !== 'lost' &&
        (!deal.closedAt || deal.closedAt > wonSince) &&
        (!ownerId.value || deal.ownerId === ownerId.value) &&
        foldText(`${deal.company.name} ${t(`crm.product.${deal.product}`)}`).includes(query),
    )
  })
  const columns = computed(() =>
    BOARD_STAGES.map((stage) => {
      const cards = visible.value.filter((deal) => deal.stage === stage)
      return {
        id: stage,
        label: t(`crm.stage.${stage}`),
        dotClass: stageDotClass[stage],
        cards,
        hint: cards.length ? `₺${formatCompact(totalValue(cards), locale.value)}` : undefined,
      }
    }),
  )

  function move(id: string, stage: BoardStage, beforeId: string | null) {
    const deal: Deal | undefined = store.find(id)
    if (!deal) return
    moveDeal(id, stage, beforeId)
    announcement.value = t('kanban.moved', {
      title: deal.company.name,
      column: t(`crm.stage.${stage}`),
    })
  }

  return { search, ownerId, draggingId, announcement, columns, move, lose }
}
