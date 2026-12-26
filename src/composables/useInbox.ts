import type { Ref } from 'vue'
import { toast } from 'vue-sonner'
import { foldText } from '@/lib/search'
import { TICKET_FILTERS } from '@/lib/tickets'
import type { SampleText, Ticket, TicketFilter, TicketMessage, TicketStatus } from '@/lib/tickets'

/** Talep ve ileti metinleri; örnek kayıtlarda etkin dile çevrilir. */
export function useTicketTexts() {
  const { t } = useI18n()
  const text = (written: string, sample?: SampleText) =>
    sample ? t(sample.key, sample.params ?? {}) : written

  return {
    subjectOf: ({ subject, subjectSample }: Ticket) => text(subject, subjectSample),
    bodyOf: ({ body, sample }: TicketMessage) => text(body, sample),
  }
}

interface InboxOptions<T extends Ticket> {
  /** Yarım kalan yanıtların tarayıcıdaki anahtarı; her gelen kutusunda farklı olmalı. */
  draftsKey: string
  /** Listede müşteri adının yanında görünen, aramaya da giren kısa bilgi. */
  detailOf: (ticket: T) => string
}

/** Gelen kutusunun durumu. Açık talep adreste durur: tarayıcının geri tuşu listeye döner. */
export function useInbox<T extends Ticket>(
  tickets: Ref<T[]>,
  { draftsKey, detailOf }: InboxOptions<T>,
) {
  const { t } = useI18n()
  const route = useRoute()
  const { subjectOf, bodyOf } = useTicketTexts()

  const filter = ref<TicketFilter>('waiting')
  const search = ref('')
  // Yarım kalan yanıt sayfa yenilense de sekmede kalır
  const drafts = useSessionStorage<Record<string, string>>(draftsKey, {})

  const lastSentAt = ({ messages }: T) => messages.at(-1)?.sentAt ?? ''

  const active = computed(() => tickets.value.find(({ id }) => id === route.query.ticket) ?? null)

  const matches = (ticket: T, query: string) =>
    [
      `#${ticket.no}`,
      subjectOf(ticket),
      ticket.customer.name,
      detailOf(ticket),
      ...ticket.messages.map(bodyOf),
    ].some((text) => foldText(text).includes(query))

  const found = computed(() => {
    const query = foldText(search.value.trim())
    return tickets.value.filter((ticket) => matches(ticket, query))
  })

  const byFilter = (value: TicketFilter) =>
    found.value.filter(({ status }) => value === 'all' || status === value)

  const tabs = computed(() =>
    TICKET_FILTERS.map((value) => ({
      value,
      label: value === 'all' ? t('common.all') : t(`inbox.status.${value}`),
      count: byFilter(value).length,
    })),
  )

  const visible = computed(() =>
    byFilter(filter.value).sort((a, b) => lastSentAt(b).localeCompare(lastSentAt(a))),
  )

  const draft = computed({
    get: () => drafts.value[active.value?.id ?? ''] ?? '',
    set: (text) => {
      if (active.value) drafts.value = { ...drafts.value, [active.value.id]: text }
    },
  })

  function update(id: string, change: (ticket: T) => Partial<Ticket>) {
    tickets.value = tickets.value.map((ticket) =>
      ticket.id === id ? { ...ticket, ...change(ticket) } : ticket,
    )
  }

  watch(
    () => active.value?.id,
    (id) => {
      if (id) update(id, () => ({ unread: false }))
    },
    { immediate: true },
  )

  function setStatus(id: string, status: TicketStatus) {
    update(id, () => ({ status }))
    toast.success(t(status === 'closed' ? 'inbox.closed' : 'inbox.reopened'))
  }

  function reply(options: { close: boolean }) {
    const body = draft.value.trim()
    if (!active.value || !body) return
    const message: TicketMessage = {
      id: crypto.randomUUID(),
      author: 'team',
      body,
      sentAt: new Date().toISOString(),
    }
    update(active.value.id, ({ messages }) => ({
      messages: [...messages, message],
      status: options.close ? 'closed' : 'answered',
    }))
    draft.value = ''
    toast.success(t(options.close ? 'inbox.sentAndClosed' : 'inbox.sent'))
  }

  return {
    active,
    bodyOf,
    draft,
    drafts,
    filter,
    reply,
    search,
    setStatus,
    subjectOf,
    tabs,
    visible,
  }
}
