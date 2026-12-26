import type { Branch, Courier } from './branches'
import { createBranches, createCouriers } from './data/branches'
import { createShipments } from './data/shipments'
import { deliveriesOf } from './deliveries'
import {
  priceOf,
  promiseOf,
  type Shipment,
  type ShipmentDraft,
  type ShipmentEvent,
} from './shipments'

const CLOCK_INTERVAL = 60_000

/** Panelin ortak verisi: bütün sayfalar aynı kayıtları görür. Sayfa yenilenince başa döner. */
export const useCargoStore = defineStore('panel-cargo', () => {
  const branches = shallowRef<Branch[]>(createBranches())
  const couriers = shallowRef<Courier[]>(createCouriers(branches.value))
  /** Yeniden eskiye */
  const shipments = shallowRef<Shipment[]>(createShipments(branches.value, couriers.value))
  const clock = useNow({ interval: CLOCK_INTERVAL })
  const now = computed(() => clock.value.toISOString())

  const branchById = computed(() => new Map(branches.value.map((branch) => [branch.id, branch])))
  const courierById = computed(
    () => new Map(couriers.value.map((courier) => [courier.id, courier])),
  )
  const branchName = (id: string) => branchById.value.get(id)?.name ?? ''
  const plateOf = (id: string) => branchById.value.get(id)?.plate
  const courierName = (id: string | undefined) => (id && courierById.value.get(id)?.name) || ''

  /** Bütün dağıtım denemeleri */
  const deliveries = computed(() => shipments.value.flatMap(deliveriesOf))
  /** Kuryelerin üzerindeki, dağıtımda olan gönderi sayısı */
  const loads = computed(() => {
    const counts = new Map<string, number>()
    for (const { courierId, result } of deliveries.value) {
      if (!result) counts.set(courierId, (counts.get(courierId) ?? 0) + 1)
    }
    return counts
  })

  const quote = (draft: Pick<ShipmentDraft, 'fromId' | 'toId' | 'service' | 'weight'>) =>
    priceOf(draft, plateOf(draft.fromId) === plateOf(draft.toId))

  function create(draft: ShipmentDraft): Shipment {
    const at = new Date().toISOString()
    const last = Math.max(...shipments.value.map(({ no }) => Number(no)))
    const shipment: Shipment = {
      ...draft,
      no: String(last + 1),
      price: quote(draft),
      promisedAt: promiseOf(at, draft.service),
      events: [{ status: 'accepted', at }],
    }
    shipments.value = [shipment, ...shipments.value]
    return shipment
  }

  /** Aynı hareketi verilen gönderilerin hepsine işler. */
  function addEvent(nos: readonly string[], event: Omit<ShipmentEvent, 'at'>): void {
    const at = new Date().toISOString()
    shipments.value = shipments.value.map((shipment) =>
      nos.includes(shipment.no)
        ? { ...shipment, events: [...shipment.events, { ...event, at }] }
        : shipment,
    )
  }

  /** Geri alma: gönderileri verilen hâllerine döndürür. */
  function restore(previous: readonly Shipment[]): void {
    shipments.value = shipments.value.map(
      (shipment) => previous.find(({ no }) => no === shipment.no) ?? shipment,
    )
  }

  return {
    branches,
    couriers,
    shipments,
    now,
    deliveries,
    loads,
    branchName,
    plateOf,
    courierName,
    quote,
    create,
    addEvent,
    restore,
  }
})
