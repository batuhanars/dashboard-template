<script setup lang="ts">
import { formatDate } from '@/lib/format'
import SubmissionForm from './SubmissionForm.vue'
import type { SubmissionReviewer } from './useSubmissionReview'

const props = defineProps<{ reviewer: SubmissionReviewer }>()
const { open, current, waiting, save } = props.reviewer
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full gap-0 sm:max-w-lg">
      <template v-if="current">
        <SheetHeader>
          <SheetTitle>{{ current.assignment.title }}</SheetTitle>
          <SheetDescription>
            {{ current.student.name }} · {{ current.course.title }} ·
            {{ formatDate(current.submittedAt) }}
          </SheetDescription>
        </SheetHeader>
        <SubmissionForm :key="current.id" :submission="current" :waiting="waiting" @save="save" />
      </template>
    </SheetContent>
  </Sheet>
</template>
