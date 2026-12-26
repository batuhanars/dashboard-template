<script setup lang="ts">
import type { Student } from '../enrollments'
import type { StudentDraft } from '../students'
import StudentForm from './StudentForm.vue'

defineProps<{ initial: Student | null }>()
const emit = defineEmits<{ save: [draft: StudentDraft] }>()
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full sm:max-w-md">
      <SheetHeader>
        <SheetTitle>{{
          $t(initial ? 'education.student.edit' : 'education.student.new')
        }}</SheetTitle>
        <SheetDescription>
          {{ $t(initial ? 'education.student.editDesc' : 'education.student.formDesc') }}
        </SheetDescription>
      </SheetHeader>
      <StudentForm :initial="initial" @save="emit('save', $event)" @cancel="open = false" />
    </SheetContent>
  </Sheet>
</template>
