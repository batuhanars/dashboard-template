<script setup lang="ts">
import type { Patient, PatientDraft } from '../patients'
import PatientForm from './PatientForm.vue'

defineProps<{ initial: Patient | null }>()
const emit = defineEmits<{ save: [draft: PatientDraft] }>()
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full sm:max-w-md">
      <SheetHeader>
        <SheetTitle>{{ $t(initial ? 'health.patient.edit' : 'health.patient.new') }}</SheetTitle>
        <SheetDescription>{{ $t('health.patient.formDesc') }}</SheetDescription>
      </SheetHeader>
      <PatientForm :initial="initial" @save="emit('save', $event)" @cancel="open = false" />
    </SheetContent>
  </Sheet>
</template>
