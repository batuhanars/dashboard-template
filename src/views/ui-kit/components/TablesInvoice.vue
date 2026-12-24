<script setup lang="ts">
import { formatCurrency } from '@/lib/format'

const VAT_RATE = 0.2

const lines = [
  { key: 'headphones', quantity: 2, price: 1850 },
  { key: 'keyboard', quantity: 1, price: 2400 },
  { key: 'webcam', quantity: 3, price: 980 },
]
const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.price, 0)
</script>

<template>
  <PanelCard :title="$t('uiKit.tables.invoice')" :subtitle="$t('uiKit.tables.invoiceDesc')" flush>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead class="pl-5">{{ $t('uiKit.tables.col.product') }}</TableHead>
          <TableHead class="text-right">{{ $t('uiKit.tables.col.quantity') }}</TableHead>
          <TableHead class="pr-5 text-right">{{ $t('uiKit.tables.col.amount') }}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody class="tabular-nums">
        <TableRow v-for="line in lines" :key="line.key">
          <TableCell class="pl-5 font-medium">{{ $t(`uiKit.product.${line.key}`) }}</TableCell>
          <TableCell class="text-right">{{ line.quantity }}</TableCell>
          <TableCell class="pr-5 text-right">
            {{ formatCurrency(line.quantity * line.price) }}
          </TableCell>
        </TableRow>
        <TableRow class="text-muted-foreground">
          <TableCell class="pl-5" colspan="2">{{ $t('uiKit.tables.vat') }}</TableCell>
          <TableCell class="pr-5 text-right">{{ formatCurrency(subtotal * VAT_RATE) }}</TableCell>
        </TableRow>
        <TableRow class="bg-muted/50 font-semibold">
          <TableCell class="pl-5" colspan="2">{{ $t('dashboard.chart.total') }}</TableCell>
          <TableCell class="pr-5 text-right">
            {{ formatCurrency(subtotal * (1 + VAT_RATE)) }}
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </PanelCard>
</template>
