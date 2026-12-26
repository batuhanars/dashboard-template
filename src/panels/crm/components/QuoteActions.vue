<script setup lang="ts">
import { Check, Copy, Pencil, Printer, Send, Trash2, X } from 'lucide-vue-next'
import type { Quote } from '../quotes'
import { useQuoteActions } from './useQuoteActions'

defineProps<{ quote: Quote }>()
const { send, accept, reject, remove, duplicate } = useQuoteActions()
const print = () => window.print()
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <Button
      variant="outline"
      size="icon"
      :aria-label="$t('crm.action.print')"
      :data-tip="$t('crm.action.print')"
      @click="print"
    >
      <Printer />
    </Button>
    <Button
      variant="outline"
      size="icon"
      :aria-label="$t('crm.action.duplicate')"
      :data-tip="$t('crm.action.duplicate')"
      @click="duplicate(quote)"
    >
      <Copy />
    </Button>
    <template v-if="quote.status === 'draft'">
      <Button
        variant="outline"
        size="icon"
        :aria-label="$t('crm.action.remove')"
        :data-tip="$t('crm.action.remove')"
        @click="remove(quote)"
      >
        <Trash2 />
      </Button>
      <Button as-child variant="outline">
        <RouterLink :to="{ name: 'crm-quote-edit', params: { no: quote.no } }">
          <Pencil />{{ $t('crm.action.edit') }}
        </RouterLink>
      </Button>
      <Button @click="send(quote)"><Send />{{ $t('crm.action.send') }}</Button>
    </template>
    <template v-else-if="quote.status === 'sent'">
      <Button variant="outline" @click="reject(quote)"><X />{{ $t('crm.action.reject') }}</Button>
      <Button @click="accept(quote)"><Check />{{ $t('crm.action.accept') }}</Button>
    </template>
  </div>
</template>
