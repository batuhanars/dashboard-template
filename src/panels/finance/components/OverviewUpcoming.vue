<script setup lang="ts">
import { Check, CircleCheck } from 'lucide-vue-next'
import { formatCurrency, formatDayMonth } from '@/lib/format'
import { useExpenseActions } from './useExpenseActions'
import type { FinanceOverview } from './useFinanceOverview'

const props = defineProps<{ overview: FinanceOverview }>()
const { upcoming, today } = props.overview
const { pay } = useExpenseActions()
</script>

<template>
  <PanelCard
    :title="$t('finance.overview.upcoming')"
    :subtitle="$t('finance.overview.upcomingDesc')"
    flush
  >
    <template #actions>
      <RouterLink
        :to="{ name: 'finance-expenses' }"
        class="text-primary text-xs font-medium hover:underline"
      >
        {{ $t('finance.overview.all') }}
      </RouterLink>
    </template>
    <ul v-if="upcoming.length" class="divide-border/60 divide-y border-t">
      <li v-for="item in upcoming" :key="item.id" class="flex items-center gap-4 px-5 py-3 text-sm">
        <div class="min-w-0 flex-1">
          <p class="truncate font-medium">{{ item.title }}</p>
          <p class="text-muted-foreground text-xs">{{ $t(`finance.category.${item.category}`) }}</p>
        </div>
        <div class="text-right tabular-nums">
          <p class="font-semibold">{{ formatCurrency(item.amount) }}</p>
          <p
            class="text-xs"
            :class="item.dueDate < today ? 'text-destructive' : 'text-muted-foreground'"
          >
            {{ item.dueDate === today ? $t('finance.today') : formatDayMonth(item.dueDate) }}
          </p>
        </div>
        <Button
          size="icon-sm"
          variant="outline"
          :aria-label="$t('finance.overview.payNamed', { title: item.title })"
          :data-tip="$t('finance.overview.pay')"
          @click="pay([item])"
        >
          <Check />
        </Button>
      </li>
    </ul>
    <EmptyState v-else :icon="CircleCheck" :title="$t('finance.overview.noUpcoming')" />
  </PanelCard>
</template>
