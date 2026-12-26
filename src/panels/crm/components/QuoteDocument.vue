<script setup lang="ts">
import { formatCurrency, formatDate, formatNumber } from '@/lib/format'
import type { Company } from '../deals'
import { lineTotal, type Quote } from '../quotes'
import QuoteTotals from './QuoteTotals.vue'

/** Teklifin müşteriye giden hali; sayfa yazdırılınca yalnızca bu çıkar. */
defineProps<{ quote: Quote; company: Company }>()
</script>

<template>
  <article
    class="bg-card text-card-foreground min-w-0 rounded-xl border p-5 shadow-xs sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
  >
    <header class="flex flex-wrap items-start justify-between gap-6">
      <div>
        <p class="font-bold">{{ $t('crm.seller.name') }}</p>
        <p class="text-muted-foreground mt-1 text-xs whitespace-pre-line">
          {{ $t('crm.seller.address') }}
        </p>
      </div>
      <div class="sm:text-right">
        <h2 class="text-lg font-bold tracking-tight">{{ $t('crm.quote.document') }}</h2>
        <p class="text-muted-foreground text-sm tabular-nums">{{ quote.no }}</p>
      </div>
    </header>

    <div class="mt-8 grid gap-6 text-sm sm:grid-cols-3">
      <div>
        <p class="text-muted-foreground text-xs">{{ $t('crm.quote.to') }}</p>
        <p class="mt-1 font-semibold">{{ company.name }}</p>
        <p>{{ company.contact.name }}</p>
        <p class="text-muted-foreground break-words">{{ company.contact.email }}</p>
      </div>
      <div>
        <p class="text-muted-foreground text-xs">{{ $t('crm.quote.date') }}</p>
        <p class="mt-1 font-medium">{{ formatDate(quote.sentAt ?? quote.createdAt) }}</p>
      </div>
      <div>
        <p class="text-muted-foreground text-xs">{{ $t('crm.quote.validUntil') }}</p>
        <p class="mt-1 font-medium">{{ formatDate(quote.validUntil) }}</p>
      </div>
    </div>

    <div class="mt-8 overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="text-muted-foreground border-b text-xs">
          <tr>
            <th class="pb-2 text-left font-medium">{{ $t('crm.quote.item') }}</th>
            <th class="pb-2 pl-4 text-right font-medium">{{ $t('crm.quote.quantity') }}</th>
            <th class="pb-2 pl-4 text-right font-medium">{{ $t('crm.quote.unitPrice') }}</th>
            <th class="pb-2 pl-4 text-right font-medium">{{ $t('crm.quote.amount') }}</th>
          </tr>
        </thead>
        <tbody class="divide-border/60 divide-y tabular-nums">
          <tr v-for="(line, index) in quote.lines" :key="index" class="align-top">
            <td class="py-3">
              <p class="font-medium">{{ $t(`crm.product.${line.product}`) }}</p>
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

    <QuoteTotals class="mt-4 ml-auto max-w-xs border-t pt-4" :quote="quote" />

    <div v-if="quote.note" class="mt-8 text-sm">
      <p class="text-muted-foreground text-xs">{{ $t('crm.field.note') }}</p>
      <p class="mt-1 break-words whitespace-pre-line">{{ quote.note }}</p>
    </div>
  </article>
</template>
