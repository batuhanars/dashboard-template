import { toast } from 'vue-sonner'
import { createTickets } from '@/lib/mocks/data/tickets'
import { foldText } from '@/lib/search'
import { TICKET_FILTERS } from '@/lib/tickets'
import type { Ticket, TicketFilter, TicketMessage, TicketStatus } from '@/lib/tickets'

/** Destek talepleri sayfasının durumu. Açık talep adreste durur: tarayıcının geri tuşu listeye döner. */
export function useTicketsPage() {
  const { t } = useI18n()
  const route = useRoute()

  const tickets = ref<Ticket[]>(createTickets())
  const filter = ref<TicketFilter>('waiting')
  const search = ref('')
  // Yarım kalan yanıt sayfa yenilense de sekmede kalır
  const drafts = useSessionStorage<Record<string, string>>('ui-kit-ticket-drafts', {})

  const subjectOf = (ticket: Ticket) => t(ticket.subjectKey)
  const bodyOf = (message: TicketMessage) => (message.bodyKey ? t(message.bodyKey) : message.body)
  const lastSentAt = ({ messages }: Ticket) => messages.at(-1)?.sentAt ?? ''

  const active = computed(() => tickets.value.find(({ id }) => id === route.query.ticket) ?? null)

  const matches = (ticket: Ticket, query: string) => {
    const { no, customer, messages } = ticket
    const texts = [`#${no}`, subjectOf(ticket), customer.name, customer.company]
    return [...texts, ...messages.map(bodyOf)].some((text) => foldText(text).includes(query))
  }

  const found = computed(() => {
    const query = foldText(search.value.trim())
    return tickets.value.filter((ticket) => matches(ticket, query))
  })

  const byFilter = (value: TicketFilter) =>
    found.value.filter(({ status }) => value === 'all' || status === value)

  const tabs = computed(() =>
    TICKET_FILTERS.map((value) => ({
      value,
      label: value === 'all' ? t('common.all') : t(`uiKit.tickets.status.${value}`),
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

  function update(id: string, change: (ticket: Ticket) => Partial<Ticket>) {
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
    toast.success(t(status === 'closed' ? 'uiKit.tickets.closed' : 'uiKit.tickets.reopened'))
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
    toast.success(t(options.close ? 'uiKit.tickets.sentAndClosed' : 'uiKit.tickets.sent'))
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
