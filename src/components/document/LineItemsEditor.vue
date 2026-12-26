<script setup lang="ts" generic="P extends string">
import { Plus, Trash2 } from 'lucide-vue-next'
import type { DocumentLines } from '@/composables/useDocumentLines'
import { lineTotal } from '@/lib/documents'
import { formatCurrency, formatDecimal } from '@/lib/format'

/** Belge kalemleri: ürün, açıklama, miktar, birim fiyat. Durumu `useDocumentLines` tutar. */
const props = defineProps<{
  form: DocumentLines<P>
  options: readonly { value: P; label: string }[]
}>()
const { lines, values, errors, hasLineError } = props.form

const LINE_GRID =
  'grid grid-cols-[5rem_minmax(0,1fr)_2.25rem] gap-2 md:grid-cols-[minmax(0,1fr)_4.5rem_8rem_7rem_2.25rem]'
</script>

<template>
  <fieldset>
    <legend class="text-sm font-medium">{{ $t('document.lines') }}</legend>
    <div
      class="text-muted-foreground mt-3 hidden text-xs md:grid"
      :class="LINE_GRID"
      aria-hidden="true"
    >
      <span>{{ $t('document.item') }}</span>
      <span class="text-right">{{ $t('document.quantity') }}</span>
      <span class="text-right">{{ $t('document.unitPrice') }}</span>
      <span class="text-right">{{ $t('document.amount') }}</span>
    </div>
    <ul class="divide-border/60 divide-y">
      <li v-for="(line, index) in lines" :key="line.key" class="py-3" :class="LINE_GRID">
        <div class="col-span-3 space-y-2 md:col-span-1">
          <Select v-model="line.product">
            <SelectTrigger class="w-full" :aria-label="$t('document.item')">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="item in options" :key="item.value" :value="item.value">
                {{ item.label }}
              </SelectItem>
            </SelectContent>
          </Select>
          <Input
            v-model="line.description"
            :aria-label="$t('document.description')"
            :placeholder="$t('document.description')"
          />
        </div>
        <Input
          v-model="line.quantity"
          inputmode="decimal"
          class="text-right tabular-nums"
          :aria-label="$t('document.quantity')"
          :aria-invalid="errors.lines[index]?.quantity"
        />
        <Input
          v-model="line.unitPrice"
          inputmode="decimal"
          :placeholder="formatDecimal(0, 2)"
          class="text-right tabular-nums"
          :aria-label="$t('document.unitPrice')"
          :aria-invalid="errors.lines[index]?.unitPrice"
        />
        <p
          class="order-last col-span-3 text-right text-sm font-medium tabular-nums md:order-none md:col-span-1 md:leading-9"
        >
          {{ formatCurrency(values.lines[index] ? lineTotal(values.lines[index]) : 0) }}
        </p>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          :disabled="lines.length === 1"
          :aria-label="$t('document.removeLine')"
          @click="form.remove(line.key)"
        >
          <Trash2 />
        </Button>
      </li>
    </ul>
    <p v-if="hasLineError" class="text-destructive mb-3 text-xs" role="alert">
      {{ $t('document.invalidLines') }}
    </p>
    <Button type="button" variant="outline" size="sm" @click="form.add">
      <Plus />{{ $t('document.addLine') }}
    </Button>
  </fieldset>
</template>
