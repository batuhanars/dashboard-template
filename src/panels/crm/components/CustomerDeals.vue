<script setup lang="ts">
import { formatCurrency, formatDate } from '@/lib/format'
import { stageTone, type Deal } from '../deals'
import { useCrmStore } from '../store'
import StepLabel from './StepLabel.vue'

defineProps<{ deals: readonly Deal[] }>()
const emit = defineEmits<{ edit: [id: string] }>()

const { reps } = useCrmStore()
const ownerName = (id: string) => reps.find((rep) => rep.id === id)?.name
</script>

<template>
  <PanelCard :title="$t('crm.nav.deals')" flush>
    <ul v-if="deals.length" class="divide-border/60 divide-y border-t">
      <li
        v-for="deal in deals"
        :key="deal.id"
        class="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 text-sm"
      >
        <button
          type="button"
          class="group focus-visible:ring-ring/50 min-w-40 flex-1 rounded-sm text-left outline-none focus-visible:ring-3"
          @click="emit('edit', deal.id)"
        >
          <span class="block font-medium group-hover:underline">
            {{ $t(`crm.product.${deal.product}`) }}
          </span>
          <span class="text-muted-foreground block text-xs">
            {{ ownerName(deal.ownerId) }} · {{ formatDate(deal.closedAt ?? deal.createdAt) }}
          </span>
        </button>
        <span v-if="deal.nextStep" class="text-muted-foreground text-xs">
          <StepLabel :step="deal.nextStep" />
        </span>
        <span v-else-if="deal.lossReason" class="text-muted-foreground text-xs">
          {{ $t(`crm.loss.${deal.lossReason}`) }}
        </span>
        <span class="w-32 shrink-0">
          <StatusBadge :tone="stageTone[deal.stage]">{{
            $t(`crm.stage.${deal.stage}`)
          }}</StatusBadge>
        </span>
        <span class="ml-auto w-24 text-right font-semibold tabular-nums">
          {{ formatCurrency(deal.value) }}
        </span>
      </li>
    </ul>
    <p v-else class="text-muted-foreground border-t px-5 py-6 text-center text-sm">
      {{ $t('crm.customer.noDeals') }}
    </p>
  </PanelCard>
</template>
