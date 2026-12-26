<script setup lang="ts">
import type { CompanyDraft } from '../customers'
import type { Company } from '../deals'
import CompanyForm from './CompanyForm.vue'

defineProps<{ initial: Company | null }>()
const emit = defineEmits<{ save: [draft: CompanyDraft] }>()
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full sm:max-w-md">
      <SheetHeader>
        <SheetTitle>{{ $t(initial ? 'crm.customer.edit' : 'crm.customer.new') }}</SheetTitle>
        <SheetDescription>{{ $t('crm.customer.formDesc') }}</SheetDescription>
      </SheetHeader>
      <CompanyForm :initial="initial" @save="emit('save', $event)" @cancel="open = false" />
    </SheetContent>
  </Sheet>
</template>
