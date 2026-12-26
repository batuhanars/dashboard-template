<script setup lang="ts">
import { formatDateTime } from '@/lib/format'
import { nextStep, statusOf, stepsOf, type Shipment } from '../shipments'

const props = defineProps<{ shipment: Shipment }>()
const { t } = useI18n()

const last = computed(() => props.shipment.events.at(-1))
const problem = computed(() => {
  const status = statusOf(props.shipment)
  return status === 'undelivered' || status === 'returned' ? status : null
})
const steps = computed(() =>
  stepsOf(props.shipment).map((step) => {
    // Yeniden dağıtımda son hareketin saati görünür
    const at = props.shipment.events.filter(({ status }) => status === step).at(-1)?.at
    return { key: step, label: t(`cargo.status.${step}`), hint: at && formatDateTime(at) }
  }),
)
const current = computed(() => {
  const status = statusOf(props.shipment)
  const index = steps.value.findIndex(
    ({ key }) => key === (status === 'undelivered' ? nextStep(props.shipment) : status),
  )
  return status === 'delivered' ? steps.value.length : index
})
</script>

<template>
  <div class="space-y-5">
    <AlertBanner
      v-if="problem"
      :tone="problem === 'returned' ? 'info' : 'danger'"
      :title="$t(`cargo.status.${problem}`)"
      :description="
        last?.reason
          ? $t(`cargo.reasonDesc.${last.reason}`)
          : $t('cargo.shipment.returnedDesc', { date: formatDateTime(last?.at) })
      "
    />
    <PanelCard v-if="problem !== 'returned'">
      <StepProgress :steps="steps" :current="current" />
    </PanelCard>
  </div>
</template>
