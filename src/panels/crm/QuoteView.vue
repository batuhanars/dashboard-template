<script setup lang="ts">
import { FileX } from 'lucide-vue-next'
import DealSheet from './components/DealSheet.vue'
import QuoteActions from './components/QuoteActions.vue'
import QuoteDeal from './components/QuoteDeal.vue'
import QuoteDocument from './components/QuoteDocument.vue'
import QuoteList from './components/QuoteList.vue'
import QuoteStateBadge from './components/QuoteStateBadge.vue'
import { useDealEditor } from './components/useDealEditor'
import { useCrmStore } from './store'

const route = useRoute()
const store = useCrmStore()
const editor = useDealEditor()

const quote = computed(() => store.quotes.find(({ no }) => no === route.params.no))
const deal = computed(() => (quote.value ? store.find(quote.value.dealId) : undefined))
const siblings = computed(() =>
  store.quotes.filter(({ no, dealId }) => dealId === deal.value?.id && no !== quote.value?.no),
)
</script>

<template>
  <div v-if="quote && deal" class="space-y-5">
    <header class="print:hidden">
      <BackLink to="crm-quotes">{{ $t('crm.quote.back') }}</BackLink>
      <div class="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div class="flex flex-wrap items-center gap-2.5">
            <h1 class="text-xl font-bold tracking-tight tabular-nums">{{ quote.no }}</h1>
            <QuoteStateBadge :quote="quote" />
          </div>
          <RouterLink
            :to="{ name: 'crm-customer', params: { id: deal.company.id } }"
            class="text-muted-foreground hover:text-primary mt-0.5 inline-block text-sm hover:underline"
          >
            {{ deal.company.name }}
          </RouterLink>
        </div>
        <QuoteActions :quote="quote" />
      </div>
    </header>
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] print:block">
      <QuoteDocument :quote="quote" :company="deal.company" />
      <div class="space-y-5 print:hidden">
        <QuoteDeal :deal="deal" @edit="editor.edit" />
        <QuoteList
          v-if="siblings.length"
          :title="$t('crm.quote.siblings')"
          :quotes="siblings"
          empty-text=""
        />
      </div>
    </div>
    <DealSheet :editor="editor" />
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="FileX"
      :title="$t('crm.quote.notFound')"
      :description="$t('crm.notFoundDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'crm-quotes' }">{{ $t('crm.quote.back') }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
