import { foldText } from '@/lib/search'
import { createConversations } from '@/lib/mocks/data/messages'
import type { ChatMessage, Conversation } from '@/lib/messages'

const TYPING_DELAY = 900
const REPLY_DELAY = 2600
const REPLY_KEYS = ['reply1', 'reply2', 'reply3']

export type ConversationFilter = 'all' | 'unread'

/** Mesajlaşma sayfasının durumu. Karşı tarafın yanıtı örnek olarak taklit edilir. */
export function useMessagesPage() {
  const { t } = useI18n()

  const conversations = ref<Conversation[]>(createConversations())
  const activeId = ref<string | null>(null)
  const search = ref('')
  const filter = ref<ConversationFilter>('all')
  const drafts = ref<Record<string, string>>({})
  const typing = ref<ReadonlySet<string>>(new Set())
  const timers = new Set<ReturnType<typeof setTimeout>>()
  const pendingReplies = new Set<string>()
  let replyCount = 0

  const active = computed(() => conversations.value.find(({ id }) => id === activeId.value) ?? null)
  const unreadCount = computed(() => conversations.value.filter(({ unread }) => unread > 0).length)

  const textOf = (message: ChatMessage) => (message.textKey ? t(message.textKey) : message.text)
  const lastSentAt = ({ messages }: Conversation) => messages.at(-1)?.sentAt ?? ''

  const visible = computed(() => {
    const query = foldText(search.value.trim())
    return conversations.value
      .filter(({ id, unread }) => filter.value === 'all' || unread > 0 || id === activeId.value)
      .filter(({ name, messages }) =>
        [name, ...messages.map(textOf)].some((text) => foldText(text).includes(query)),
      )
      .sort((a, b) => lastSentAt(b).localeCompare(lastSentAt(a)))
  })

  const draft = computed({
    get: () => drafts.value[activeId.value ?? ''] ?? '',
    set: (text) => {
      if (activeId.value) drafts.value = { ...drafts.value, [activeId.value]: text }
    },
  })

  function update(id: string, change: (conversation: Conversation) => Partial<Conversation>) {
    conversations.value = conversations.value.map((conversation) =>
      conversation.id === id ? { ...conversation, ...change(conversation) } : conversation,
    )
  }

  function open(id: string | null) {
    activeId.value = id
    if (id) update(id, () => ({ unread: 0 }))
  }

  function setTyping(id: string, isTyping: boolean) {
    const others = [...typing.value].filter((other) => other !== id)
    typing.value = new Set(isTyping ? [...others, id] : others)
  }

  function later(run: () => void, delay: number) {
    const timer = setTimeout(() => {
      timers.delete(timer)
      run()
    }, delay)
    timers.add(timer)
  }

  function newMessage(values: Pick<ChatMessage, 'author' | 'text' | 'textKey'>): ChatMessage {
    return { id: crypto.randomUUID(), sentAt: new Date().toISOString(), ...values }
  }

  function receive(id: string) {
    const textKey = `uiKit.messages.sample.${REPLY_KEYS[replyCount++ % REPLY_KEYS.length]}`
    setTyping(id, false)
    update(id, ({ messages, unread }) => ({
      messages: [...messages, newMessage({ author: 'them', text: '', textKey })],
      unread: id === activeId.value ? 0 : unread + 1,
    }))
  }

  function markSeen(id: string) {
    update(id, ({ messages }) => ({
      messages: messages.map((message) => ({ ...message, seen: true })),
    }))
  }

  function send() {
    const id = activeId.value
    const text = draft.value.trim()
    if (!id || !text) return
    update(id, ({ messages }) => ({
      messages: [...messages, newMessage({ author: 'me', text })],
    }))
    draft.value = ''
    // Yanıt zaten yoldaysa ikincisi sıraya girmez
    if (pendingReplies.has(id)) return
    pendingReplies.add(id)
    later(() => {
      markSeen(id)
      setTyping(id, true)
    }, TYPING_DELAY)
    later(() => {
      pendingReplies.delete(id)
      markSeen(id)
      receive(id)
    }, REPLY_DELAY)
  }

  onScopeDispose(() => timers.forEach(clearTimeout))

  return {
    active,
    activeId,
    draft,
    drafts,
    filter,
    open,
    search,
    send,
    textOf,
    typing,
    unreadCount,
    visible,
  }
}
