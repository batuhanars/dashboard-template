import dayjs from 'dayjs'

export const DIGESTS = ['instant', 'daily', 'weekly'] as const
export const TOPICS = ['orders', 'payments', 'messages', 'tasks', 'security'] as const
export type Topic = (typeof TOPICS)[number]

interface NotificationSettings {
  email: boolean
  push: boolean
  marketing: boolean
  digest: (typeof DIGESTS)[number]
  topics: Topic[]
  /** Bildirimsiz günler, `YYYY-MM-DD`; iki uç da dahil */
  pauseFrom: string | null
  pauseTo: string | null
}

const DEFAULTS: NotificationSettings = {
  email: true,
  push: false,
  marketing: false,
  digest: 'instant',
  topics: ['orders', 'messages', 'security'],
  pauseFrom: null,
  pauseTo: null,
}

/** Bildirim tercihleri; bu tarayıcıda saklanır. */
export function useNotificationSettings() {
  const settings = useStorage<NotificationSettings>(
    'dashboard-notifications',
    DEFAULTS,
    undefined,
    { mergeDefaults: true },
  )
  const today = dayjs().format('YYYY-MM-DD')

  function update(changes: Partial<NotificationSettings>) {
    settings.value = { ...settings.value, ...changes }
  }
  function toggleTopic(topic: Topic) {
    const { topics } = settings.value
    update({
      topics: topics.includes(topic) ? topics.filter((item) => item !== topic) : [...topics, topic],
    })
  }

  return {
    settings,
    today,
    update,
    toggleTopic,
    pauseState: computed(() => {
      const { pauseFrom, pauseTo } = settings.value
      if (!pauseFrom || !pauseTo || pauseTo < today) return null
      return pauseFrom <= today ? 'paused' : 'upcoming'
    }),
  }
}
