import dayjs from 'dayjs'
import { changePct, sumBy } from '@/lib/period'
import { CATEGORIES, READ_DAYS, viewsIn } from '../posts'
import { useContentStore } from '../store'

const TOP_COUNT = 6

/** Özet sayfası: okunmalar, sıradaki yayınlar ve inceleme bekleyenler. */
export function useContentOverview() {
  const store = useContentStore()
  const published = computed(() => store.postRows.filter(({ status }) => status === 'published'))

  /** Gün gün toplam okunma, eskiden yeniye; `offset` önceki döneme kaydırır. */
  const daily = (offset: number) =>
    Array.from({ length: READ_DAYS }, (_, i) =>
      published.value.reduce((sum, { views }) => sum + (views[offset + READ_DAYS - 1 - i] ?? 0), 0),
    )
  const publishedIn = (from: number, to: number) => {
    const [start, end] = [from, to].map((days) => dayjs().subtract(days, 'day').toISOString())
    return published.value.filter(({ publishAt }) => publishAt! > start! && publishAt! <= end!)
      .length
  }

  const kpis = computed(() => {
    const total = (from: number, to: number) =>
      published.value.reduce((sum, post) => sum + viewsIn(post, from, to), 0)
    const reads = total(0, READ_DAYS)
    const fresh = publishedIn(READ_DAYS, 0)
    return {
      reads: { value: reads, change: changePct(reads, total(READ_DAYS, READ_DAYS * 2)) },
      fresh: { value: fresh, change: changePct(fresh, publishedIn(READ_DAYS * 2, READ_DAYS)) },
      drafts: store.postRows.filter(({ status }) => status === 'draft').length,
      noAlt: store.media.filter(({ alt }) => !alt.trim()).length,
    }
  })

  return {
    kpis,
    days: computed(() =>
      Array.from({ length: READ_DAYS }, (_, i) =>
        dayjs()
          .subtract(READ_DAYS - 1 - i, 'day')
          .format('YYYY-MM-DD'),
      ),
    ),
    current: computed(() => daily(0)),
    previous: computed(() => daily(READ_DAYS)),
    byCategory: computed(() => {
      const sums = new Map(
        sumBy(published.value.map(({ category, reads }) => [category, reads] as const)).map(
          ({ id, value }) => [id, value],
        ),
      )
      return CATEGORIES.map((category) => ({ category, value: sums.get(category) ?? 0 }))
    }),
    upcoming: computed(() =>
      store.postRows
        .filter(({ status }) => status === 'scheduled')
        .sort((a, b) => (a.publishAt ?? '').localeCompare(b.publishAt ?? '')),
    ),
    waiting: computed(() => store.postRows.filter(({ status }) => status === 'review')),
    topPosts: computed(() =>
      [...published.value]
        .sort((a, b) => b.reads - a.reads)
        .slice(0, TOP_COUNT)
        .map(({ id, title, reads }) => ({ id, name: title, value: reads })),
    ),
  }
}

export type ContentOverview = ReturnType<typeof useContentOverview>
