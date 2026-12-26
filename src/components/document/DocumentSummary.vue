<script setup lang="ts" generic="P extends string">
import type { DocumentLines } from '@/composables/useDocumentLines'

/** Belge formunun yan kartı: indirim, canlı toplam ve kaydetme düğmeleri. */
const props = defineProps<{ form: DocumentLines<P> }>()
const emit = defineEmits<{ cancel: [] }>()
const { discount, values, errors } = props.form
</script>

<template>
  <PanelCard :title="$t('document.summary')" class="lg:sticky lg:top-0" content-class="space-y-5">
    <div class="space-y-1.5">
      <Label for="document-discount">{{ $t('document.discount') }}</Label>
      <Input
        id="document-discount"
        v-model="discount"
        inputmode="decimal"
        placeholder="0"
        :aria-invalid="errors.discount"
      />
      <p v-if="errors.discount" class="text-destructive text-xs">
        {{ $t('document.invalidDiscount') }}
      </p>
    </div>
    <DocumentTotals :amounts="values" />
    <div class="grid grid-cols-2 gap-2">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t('common.save') }}</Button>
    </div>
  </PanelCard>
</template>
