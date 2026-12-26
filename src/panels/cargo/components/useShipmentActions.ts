import { toast } from 'vue-sonner'
import { trackingText, type Shipment, type ShipmentEvent } from '../shipments'
import { useCargoStore } from '../store'

/** Gönderiye yeni hareket işler; bildirimden geri alınabilir. */
export function useShipmentActions() {
  const { t } = useI18n()
  const store = useCargoStore()

  function record(shipment: Shipment, event: Omit<ShipmentEvent, 'at'>) {
    store.addEvent(shipment.no, event)
    toast.success(t(`cargo.toast.${event.status}`, { no: trackingText(shipment.no) }), {
      action: { label: t('common.undo'), onClick: () => store.restore(shipment) },
    })
  }

  return { record }
}
