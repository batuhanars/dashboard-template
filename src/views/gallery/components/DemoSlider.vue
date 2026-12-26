<script setup lang="ts">
import { formatCurrency, formatShare } from '@/lib/format'

const MAX_PRICE = 5000
const PRICE_STEP = 100

const discount = ref([30])
const price = ref([800, 3200])
</script>

<template>
  <div class="grid gap-x-8 gap-y-6 sm:grid-cols-3">
    <RangeSlider
      v-model="discount"
      :label="$t('gallery.demo.discount')"
      :step="5"
      :format="formatShare"
    />
    <RangeSlider
      v-model="price"
      :label="$t('gallery.demo.price')"
      :max="MAX_PRICE"
      :step="PRICE_STEP"
      :format="formatCurrency"
    />
    <RangeSlider :model-value="[60]" :label="$t('gallery.state.disabled')" disabled />
  </div>
</template>
