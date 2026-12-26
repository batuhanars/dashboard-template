import { compareEvents } from '@/lib/calendar'
import { periodOf } from '@/lib/period'
import { foldText } from '@/lib/search'
import { isOpen, type Appointment } from '../appointments'
import { appointmentsIn } from '../stats'
import { useBookingStore } from '../store'

/** Yaklaşan: sonuçlanmamış bütün randevular; işaretlenmeyi bekleyen geçmişler en üsttedir. */
const FILTERS = ['upcoming', 'pending', 'done', 'noShow', 'cancelled', 'all'] as const
export type AppointmentFilter = (typeof FILTERS)[number]

const matches = (item: Appointment, filter: AppointmentFilter) =>
  filter === 'all' || (filter === 'upcoming' ? isOpen(item) : item.status === filter)

export function useAppointmentsPage() {
  const { appointments } = storeToRefs(useBookingStore())
  const { param, patch, search, range, pageIndex } = useListQuery()

  const status = computed<AppointmentFilter>({
    get: () => FILTERS.find((filter) => filter === param('status')) ?? 'upcoming',
    set: (value) => patch({ status: value === 'upcoming' ? undefined : value, page: undefined }),
  })
  const specialistId = computed<string | null>({
    get: () => param('specialist') || null,
    set: (value) => patch({ specialist: value ?? undefined, page: undefined }),
  })

  const found = computed(() => {
    const query = foldText(search.value.trim())
    const inRange = range.value
      ? appointmentsIn(appointments.value, periodOf(range.value))
      : appointments.value
    return inRange.filter(
      (item) =>
        (!specialistId.value || item.specialistId === specialistId.value) &&
        foldText(`${item.client.name} ${item.client.phone}`).includes(query),
    )
  })
  const counts = computed(() =>
    FILTERS.map((value) => ({
      value,
      count: found.value.filter((item) => matches(item, value)).length,
    })),
  )
  // Bekleyenlerde en yakın, sonuçlananlarda en yeni randevu başta
  const listed = computed(() => {
    const direction = status.value === 'upcoming' || status.value === 'pending' ? 1 : -1
    return found.value
      .filter((item) => matches(item, status.value))
      .sort((a, b) => direction * compareEvents(a, b))
  })
  const list = useListRows(
    listed,
    {
      date: compareEvents,
      client: (a, b) => a.client.name.localeCompare(b.client.name, 'tr'),
      price: (a, b) => a.price - b.price,
    },
    pageIndex,
  )

  return { status, specialistId, range, search, pageIndex, counts, ...list }
}
