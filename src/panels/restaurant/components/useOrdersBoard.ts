import { foldText } from '@/lib/search'
import {
  BOARD_STATUSES,
  CHANNELS,
  minutesBetween,
  statusDotClass,
  type BoardStatus,
  type Channel,
} from '../orders'
import { useRestaurantStore } from '../store'
import { useOrderActions } from './useOrderActions'
import { useOrderLabel } from './useOrderLabel'

/** Teslim edilenler panoda bu kadar dakika kalır. */
export const SERVED_MINUTES = 60

/** Mutfak panosu: süzgeçler adreste durur. */
export function useOrdersBoard() {
  const { t } = useI18n()
  const store = useRestaurantStore()
  const { filter, search } = useListQuery()
  const labelOf = useOrderLabel()
  const actions = useOrderActions()

  const channelFilter = filter('channel')
  const channel = computed<Channel | null>({
    get: () => CHANNELS.find((value) => value === channelFilter.value) ?? null,
    set: (value) => (channelFilter.value = value ?? ''),
  })
  const draggingId = ref<string | null>(null)
  /** Ekran okuyucuya taşıma sonucunu bildirir. */
  const announcement = ref('')

  const visible = computed(() => {
    const query = foldText(search.value.trim())
    return store.orders.filter(
      (order) =>
        (!channel.value || order.channel === channel.value) &&
        (!order.servedAt || minutesBetween(order.servedAt, store.now) < SERVED_MINUTES) &&
        foldText(
          `#${order.no} ${labelOf(order)} ${order.lines.map(({ name }) => name).join(' ')}`,
        ).includes(query),
    )
  })
  const columns = computed(() =>
    BOARD_STATUSES.map((status) => ({
      id: status,
      label: t(`restaurant.status.${status}`),
      dotClass: statusDotClass[status],
      cards: visible.value.filter((order) => order.status === status),
    })),
  )

  function move(id: string, status: BoardStatus, beforeId: string | null) {
    const order = store.find(id)
    if (!order) return
    actions.move(order, status, beforeId)
    announcement.value = t('kanban.moved', {
      title: labelOf(order),
      column: t(`restaurant.status.${status}`),
    })
  }

  return { search, channel, draggingId, announcement, columns, move, cancel: actions.cancel }
}
