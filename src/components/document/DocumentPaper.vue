<script setup lang="ts">
import { formatCurrency, formatDate, formatNumber } from '@/lib/format'
import { lineTotal } from '@/lib/documents'

/** Müşteriye giden kalemli belge: teklif, fatura. Yazdırılınca çerçevesi kalkar. */
defineProps<{
  title: string
  no: string
  to: { name: string; details: readonly string[] }
  dates: readonly { label: string; value: string }[]
  lines: readonly { title: string; description: string; quantity: number; unitPrice: number }[]
  discount: number
  note?: string
}>()
</script>

<template>
  <article
    class="bg-card text-card-foreground min-w-0 rounded-xl border p-5 shadow-xs sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
  >
    <header class="flex flex-wrap items-start justify-between gap-6">
      <div>
        <p class="font-bold">{{ $t('document.seller.name') }}</p>
        <p class="text-muted-foreground mt-1 text-xs whitespace-pre-line">
          {{ $t('document.seller.address') }}
        </p>
      </div>
      <div class="sm:text-right">
        <h2 class="text-lg font-bold tracking-tight">{{ title }}</h2>
        <p class="text-muted-foreground text-sm tabular-nums">{{ no }}</p>
      </div>
    </header>

    <div class="mt-8 grid gap-6 text-sm sm:grid-cols-3">
      <div>
        <p class="text-muted-foreground text-xs">{{ $t('document.to') }}</p>
        <p class="mt-1 font-semibold">{{ to.name }}</p>
        <p v-for="line in to.details" :key="line" class="break-words">{{ line }}</p>
      </div>
      <div v-for="date in dates" :key="date.label">
        <p class="text-muted-foreground text-xs">{{ date.label }}</p>
        <p class="mt-1 font-medium">{{ formatDate(date.value) }}</p>
      </div>
    </div>

    <div class="mt-8 overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="text-muted-foreground border-b text-xs">
          <tr>
            <th class="pb-2 text-left font-medium">{{ $t('document.item') }}</th>
            <th class="pb-2 pl-4 text-right font-medium">{{ $t('document.quantity') }}</th>
            <th class="pb-2 pl-4 text-right font-medium">{{ $t('document.unitPrice') }}</th>
            <th class="pb-2 pl-4 text-right font-medium">{{ $t('document.amount') }}</th>
          </tr>
        </thead>
        <tbody class="divide-border/60 divide-y tabular-nums">
          <tr v-for="(line, index) in lines" :key="index" class="align-top">
            <td class="py-3">
              <p class="font-medium">{{ line.title }}</p>
              <p v-if="line.description" class="text-muted-foreground text-xs">
                {{ line.description }}
              </p>
            </td>
            <td class="py-3 pl-4 text-right">{{ formatNumber(line.quantity) }}</td>
            <td class="py-3 pl-4 text-right">{{ formatCurrency(line.unitPrice) }}</td>
            <td class="py-3 pl-4 text-right font-medium">{{ formatCurrency(lineTotal(line)) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <DocumentTotals class="mt-4 ml-auto max-w-xs border-t pt-4" :amounts="{ lines, discount }">
      <slot name="totals" />
    </DocumentTotals>

    <div v-if="note" class="mt-8 text-sm">
      <p class="text-muted-foreground text-xs">{{ $t('document.note') }}</p>
      <p class="mt-1 break-words whitespace-pre-line">{{ note }}</p>
    </div>
  </article>
</template>
