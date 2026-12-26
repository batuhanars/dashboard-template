import type { Ref } from 'vue'
import type { LocationQueryRaw } from 'vue-router'
import type { SortingState } from '@tanstack/vue-table'

const PAGE_SIZE = 10

/** Liste süzgeçlerini adreste tutar: detaydan geri dönünce liste kaldığı gibi açılır. */
export function useListQuery() {
  const route = useRoute()
  const router = useRouter()

  // Aynı anda gelen iki değişiklik birbirini ezmesin diye son yazılan sorgu elde tutulur
  let latest: LocationQueryRaw = { ...route.query }
  watch(
    () => route.query,
    (query) => {
      latest = { ...query }
    },
  )

  function param(name: string): string {
    const value = route.query[name]
    return typeof value === 'string' ? value : ''
  }
  function patch(changes: Record<string, string | undefined>) {
    latest = { ...latest, ...changes }
    return router.replace({ query: latest })
  }
  /** Tek değerli süzgeç; değişince ilk sayfaya dönülür. */
  const filter = (name: string) =>
    computed({
      get: () => param(name),
      set: (value: string) => patch({ [name]: value || undefined, page: undefined }),
    })

  const pageIndex = computed({
    get: () => Math.max(0, (Number.parseInt(param('page')) || 1) - 1),
    set: (value) => patch({ page: value ? String(value + 1) : undefined }),
  })

  return { param, patch, filter, search: filter('q'), pageIndex }
}

/** Bellekteki kayıtları sıralar ve sayfalar. Karşılaştırıcının adı sütun kimliğidir. */
export function useListRows<T>(
  items: Ref<readonly T[]>,
  comparators: Record<string, (a: T, b: T) => number>,
  pageIndex: Ref<number>,
) {
  const sorting = ref<SortingState>([])
  const sorted = computed(() => {
    const [sort] = sorting.value
    const compare = sort && comparators[sort.id]
    if (!compare) return items.value
    const direction = sort.desc ? -1 : 1
    return [...items.value].sort((a, b) => direction * compare(a, b))
  })
  return {
    sorting,
    pageCount: computed(() => Math.ceil(sorted.value.length / PAGE_SIZE)),
    rows: computed(() =>
      sorted.value.slice(pageIndex.value * PAGE_SIZE, (pageIndex.value + 1) * PAGE_SIZE),
    ),
  }
}
