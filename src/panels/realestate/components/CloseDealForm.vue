<script setup lang="ts">
import { decimalText, parseDecimal } from '@/lib/decimal'
import { formatCurrency } from '@/lib/format'
import { commissionOf, type Listing } from '../listings'

const props = defineProps<{ listing: Listing }>()
const emit = defineEmits<{ save: [price: number]; cancel: [] }>()

const { t } = useI18n()
const text = ref(decimalText(props.listing.price))
const price = computed(() => parseDecimal(text.value) ?? 0)
const error = computed(() => (price.value > 0 ? '' : t('realestate.form.invalidAmount')))
const commission = computed(() => commissionOf({ ...props.listing, closedPrice: price.value }))
</script>

<template>
  <form class="px-4 pb-4" novalidate @submit.prevent="!error && emit('save', price)">
    <div class="space-y-1.5">
      <Label for="deal-price">{{ $t(`realestate.deal.price.${listing.purpose}`) }}</Label>
      <Input id="deal-price" v-model="text" inputmode="decimal" :aria-invalid="!!error" />
      <p v-if="error" class="text-destructive text-xs">{{ error }}</p>
    </div>
    <p class="mt-4 flex items-baseline justify-between border-t pt-4">
      <span class="text-muted-foreground text-sm">{{ $t('realestate.deal.commission') }}</span>
      <span class="text-lg font-bold tabular-nums">{{ formatCurrency(commission) }}</span>
    </p>
    <p class="text-muted-foreground mt-1 text-xs">
      {{ $t(`realestate.deal.rule.${listing.purpose}`) }}
    </p>
    <div class="mt-5 flex justify-end gap-2">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t(`realestate.deal.close.${listing.purpose}`) }}</Button>
    </div>
  </form>
</template>
