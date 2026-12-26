<script setup lang="ts">
import { formatCurrency } from '@/lib/format'
import { stageTone, type Deal } from '../deals'
import { useCrmStore } from '../store'

const props = defineProps<{ deal: Deal }>()
const emit = defineEmits<{ edit: [id: string] }>()

const { reps } = useCrmStore()
const owner = computed(() => reps.find(({ id }) => id === props.deal.ownerId)?.name)
</script>

<template>
  <PanelCard :title="$t('crm.quote.deal')">
    <template #actions>
      <button
        type="button"
        class="text-primary text-xs font-medium hover:underline"
        @click="emit('edit', deal.id)"
      >
        {{ $t('crm.quote.openDeal') }}
      </button>
    </template>
    <dl class="space-y-2.5 text-sm">
      <div class="flex items-center justify-between gap-3">
        <dt class="text-muted-foreground">{{ $t('crm.field.stage') }}</dt>
        <dd>
          <StatusBadge :tone="stageTone[deal.stage]">{{
            $t(`crm.stage.${deal.stage}`)
          }}</StatusBadge>
        </dd>
      </div>
      <div class="flex justify-between gap-3">
        <dt class="text-muted-foreground">{{ $t('crm.quote.dealValue') }}</dt>
        <dd class="font-medium tabular-nums">{{ formatCurrency(deal.value) }}</dd>
      </div>
      <div class="flex justify-between gap-3">
        <dt class="text-muted-foreground">{{ $t('crm.field.owner') }}</dt>
        <dd class="font-medium">{{ owner }}</dd>
      </div>
    </dl>
  </PanelCard>
</template>
