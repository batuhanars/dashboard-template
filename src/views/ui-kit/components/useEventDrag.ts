import type { CalendarEvent } from '@/lib/calendar'

interface DragState {
  id: string
  /** İmlecin blok üstünden uzaklığı (px): bırakınca blok imlecin altında kalır. */
  offsetY: number
}

const dragging = ref<DragState | null>(null)

export function useEventDrag() {
  function startDrag(nativeEvent: DragEvent, event: CalendarEvent) {
    if (!nativeEvent.dataTransfer) return
    nativeEvent.dataTransfer.effectAllowed = 'move'
    // Firefox veri taşımayan sürüklemeyi başlatmaz
    nativeEvent.dataTransfer.setData('text/plain', event.id)
    const box = (nativeEvent.currentTarget as HTMLElement).getBoundingClientRect()
    dragging.value = { id: event.id, offsetY: nativeEvent.clientY - box.top }
  }

  function endDrag() {
    dragging.value = null
  }

  return { dragging, startDrag, endDrag }
}
