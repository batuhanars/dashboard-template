import type { PublishStatus } from '@/components/editor/publish-status'
import { foldText } from '@/lib/search'
import { CATEGORIES, type Category } from '../posts'
import { useContentStore } from '../store'

const TABS = ['all', 'published', 'scheduled', 'review', 'draft'] as const
type Tab = 'all' | PublishStatus

export function usePostsPage() {
  const store = useContentStore()
  const { param, patch, filter, search, pageIndex } = useListQuery()

  const tab = computed<Tab>({
    get: () => TABS.find((value) => value === param('status')) ?? 'all',
    set: (value) => patch({ status: value === 'all' ? undefined : value, page: undefined }),
  })
  const category = computed<Category | null>({
    get: () => CATEGORIES.find((value) => value === param('category')) ?? null,
    set: (value) => patch({ category: value ?? undefined, page: undefined }),
  })
  const authorQuery = filter('author')
  const author = computed<string | null>({
    get: () => store.authors.find(({ id }) => id === authorQuery.value)?.id ?? null,
    set: (value) => (authorQuery.value = value ?? ''),
  })

  const found = computed(() => {
    const query = foldText(search.value.trim())
    return store.postRows
      .filter((post) => !category.value || post.category === category.value)
      .filter((post) => !author.value || post.authorId === author.value)
      .filter(({ title, tags }) => foldText(`${title} ${tags.join(' ')}`).includes(query))
  })
  const inTab = (value: Tab) =>
    value === 'all' ? found.value : found.value.filter(({ status }) => status === value)
  const counts = computed(() => TABS.map((value) => ({ value, count: inTab(value).length })))
  const dateOf = ({ publishAt, updatedAt }: { publishAt: string | null; updatedAt: string }) =>
    publishAt ?? updatedAt

  const list = useListRows(
    computed(() => inTab(tab.value)),
    {
      title: (a, b) => a.title.localeCompare(b.title, 'tr'),
      date: (a, b) => dateOf(a).localeCompare(dateOf(b)),
      reads: (a, b) => a.reads - b.reads,
    },
    pageIndex,
  )
  return { tab, category, author, search, pageIndex, counts, ...list }
}
