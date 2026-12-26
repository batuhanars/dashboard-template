<script
  setup
  lang="ts"
  generic="T extends { id: string; sessions: number; cart: number; purchase: number; rate: number }"
>
import type { LucideIcon } from 'lucide-vue-next'
import { formatNumber } from '@/lib/format'
import { formatRate } from './format'

/** Dönüşümün kanala ya da cihaza göre dökümü */
const props = defineProps<{
  title: string
  subtitle: string
  rows: readonly T[]
  label: (id: T['id']) => string
  icons: Record<T['id'], LucideIcon>
}>()
const max = computed(() => Math.max(0.1, ...props.rows.map(({ rate }) => rate)))
const iconOf = (id: T['id']) => props.icons[id]
</script>

<template>
  <PanelCard :title="title" :subtitle="subtitle" flush>
    <div class="relative overflow-x-auto border-t">
      <table class="w-full text-sm sm:min-w-[30rem]">
        <thead>
          <tr class="text-muted-foreground text-xs">
            <th scope="col" class="px-5 py-2.5 text-left font-medium"><slot name="heading" /></th>
            <th scope="col" class="px-3 py-2.5 text-right font-medium">
              {{ $t('analytics.sessions') }}
            </th>
            <th scope="col" class="px-3 py-2.5 text-right font-medium max-sm:hidden">
              {{ $t('analytics.step.cart') }}
            </th>
            <th scope="col" class="px-3 py-2.5 text-right font-medium">
              {{ $t('analytics.step.purchase') }}
            </th>
            <th scope="col" class="px-5 py-2.5 text-left font-medium sm:w-40">
              {{ $t('analytics.funnel.rate') }}
            </th>
          </tr>
        </thead>
        <tbody class="divide-border/60 divide-y border-t">
          <tr v-for="row in rows" :key="row.id">
            <th scope="row" class="px-5 py-3 text-left font-medium">
              <span class="flex items-center gap-2.5">
                <component
                  :is="iconOf(row.id)"
                  class="text-muted-foreground size-4 shrink-0"
                  aria-hidden="true"
                />
                {{ label(row.id) }}
              </span>
            </th>
            <td class="px-3 text-right tabular-nums">{{ formatNumber(row.sessions) }}</td>
            <td class="px-3 text-right tabular-nums max-sm:hidden">{{ formatNumber(row.cart) }}</td>
            <td class="px-3 text-right tabular-nums">{{ formatNumber(row.purchase) }}</td>
            <td class="px-3 sm:px-5">
              <span class="flex items-center gap-2.5">
                <ProgressBar
                  class="max-sm:hidden"
                  :value="(row.rate / max) * 100"
                  :label="label(row.id)"
                />
                <span class="w-11 shrink-0 text-right font-semibold tabular-nums">
                  {{ formatRate(row.rate) }}
                </span>
              </span>
            </td>
          </tr>
        </tbody>
      </table>
      <EmptyState v-if="!rows.length" :title="$t('analytics.noData')" />
    </div>
  </PanelCard>
</template>
