import { toast } from 'vue-sonner'
import type { CourseSummary } from '../courses'
import { useEducationStore } from '../store'

/** Kayıt işlemleri; hepsi bildirimden geri alınabilir. */
export function useEnrollmentActions() {
  const { t } = useI18n()
  const store = useEducationStore()

  function run(message: string, change: () => void) {
    const previous = store.enrollments
    change()
    toast.success(message, {
      action: { label: t('common.undo'), onClick: () => store.restoreEnrollments(previous) },
    })
  }

  /** Tek öğrencide adı, birden çok öğrencide sayısı yazılır. */
  const remind = (enrollmentIds: readonly string[], student: string | number) =>
    run(
      typeof student === 'number'
        ? t('education.toast.remindedMany', { count: student })
        : t('education.toast.reminded', { name: student }),
      () => store.markReminded(enrollmentIds),
    )

  const enroll = (studentId: string, { id, title }: CourseSummary, paid: number) =>
    run(t('education.toast.enrolled', { title }), () => store.enroll(studentId, id, paid))

  return { remind, enroll }
}
