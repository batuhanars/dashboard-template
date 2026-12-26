<script setup lang="ts">
import { formatCurrency, formatDate } from '@/lib/format'
import { quoteTotals, type Quote } from '../quotes'
import QuoteStateBadge from './QuoteStateBadge.vue'

/** Dar sütunda teklif listesi. */
defineProps<{ title: string; quotes: readonly Quote[]; emptyText: string }>()
</script>

<template>
  <PanelCard :title="title" flush>
    <ul v-if="quotes.length" class="divide-border/60 divide-y border-t">
      <li v-for="quote in quotes" :key="quote.no" class="px-5 py-3 text-sm">
        <div class="flex items-center justify-between gap-3">
          <RouterLink
            :to="{ name: 'crm-quote', params: { no: quote.no } }"
            class="text-primary font-semibold tabular-nums hover:underline"
          >
            {{ quote.no }}
          </RouterLink>
          <span class="font-medium tabular-nums">{{ formatCurrency(quoteTotals(quote).net) }}</span>
        </div>
        <div class="mt-1.5 flex items-center justify-between gap-3">
          <span class="text-muted-foreground text-xs">{{ formatDate(quote.createdAt) }}</span>
          <QuoteStateBadge :quote="quote" />
        </div>
      </li>
    </ul>
    <p v-else class="text-muted-foreground border-t px-5 py-6 text-center text-sm">
      {{ emptyText }}
    </p>
  </PanelCard>
</template>
