<script setup lang="ts">
import type { Client } from '../appointments'
import type { ClientDraft } from '../clients'
import ClientForm from './ClientForm.vue'

defineProps<{ initial: Client | null }>()
const emit = defineEmits<{ save: [draft: ClientDraft] }>()
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full sm:max-w-md">
      <SheetHeader>
        <SheetTitle>{{ $t(initial ? 'booking.client.edit' : 'booking.client.new') }}</SheetTitle>
        <SheetDescription>{{ $t('booking.client.formDesc') }}</SheetDescription>
      </SheetHeader>
      <ClientForm :initial="initial" @save="emit('save', $event)" @cancel="open = false" />
    </SheetContent>
  </Sheet>
</template>
