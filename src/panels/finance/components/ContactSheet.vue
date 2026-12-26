<script setup lang="ts">
import type { Contact, ContactDraft } from '../contacts'
import ContactForm from './ContactForm.vue'

defineProps<{ initial: Contact | null }>()
const emit = defineEmits<{ save: [draft: ContactDraft] }>()
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full sm:max-w-md">
      <SheetHeader>
        <SheetTitle>{{ $t(initial ? 'finance.account.edit' : 'finance.account.new') }}</SheetTitle>
        <SheetDescription>{{ $t('finance.account.formDesc') }}</SheetDescription>
      </SheetHeader>
      <ContactForm :initial="initial" @save="emit('save', $event)" @cancel="open = false" />
    </SheetContent>
  </Sheet>
</template>
