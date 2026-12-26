<script setup lang="ts">
import { Plus, Trash2 } from 'lucide-vue-next'
import { formatCurrency } from '@/lib/format'
import { PRODUCTS, isOpenDeal } from '../deals'
import { lineTotal, type QuoteDraft } from '../quotes'
import { useCrmStore } from '../store'
import QuoteTotals from './QuoteTotals.vue'
import { useQuoteForm } from './useQuoteForm'

const props = defineProps<{ initial: QuoteDraft }>()
const emit = defineEmits<{ save: [draft: QuoteDraft]; cancel: [] }>()

const { t } = useI18n()
const store = useCrmStore()
const form = useQuoteForm(props.initial, (draft) => emit('save', draft))
const { dealId, validUntil, discount, note, lines, parsed, preview, errors, hasLineError } = form

const LINE_GRID =
  'grid grid-cols-[5rem_minmax(0,1fr)_2.25rem] gap-2 md:grid-cols-[minmax(0,1fr)_4.5rem_8rem_7rem_2.25rem]'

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
            :invalid="errors.deal"
            :placeholder="$t('crm.quote.pickDeal')"
          />
          <p v-if="errors.deal" class="text-destructive text-xs">{{ $t('validation.required') }}</p>
        </div>
        <div class="space-y-1.5">
          <Label for="quote-valid">{{ $t('crm.quote.validUntil') }}</Label>
          <DatePicker id="quote-valid" v-model="validUntil" :min="store.today" />
        </div>
      </div>

      <fieldset>
        <legend class="text-sm font-medium">{{ $t('crm.quote.lines') }}</legend>
        <div
          class="text-muted-foreground mt-3 hidden text-xs md:grid"
          :class="LINE_GRID"
          aria-hidden="true"
        >
          <span>{{ $t('crm.quote.item') }}</span>
          <span class="text-right">{{ $t('crm.quote.quantity') }}</span>
          <span class="text-right">{{ $t('crm.quote.unitPrice') }}</span>
          <span class="text-right">{{ $t('crm.quote.amount') }}</span>
        </div>
        <ul class="divide-border/60 divide-y">
          <li v-for="(line, index) in lines" :key="line.key" class="py-3" :class="LINE_GRID">
            <div class="col-span-3 space-y-2 md:col-span-1">
              <Select v-model="line.product">
                <SelectTrigger class="w-full" :aria-label="$t('crm.quote.item')">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="item in PRODUCTS" :key="item" :value="item">
                    {{ $t(`crm.product.${item}`) }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <Input
                v-model="line.description"
                :aria-label="$t('crm.quote.description')"
                :placeholder="$t('crm.quote.description')"
              />
            </div>
            <Input
              v-model="line.quantity"
              inputmode="decimal"
              class="text-right tabular-nums"
              :aria-label="$t('crm.quote.quantity')"
              :aria-invalid="errors.lines[index]?.quantity"
            />
            <Input
              v-model="line.unitPrice"
              inputmode="decimal"
              placeholder="0,00"
              class="text-right tabular-nums"
              :aria-label="$t('crm.quote.unitPrice')"
              :aria-invalid="errors.lines[index]?.unitPrice"
            />
            <p
              class="order-last col-span-3 text-right text-sm font-medium tabular-nums md:order-none md:col-span-1 md:leading-9"
            >
              {{ formatCurrency(parsed[index] ? lineTotal(parsed[index]) : 0) }}
            </p>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              :disabled="lines.length === 1"
              :aria-label="$t('crm.quote.removeLine')"
              @click="form.removeLine(line.key)"
            >
              <Trash2 />
            </Button>
          </li>
        </ul>
        <p v-if="hasLineError" class="text-destructive mb-3 text-xs" role="alert">
          {{ $t('crm.quote.invalidLines') }}
        </p>
        <Button type="button" variant="outline" size="sm" @click="form.addLine">
          <Plus />{{ $t('crm.quote.addLine') }}
        </Button>
      </fieldset>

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

    <PanelCard
      :title="$t('crm.quote.summary')"
      class="lg:sticky lg:top-0"
      content-class="space-y-5"
    >
      <div class="space-y-1.5">
        <Label for="quote-discount">{{ $t('crm.quote.discount') }}</Label>
        <Input
          id="quote-discount"
          v-model="discount"
          inputmode="decimal"
          placeholder="0"
          :aria-invalid="errors.discount"
        />
        <p v-if="errors.discount" class="text-destructive text-xs">
          {{ $t('crm.quote.invalidDiscount') }}
        </p>
      </div>
      <QuoteTotals :quote="preview" />
      <div class="grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" @click="emit('cancel')">
          {{ $t('common.cancel') }}
        </Button>
        <Button type="submit">{{ $t('common.save') }}</Button>
      </div>
    </PanelCard>
  </form>
</template>
