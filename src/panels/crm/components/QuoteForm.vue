<script setup lang="ts">
import { formatCurrency } from '@/lib/format'
import { PRODUCTS, isOpenDeal } from '../deals'
import type { QuoteDraft } from '../quotes'
import { useCrmStore } from '../store'
import { useQuoteForm } from './useQuoteForm'

const props = defineProps<{ initial: QuoteDraft }>()
const emit = defineEmits<{ save: [draft: QuoteDraft]; cancel: [] }>()

const { t } = useI18n()
const store = useCrmStore()
const form = useQuoteForm(props.initial, (draft) => emit('save', draft))
const { dealId, validUntil, note, dealMissing } = form

const products = computed(() =>
  PRODUCTS.map((value) => ({ value, label: t(`crm.product.${value}`) })),
)
const deals = computed(() =>
  store.deals
    .filter((deal) => isOpenDeal(deal) || deal.id === props.initial.dealId)
    .map(({ id, company, product, value }) => ({
      value: id,
      label: company.name,
      hint: `${t(`crm.product.${product}`)} · ${formatCurrency(value)}`,
    })),
)
</script>

<template>
  <form
    class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]"
    novalidate
    @submit.prevent="form.submit"
  >
    <PanelCard content-class="space-y-6">
      <div class="grid items-start gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
        <div class="space-y-1.5">
          <Label for="quote-deal">{{ $t('crm.quote.deal') }}</Label>
          <SearchSelect
            id="quote-deal"
            v-model="dealId"
            :items="deals"
            :invalid="dealMissing"
            :placeholder="$t('crm.quote.pickDeal')"
          />
          <p v-if="dealMissing" class="text-destructive text-xs">{{ $t('validation.required') }}</p>
        </div>
        <div class="space-y-1.5">
          <Label for="quote-valid">{{ $t('crm.quote.validUntil') }}</Label>
          <DatePicker id="quote-valid" v-model="validUntil" :min="store.today" />
        </div>
      </div>

      <LineItemsEditor :form="form.items" :options="products" />

      <div class="space-y-1.5">
        <Label for="quote-note">{{ $t('crm.field.note') }}</Label>
        <TextArea
          id="quote-note"
          v-model="note"
          rows="3"
          :placeholder="$t('crm.quote.notePlaceholder')"
        />
      </div>
    </PanelCard>

    <DocumentSummary :form="form.items" @cancel="emit('cancel')" />
  </form>
</template>
