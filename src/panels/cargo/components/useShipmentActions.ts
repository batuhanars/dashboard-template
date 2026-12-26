import { toast } from 'vue-sonner'
import type { Courier } from '../branches'
import { trackingText, type Shipment, type ShipmentEvent } from '../shipments'
import { useCargoStore } from '../store'

/** Gönderiye yeni hareket işler; bildirimden geri alınabilir. */
export function useShipmentActions() {
  const { t } = useI18n()
  const store = useCargoStore()

  function record(shipment: Shipment, event: Omit<ShipmentEvent, 'at'>) {
    store.addEvent([shipment.no], event)
    toast.success(t(`cargo.toast.${event.status}`, { no: trackingText(shipment.no) }), {
      action: { label: t('common.undo'), onClick: () => store.restore([shipment]) },
    })
  }

  /** Kuryenin üzerindeki gönderileri başka kuryeye verir. */
  function handOver(shipments: readonly Shipment[], to: Courier) {
    store.addEvent(
      shipments.map(({ no }) => no),
      { status: 'outForDelivery', courierId: to.id },
    )
    toast.success(t('cargo.toast.handedOver', { count: shipments.length, name: to.name }), {
      action: { label: t('common.undo'), onClick: () => store.restore(shipments) },
    })
  }

  return { record, handOver }
}
