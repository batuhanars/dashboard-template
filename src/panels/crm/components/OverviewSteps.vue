<script setup lang="ts">
import { Check, CircleCheck } from 'lucide-vue-next'
import { formatCurrency } from '@/lib/format'
import StepLabel from './StepLabel.vue'
import type { CrmOverview } from './useCrmOverview'
import { useDealActions } from './useDealActions'

const props = defineProps<{ overview: CrmOverview }>()
const emit = defineEmits<{ edit: [id: string] }>()

const { steps, dueCount } = props.overview
const { completeStep } = useDealActions()
</script>

<template>
  <PanelCard
    :title="$t('crm.overview.steps')"
    :subtitle="$t('crm.overview.stepsDesc', { count: dueCount })"
    flush
  >
    <ul v-if="steps.length" class="divide-border/60 divide-y border-t">
      <li v-for="{ deal, step } in steps" :key="deal.id" class="flex items-center gap-4 px-5 py-3">
        <button
          type="button"
          class="group focus-visible:ring-ring/50 min-w-0 flex-1 rounded-sm text-left outline-none focus-visible:ring-3"
          @click="emit('edit', deal.id)"
        >
          <span class="block truncate text-sm font-medium group-hover:underline">
            {{ deal.company.name }}
          </span>
          <span class="text-muted-foreground block truncate text-xs">
            {{ deal.company.contact.name }} · {{ $t(`crm.product.${deal.product}`) }}
          </span>
        </button>
        <span class="hidden w-24 text-right text-sm font-medium tabular-nums sm:block">
          {{ formatCurrency(deal.value) }}
        </span>
        <span class="text-muted-foreground w-32 shrink-0 text-xs">
          <StepLabel :step="step" />
        </span>
        <Button
          size="icon-sm"
          variant="outline"
          :aria-label="$t('crm.overview.completeStep', { company: deal.company.name })"
          :data-tip="$t('crm.overview.complete')"
          @click="completeStep(deal)"
        >
          <Check />
        </Button>
      </li>
    </ul>
    <EmptyState v-else :icon="CircleCheck" :title="$t('crm.overview.noSteps')" />
  </PanelCard>
</template>
