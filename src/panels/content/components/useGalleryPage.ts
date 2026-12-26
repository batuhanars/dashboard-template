import { foldText } from '@/lib/search'
import type { Media } from '../media'
import { useContentStore } from '../store'

const TABS = ['all', 'unused', 'noAlt'] as const
type Tab = (typeof TABS)[number]
export type MediaRow = Media & { uses: ReturnType<ReturnType<typeof useContentStore>['usesOf']> }

const filters: Record<Tab, (item: MediaRow) => boolean> = {
  all: () => true,
  unused: ({ uses }) => !uses.length,
  noAlt: ({ alt }) => !alt.trim(),
}

export function useGalleryPage() {
  const store = useContentStore()
  const { param, filter, patch, search } = useListQuery()

  const tab = computed<Tab>({
    get: () => TABS.find((value) => value === param('show')) ?? 'all',
    set: (value) => patch({ show: value === 'all' ? undefined : value }),
  })
  const rows = computed<MediaRow[]>(() =>
    store.media.map((item) => ({ ...item, uses: store.usesOf(item) })),
  )
  const found = computed(() => {
    const query = foldText(search.value.trim())
    return rows.value.filter(({ name, alt }) => foldText(`${name} ${alt}`).includes(query))
  })

  const openId = filter('item')
  return {
    tab,
    search,
    items: computed(() => found.value.filter(filters[tab.value])),
    counts: computed(() =>
      TABS.map((value) => ({ value, count: found.value.filter(filters[value]).length })),
    ),
    totalBytes: computed(() => store.media.reduce((sum, { bytes }) => sum + bytes, 0)),
    selected: computed(() => rows.value.find(({ id }) => id === openId.value)),
    select: (id?: string) => (openId.value = id ?? ''),
  }
}
