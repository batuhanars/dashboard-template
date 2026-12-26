<script setup lang="ts">
import { formatCurrency } from '@/lib/format'
import { includedVat, orderSubtotal, orderTotal, type Order } from '../orders'
import { useProductNames } from './useProductNames'

const props = defineProps<{ order: Order }>()

const { nameById } = useProductNames()
const total = computed(() => orderTotal(props.order))
</script>

<template>
  <PanelCard :title="$t('ecommerce.order.products')" flush>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead class="pl-5">{{ $t('ecommerce.order.product') }}</TableHead>
          <TableHead class="hidden text-right sm:table-cell">
            {{ $t('ecommerce.order.unitPrice') }}
          </TableHead>
          <TableHead class="text-right">{{ $t('ecommerce.order.items') }}</TableHead>
          <TableHead class="pr-5 text-right">{{ $t('ecommerce.order.total') }}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody class="tabular-nums">
        <TableRow v-for="item in order.items" :key="item.productId">
          <TableCell class="py-3.5 pl-5 font-medium whitespace-normal">
            {{ nameById(item.productId) }}
          </TableCell>
          <TableCell class="text-muted-foreground hidden text-right sm:table-cell">
            {{ formatCurrency(item.price) }}
          </TableCell>
          <TableCell class="text-right">{{ item.quantity }}</TableCell>
          <TableCell class="pr-5 text-right">
            {{ formatCurrency(item.quantity * item.price) }}
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
    <dl class="ml-auto max-w-xs space-y-2 border-t p-5 text-sm tabular-nums sm:border-t-0">
      <div class="text-muted-foreground flex justify-between gap-4">
        <dt>{{ $t('ecommerce.order.subtotal') }}</dt>
        <dd>{{ formatCurrency(orderSubtotal(order)) }}</dd>
      </div>
      <div class="text-muted-foreground flex justify-between gap-4">
        <dt>{{ $t('ecommerce.order.shipping') }}</dt>
        <dd>
          {{ order.shipping ? formatCurrency(order.shipping) : $t('ecommerce.order.freeShipping') }}
        </dd>
      </div>
      <div class="flex justify-between gap-4 border-t pt-2 text-base font-semibold">
        <dt>{{ $t('ecommerce.order.total') }}</dt>
        <dd>{{ formatCurrency(total) }}</dd>
      </div>
      <p class="text-muted-foreground text-right text-xs">
        {{ $t('ecommerce.order.vatIncluded', { amount: formatCurrency(includedVat(total)) }) }}
      </p>
    </dl>
  </PanelCard>
</template>
