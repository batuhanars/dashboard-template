<script setup lang="ts">
import type { Tone } from '@/lib/tones'

const products = [
  { key: 'headphones', sku: 'KLK-204', stock: 84 },
  { key: 'keyboard', sku: 'KLV-118', stock: 46 },
  { key: 'monitor', sku: 'MNT-027', stock: 18 },
  { key: 'webcam', sku: 'WBC-311', stock: 6 },
]

function stockTone(stock: number): Tone {
  if (stock < 10) return 'danger'
  return stock < 30 ? 'warning' : 'success'
}
</script>

<template>
  <PanelCard :title="$t('uiKit.tables.stock')" :subtitle="$t('uiKit.tables.stockDesc')" flush>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead class="pl-5">{{ $t('uiKit.tables.col.product') }}</TableHead>
          <TableHead>{{ $t('uiKit.tables.col.sku') }}</TableHead>
          <TableHead class="w-2/5 pr-5">{{ $t('uiKit.tables.col.stock') }}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="product in products" :key="product.key">
          <TableCell class="py-3.5 pl-5 font-medium">
            {{ $t(`uiKit.product.${product.key}`) }}
          </TableCell>
          <TableCell class="text-muted-foreground font-mono text-xs">{{ product.sku }}</TableCell>
          <TableCell class="pr-5">
            <div class="flex items-center gap-3">
              <ProgressBar
                :value="product.stock"
                :tone="stockTone(product.stock)"
                :label="$t(`uiKit.product.${product.key}`)"
              />
              <span class="w-8 text-right text-xs font-semibold tabular-nums">
                {{ product.stock }}
              </span>
            </div>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </PanelCard>
</template>
