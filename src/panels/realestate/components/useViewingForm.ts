import dayjs from 'dayjs'
import { toDateKey } from '@/lib/calendar'
import { matchesOf } from '../requests'
import { useRealEstateStore } from '../store'
import { findClash, type ViewingDraft } from '../viewings'
import { useListingText } from './useListingText'

const FIRST_HOUR = 9
const LAST_HOUR = 19
const DEFAULT_TIME = '11:00'

/** 09:00'dan 19:00'a yarım saatlik başlangıçlar */
export const TIMES = Array.from({ length: (LAST_HOUR - FIRST_HOUR) * 2 + 1 }, (_, i) =>
  dayjs()
    .startOf('day')
    .add(FIRST_HOUR * 60 + i * 30, 'minute')
    .format('HH:mm'),
)

export function useViewingForm(
  initial: Partial<ViewingDraft>,
  editingId: string | undefined,
  onSave: (draft: ViewingDraft) => void,
) {
  const { t } = useI18n()
  const store = useRealEstateStore()
  const { priceText } = useListingText()

  const requestId = ref<string | null>(initial.requestId ?? null)
  const listingId = ref<string | null>(initial.listingId ?? null)
  const agentId = ref(initial.agentId ?? store.agents[0]?.id ?? '')
  const start = initial.at ? dayjs(initial.at) : dayjs().add(1, 'day')
  const date = ref<string | null>(toDateKey(start.toDate()))
  const time = ref(initial.at ? start.format('HH:mm') : DEFAULT_TIME)
  const submitted = ref(false)

  // İlanı kim takip ediyorsa gösterimi de o yapar
  watch(listingId, (id) => {
    const listing = id && store.findListing(id)
    if (listing) agentId.value = listing.agentId
  })

  const requestItems = computed(() =>
    store.requests
      .filter(({ isOpen, id }) => isOpen || id === initial.requestId)
      .map(({ id, name, maxPrice, purpose }) => ({
        value: id,
        label: name,
        hint: priceText(maxPrice, purpose),
      })),
  )
  /** Müşteri seçiliyse talebine uyan ilanlar önde gelir. */
  const listingItems = computed(() => {
    const request = requestId.value ? store.findRequest(requestId.value) : undefined
    const active = store.listings.filter(
      ({ status, id }) => status === 'active' || id === initial.listingId,
    )
    const matched = request ? matchesOf(request, active).map(({ listing }) => listing) : []
    return [...matched, ...active.filter((listing) => !matched.includes(listing))].map(
      ({ id, title, price, purpose }) => ({
        value: id,
        label: title,
        hint: priceText(price, purpose),
      }),
    )
  })

  const at = computed(() => (date.value ? dayjs(`${date.value}T${time.value}`).toISOString() : ''))
  const timeError = computed(() => {
    if (!at.value) return submitted.value ? t('validation.required') : ''
    if (at.value < store.now) return submitted.value ? t('realestate.viewing.inPast') : ''
    const clash = findClash(store.viewings, { agentId: agentId.value, at: at.value }, editingId)
    return clash
      ? t('realestate.viewing.clash', {
          agent: store.agentName(agentId.value),
          time: dayjs(clash.at).format('HH:mm'),
        })
      : ''
  })
  const errors = computed(() => {
    const required = (value: string | null) =>
      submitted.value && !value ? t('validation.required') : ''
    return {
      request: required(requestId.value),
      listing: required(listingId.value),
      time: timeError.value,
    }
  })

  function submit() {
    submitted.value = true
    if (Object.values(errors.value).some(Boolean) || !requestId.value || !listingId.value) return
    onSave({
      requestId: requestId.value,
      listingId: listingId.value,
      agentId: agentId.value,
      at: at.value,
    })
  }

  return {
    requestId,
    listingId,
    agentId,
    date,
    time,
    minDate: toDateKey(new Date()),
    requestItems,
    listingItems,
    errors,
    submit,
  }
}
