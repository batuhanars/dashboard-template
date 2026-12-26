<script setup lang="ts">
import type { Company } from '../deals'
import type { Quote } from '../quotes'

const props = defineProps<{ quote: Quote; company: Company }>()
const { t } = useI18n()

const to = computed(() => {
  const { name, contact } = props.company
  return { name, details: [contact.name, contact.email].filter(Boolean) }
})
const dates = computed(() => [
  { label: t('crm.quote.date'), value: props.quote.sentAt ?? props.quote.createdAt },
  { label: t('crm.quote.validUntil'), value: props.quote.validUntil },
])
const lines = computed(() =>
  props.quote.lines.map((line) => ({ ...line, title: t(`crm.product.${line.product}`) })),
)
</script>

<template>
  <DocumentPaper
    :title="$t('crm.quote.document')"
    :no="quote.no"
    :to="to"
    :dates="dates"
    :lines="lines"
    :discount="quote.discount"
    :note="quote.note"
  />
</template>
