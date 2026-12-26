<script setup lang="ts">
import { ClipboardList } from 'lucide-vue-next'
import { formatDate } from '@/lib/format'
import { PASS_SCORE, submissionTone, type SubmissionSummary } from '../assignments'
import SubmissionSheet from './SubmissionSheet.vue'
import { useSubmissionReview } from './useSubmissionReview'

const props = defineProps<{ items: readonly SubmissionSummary[] }>()
const reviewer = useSubmissionReview(toRef(props, 'items'))
</script>

<template>
  <PanelCard :title="$t('education.student.assignments')" flush>
    <ul v-if="items.length" class="divide-border/60 divide-y border-t">
      <li v-for="item in items" :key="item.id">
        <button
          type="button"
          class="hover:bg-muted/50 focus-visible:ring-ring/50 flex w-full items-center gap-4 px-5 py-3 text-left text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset"
          @click="reviewer.start(item.id)"
        >
          <span class="min-w-0 flex-1">
            <span class="block truncate font-medium">{{ item.assignment.title }}</span>
            <span class="text-muted-foreground block truncate text-xs">
              {{ item.course.title }} · {{ formatDate(item.submittedAt) }}
            </span>
          </span>
          <span
            v-if="item.score !== null"
            class="text-base font-semibold tabular-nums"
            :class="item.score < PASS_SCORE && 'text-destructive'"
          >
            {{ item.score }}
          </span>
          <StatusBadge v-else :tone="submissionTone[item.state]">
            {{ $t(`education.submissionState.${item.state}`) }}
          </StatusBadge>
        </button>
      </li>
    </ul>
    <EmptyState v-else :icon="ClipboardList" :title="$t('education.student.noAssignments')" />
    <SubmissionSheet :reviewer="reviewer" />
  </PanelCard>
</template>
