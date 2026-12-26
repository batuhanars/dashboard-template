<script setup lang="ts">
import { Undo2 } from 'lucide-vue-next'
import {
  MAX_SCORE,
  PASS_SCORE,
  type SubmissionReview,
  type SubmissionSummary,
} from '../assignments'

const SUGGESTIONS = ['good', 'examples', 'missing'] as const

const props = defineProps<{
  submission: SubmissionSummary
  /** Bundan sonra bekleyen ödev sayısı */
  waiting: number
}>()
const emit = defineEmits<{ save: [review: SubmissionReview] }>()

const { t } = useI18n()
const isPending = computed(() => props.submission.state === 'pending')
const scoreText = ref(props.submission.score === null ? '' : String(props.submission.score))
const feedback = ref(props.submission.feedback)
/** Son basılan düğme; hata yalnızca onun için gösterilir. */
const tried = ref<'graded' | 'returned' | null>(null)

const score = computed(() => {
  const text = scoreText.value.trim()
  return /^\d{1,3}$/.test(text) && Number(text) <= MAX_SCORE ? Number(text) : null
})
const errors = computed(() => ({
  score:
    tried.value === 'graded' && score.value === null ? t('education.assignment.invalidScore') : '',
  feedback:
    tried.value === 'returned' && !feedback.value.trim()
      ? t('education.assignment.feedbackRequired')
      : '',
}))

function suggest(key: (typeof SUGGESTIONS)[number]) {
  const text = t(`education.assignment.suggestions.${key}`)
  if (feedback.value.includes(text)) return
  feedback.value = [feedback.value.trim(), text].filter(Boolean).join(' ')
}

function submit(state: 'graded' | 'returned') {
  tried.value = state
  if (errors.value.score || errors.value.feedback) return
  emit('save', {
    state,
    score: state === 'graded' ? score.value : null,
    feedback: feedback.value.trim(),
  })
}
</script>

<template>
  <form class="flex min-h-0 flex-1 flex-col" novalidate @submit.prevent="submit('graded')">
    <div class="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 pb-4">
      <section>
        <h3 class="text-muted-foreground text-xs font-medium">
          {{ $t('education.assignment.instructions') }}
        </h3>
        <p class="mt-1 text-sm">{{ submission.assignment.instructions }}</p>
      </section>
      <section>
        <h3 class="text-muted-foreground text-xs font-medium">
          {{ $t('education.assignment.answer') }}
        </h3>
        <p class="bg-muted/50 mt-1.5 rounded-lg border p-3 text-sm whitespace-pre-line">
          {{ submission.answer }}
        </p>
      </section>
      <div class="space-y-1.5">
        <Label for="submission-score">{{ $t('education.assignment.scoreLabel') }}</Label>
        <Input
          id="submission-score"
          v-model="scoreText"
          inputmode="numeric"
          class="w-28 tabular-nums"
          :aria-invalid="!!errors.score"
        />
        <p v-if="errors.score" class="text-destructive text-xs">{{ errors.score }}</p>
        <p v-else class="text-muted-foreground text-xs">
          {{ $t('education.assignment.scoreHint', { score: PASS_SCORE }) }}
        </p>
      </div>
      <div class="space-y-1.5">
        <Label for="submission-feedback">{{ $t('education.assignment.feedback') }}</Label>
        <TextArea
          id="submission-feedback"
          v-model="feedback"
          rows="4"
          :placeholder="$t('education.assignment.feedbackPlaceholder')"
          :aria-invalid="!!errors.feedback"
        />
        <p v-if="errors.feedback" class="text-destructive text-xs">{{ errors.feedback }}</p>
        <div class="flex flex-wrap gap-1.5 pt-1">
          <button
            v-for="key in SUGGESTIONS"
            :key="key"
            type="button"
            class="hover:bg-muted focus-visible:ring-ring/50 rounded-full border px-2.5 py-1 text-left text-xs transition-colors outline-none focus-visible:ring-3"
            @click="suggest(key)"
          >
            {{ $t(`education.assignment.suggestions.${key}`) }}
          </button>
        </div>
      </div>
    </div>
    <div class="border-t p-4">
      <p v-if="isPending" class="text-muted-foreground mb-3 text-xs">
        {{
          waiting
            ? $t('education.assignment.queue', { count: waiting })
            : $t('education.assignment.lastOne')
        }}
      </p>
      <div class="flex justify-between gap-2">
        <Button type="button" variant="outline" @click="submit('returned')">
          <Undo2 />{{ $t('education.assignment.return') }}
        </Button>
        <Button type="submit">
          {{ $t(`education.assignment.${isPending && waiting ? 'saveNext' : 'save'}`) }}
        </Button>
      </div>
    </div>
  </form>
</template>
