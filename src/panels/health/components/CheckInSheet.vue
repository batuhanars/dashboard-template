<script setup lang="ts">
import { toast } from 'vue-sonner'
import { useHealthStore } from '../store'
import type { VisitDraft } from '../visits'
import CheckInForm from './CheckInForm.vue'
import { useHealthLabels } from './useHealthLabels'

/** Hasta kabul: gelen hastayı bekleyenlere ekler. */
withDefaults(defineProps<{ patientId?: string | null }>(), { patientId: null })
const open = defineModel<boolean>('open', { required: true })

const { t } = useI18n()
const store = useHealthStore()
const { patientName } = useHealthLabels()

function save(draft: VisitDraft) {
  store.checkIn(draft)
  open.value = false
  toast.success(t('health.toast.checkedIn', { name: patientName(draft.patientId) }))
}
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full sm:max-w-md">
      <SheetHeader>
        <SheetTitle>{{ $t('health.checkIn.title') }}</SheetTitle>
        <SheetDescription>{{ $t('health.checkIn.desc') }}</SheetDescription>
      </SheetHeader>
      <CheckInForm :patient-id="patientId" @save="save" @cancel="open = false" />
    </SheetContent>
  </Sheet>
</template>
