<script setup lang="ts">
import { formatDateTime } from '@/lib/format'
import { ORDER_STEPS, type Order } from '../orders'

const props = defineProps<{ order: Order }>()
const { t } = useI18n()

const steps = computed(() =>
  ORDER_STEPS.map((step) => ({
    key: step,
    label: t(`ecommerce.step.${step}`),
    hint: props.order.history[step] ? formatDateTime(props.order.history[step]) : undefined,
  })),
)
const current = computed(() => {
  const { status } = props.order
  if (status === 'cancelled') return 0
  return status === 'delivered' ? ORDER_STEPS.length : ORDER_STEPS.indexOf(status)
})
</script>

<template>
  <AlertBanner
    v-if="order.status === 'cancelled'"
    tone="danger"
    :title="$t('ecommerce.order.cancelled')"
    :description="formatDateTime(order.history.cancelled)"
  />
  <PanelCard v-else>
    <StepProgress :steps="steps" :current="current" />
  </PanelCard>
</template>
