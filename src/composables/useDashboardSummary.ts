import { keepPreviousData, useQuery } from '@tanstack/vue-query'
import { api } from '@/lib/api'
import type { DashboardParams, DashboardRange } from '@/types/api'

export interface CustomRange {
  from: string
  to: string
}

export function useDashboardSummary() {
  const range = ref<DashboardRange>('month')
  const customRange = ref<CustomRange>()

  const params = computed<DashboardParams>(() =>
    range.value === 'custom' && customRange.value
      ? { range: 'custom', ...customRange.value }
      : { range: range.value },
  )

  const { data, isPending, isError, isPlaceholderData, refetch } = useQuery({
    queryKey: computed(() => ['dashboard', 'summary', params.value]),
    queryFn: () => api.dashboard.summary(params.value),
    placeholderData: keepPreviousData,
  })

  // Ekrandaki verinin ait olduğu filtre. Kartlara key olarak verilir: yeni filtrenin
  // verisi geldiği anda kartlar yeniden mount olur ve animasyonlar baştan oynar.
  const viewKey = ref('')
  const viewRange = ref<DashboardRange>(range.value)
  watch(
    [data, isPlaceholderData, params],
    () => {
      if (!data.value || isPlaceholderData.value) return
      viewKey.value = JSON.stringify(params.value)
      viewRange.value = params.value.range
    },
    { immediate: true },
  )

  return {
    range,
    customRange,
    data,
    isPending,
    isError,
    isPlaceholderData,
    refetch,
    viewKey,
    viewRange,
  }
}
