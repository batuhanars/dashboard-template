import type { FailReason, Shipment } from './shipments'

/** Bir gönderinin tek dağıtım denemesi */
export interface Delivery {
  shipment: Shipment
  courierId: string
  outAt: string
  /** Henüz sonuçlanmadıysa boş */
  result: 'delivered' | 'undelivered' | null
  resultAt: string | null
  reason?: FailReason
}

/** Hareketlerden dağıtım denemelerini çıkarır; devredilen deneme yalnızca son kuryeye yazılır. */
export function deliveriesOf(shipment: Shipment): Delivery[] {
  return shipment.events.reduce<Delivery[]>((list, { status, at, courierId, reason }) => {
    const last = list.at(-1)
    const isPending = last?.result === null
    if (status === 'outForDelivery' && courierId) {
      const attempt = { shipment, courierId, outAt: at, result: null, resultAt: null }
      return [...(isPending ? list.slice(0, -1) : list), attempt]
    }
    if (last && isPending && (status === 'delivered' || status === 'undelivered')) {
      return [...list.slice(0, -1), { ...last, result: status, resultAt: at, reason }]
    }
    return list
  }, [])
}

/** Sonuçlanan denemelerin teslim yüzdesi; hiç sonuç yoksa `null` */
export function successRate(deliveries: readonly Delivery[]): number | null {
  const done = deliveries.filter(({ result }) => result)
  const delivered = done.filter(({ result }) => result === 'delivered').length
  return done.length ? (delivered / done.length) * 100 : null
}
