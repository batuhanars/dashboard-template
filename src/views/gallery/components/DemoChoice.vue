<script setup lang="ts">
import { Rocket, Store, Truck } from 'lucide-vue-next'
import DemoState from './DemoState.vue'

const { t } = useI18n()
const delivery = ref<string | null>('standard')
const payment = ref<string | null>('card')
const deliveries = computed(() =>
  [
    { value: 'standard', icon: Truck },
    { value: 'express', icon: Rocket },
    { value: 'pickup', icon: Store },
  ].map((item) => ({
    ...item,
    label: t(`gallery.demo.delivery.${item.value}`),
    description: t(`gallery.demo.delivery.${item.value}Desc`),
  })),
)
const payments = computed(() =>
  ['card', 'transfer', 'cash'].map((value) => ({
    value,
    label: t(`gallery.demo.payment.${value}`),
    disabled: value === 'cash',
  })),
)
</script>

<template>
  <div class="space-y-5">
    <DemoState :label="$t('gallery.state.cards')">
      <ChoiceGroup
        v-model="delivery"
        :items="deliveries"
        :label="$t('gallery.demo.delivery.label')"
        cards
      />
    </DemoState>
    <DemoState :label="$t('gallery.state.list')">
      <ChoiceGroup v-model="payment" :items="payments" :label="$t('gallery.demo.payment.label')" />
    </DemoState>
  </div>
</template>
