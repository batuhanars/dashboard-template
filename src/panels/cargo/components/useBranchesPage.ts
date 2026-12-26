import dayjs from 'dayjs'
import { sumBy } from '@/lib/period'
import { foldText } from '@/lib/search'
import { provinceName } from '@/lib/turkey-provinces'
import { acceptedAt, deliveredAt, statusOf, type Shipment } from '../shipments'
import { useCargoStore } from '../store'

const MONTH = 30
const LIST_COUNT = 8
export const DIRECTIONS = ['outgoing', 'incoming'] as const
export type Direction = (typeof DIRECTIONS)[number]

/** Kabul edilen gönderi çıkış şubesinde, dağıtım bekleyen ise varış şubesinde durur. */
function waitingAt(shipment: Shipment): string | null {
  const status = statusOf(shipment)
  if (status === 'accepted') return shipment.fromId
  return status === 'atBranch' || status === 'undelivered' ? shipment.toId : null
}

export function useBranchesPage() {
  const store = useCargoStore()
  const { param, patch, search, pageIndex } = useListQuery()

  const direction = computed<Direction>({
    get: () => DIRECTIONS.find((value) => value === param('direction')) ?? 'outgoing',
    set: (value) => patch({ direction: value === 'outgoing' ? undefined : value }),
  })
  const province = computed<number | null>({
    get: () => Number.parseInt(param('province')) || null,
    set: (value) => patch({ province: value ? String(value) : undefined, page: undefined }),
  })

  const branches = computed(() => {
    const since = dayjs(store.now).startOf('day').subtract(MONTH, 'day').toISOString()
    const recent = store.shipments.filter((shipment) => acceptedAt(shipment) >= since)
    const waiting = store.shipments.map(waitingAt)
    return store.branches.map((branch) => {
      const incoming = recent.filter(({ toId }) => toId === branch.id)
      const onTime = incoming.flatMap((shipment) => {
        const at = deliveredAt(shipment)
        return at ? [at <= shipment.promisedAt] : []
      })
      return {
        ...branch,
        outgoing: recent.filter(({ fromId }) => fromId === branch.id).length,
        incoming: incoming.length,
        waiting: waiting.filter((id) => id === branch.id).length,
        onTime: onTime.length ? (onTime.filter(Boolean).length / onTime.length) * 100 : null,
        couriers: store.couriers.filter(({ branchId }) => branchId === branch.id).length,
      }
    })
  })
  /** Şehirler, seçili yöndeki gönderi sayısına göre */
  const provinces = computed(() =>
    sumBy(branches.value.map((branch) => [branch.plate, branch[direction.value]] as const)).map(
      ({ id, value }) => ({ id, value, name: provinceName(id) }),
    ),
  )

  const found = computed(() => {
    const query = foldText(search.value.trim())
    return branches.value.filter(
      ({ name, plate }) =>
        foldText(name).includes(query) && (!province.value || plate === province.value),
    )
  })
  const list = useListRows(
    found,
    {
      name: (a, b) => a.name.localeCompare(b.name, 'tr'),
      outgoing: (a, b) => a.outgoing - b.outgoing,
      incoming: (a, b) => a.incoming - b.incoming,
      waiting: (a, b) => a.waiting - b.waiting,
      onTime: (a, b) => (a.onTime ?? 0) - (b.onTime ?? 0),
    },
    pageIndex,
  )

  return {
    direction,
    province,
    provinces,
    topProvinces: computed(() => provinces.value.slice(0, LIST_COUNT)),
    provinceValues: computed(() =>
      Object.fromEntries(provinces.value.map(({ id, value }) => [id, value])),
    ),
    search,
    pageIndex,
    ...list,
  }
}

export type BranchRow = ReturnType<typeof useBranchesPage>['rows']['value'][number]
