import dayjs from 'dayjs'

export type MessageAuthor = 'me' | 'them'

export interface ChatMessage {
  id: string
  author: MessageAuthor
  text: string
  /** Örnek mesajların çevrilebilir metni; verilirse `text` yerine gösterilir. */
  textKey?: string
  sentAt: string
  /** Karşı taraf gördü mü; yalnız kendi mesajlarımızda anlamlı. */
  seen?: boolean
}

export interface Conversation {
  id: string
  name: string
  online: boolean
  unread: number
  messages: ChatMessage[]
}

export interface MessageGroup {
  id: string
  author: MessageAuthor
  messages: ChatMessage[]
}

export interface MessageDay {
  /** YYYY-MM-DD, yerel gün. */
  day: string
  groups: MessageGroup[]
}

/** Aynı kişinin bu süre içindeki mesajları tek blok görünür. */
const GROUP_GAP_MINUTES = 5

function continuesGroup(group: MessageGroup | undefined, message: ChatMessage): boolean {
  const last = group?.messages.at(-1)
  if (!group || !last || group.author !== message.author) return false
  return dayjs(message.sentAt).diff(last.sentAt, 'minute') < GROUP_GAP_MINUTES
}

function appendToGroups(groups: MessageGroup[], message: ChatMessage): MessageGroup[] {
  const last = groups.at(-1)
  if (!last || !continuesGroup(last, message))
    return [...groups, { id: message.id, author: message.author, messages: [message] }]
  return [...groups.slice(0, -1), { ...last, messages: [...last.messages, message] }]
}

/** Mesajları önce güne, sonra art arda gelen gönderene göre böler. */
export function groupMessages(messages: readonly ChatMessage[]): MessageDay[] {
  return messages.reduce<MessageDay[]>((days, message) => {
    const day = dayjs(message.sentAt).format('YYYY-MM-DD')
    const last = days.at(-1)
    if (last?.day !== day) return [...days, { day, groups: appendToGroups([], message) }]
    return [...days.slice(0, -1), { day, groups: appendToGroups(last.groups, message) }]
  }, [])
}
