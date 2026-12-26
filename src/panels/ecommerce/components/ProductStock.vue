<script setup lang="ts">
import { formatNumber } from '@/lib/format'
import { stockLevel, stockTone, type Product } from '../products'

/** Çubuğun dolu sayıldığı adet. */
const FULL_STOCK = 100

const props = defineProps<{ product: Product }>()
const level = computed(() => stockLevel(props.product))
</script>

<template>
  <div class="w-32 space-y-1.5">
    <p class="flex justify-between gap-2 text-xs">
      <span class="font-medium tabular-nums">{{ formatNumber(product.stock) }}</span>
      <span v-if="level === 'low'" class="text-warning">{{ $t('ecommerce.products.low') }}</span>
      <span v-if="level === 'out'" class="text-destructive">{{
        $t('ecommerce.products.out')
      }}</span>
    </p>
    <ProgressBar
      :value="(product.stock / FULL_STOCK) * 100"
      :tone="stockTone[level]"
      :label="$t('ecommerce.products.stock')"
    />
  </div>
</template>
