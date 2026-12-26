import type { Ref } from 'vue'
import { toast } from 'vue-sonner'
import type { SubmissionReview, SubmissionSummary } from '../assignments'
import { useEducationStore } from '../store'

/**
 * Ödev değerlendirme paneli. Bekleyen bir ödev kaydedilince sıradaki bekleyene geçer;
 * daha önce değerlendirilmiş ödevde panel kapanır.
 */
export function useSubmissionReview(queue: Ref<readonly SubmissionSummary[]>) {
  const { t } = useI18n()
  const store = useEducationStore()

  const open = ref(false)
  const currentId = ref<string | null>(null)
  const current = computed(() => store.submissionSummaries.find(({ id }) => id === currentId.value))
  const others = computed(() =>
    queue.value.filter(({ id, state }) => state === 'pending' && id !== currentId.value),
  )

  function start(id: string) {
    currentId.value = id
    open.value = true
  }

  function save(review: SubmissionReview) {
    if (!current.value) return
    const { id, state, student } = current.value
    const next = state === 'pending' ? others.value[0] : undefined
    const previous = store.submissions
    store.reviewSubmission(id, review)
    if (next) currentId.value = next.id
    else open.value = false
    toast.success(
      t(`education.toast.${review.state}`, { name: student.name, score: review.score ?? '' }),
      { action: { label: t('common.undo'), onClick: () => store.restoreSubmissions(previous) } },
    )
  }

  return { open, current, waiting: computed(() => others.value.length), start, save }
}

export type SubmissionReviewer = ReturnType<typeof useSubmissionReview>
