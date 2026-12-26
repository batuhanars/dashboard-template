import { toast } from 'vue-sonner'
import type { CourseStatus, CourseSummary } from '../courses'
import { useEducationStore } from '../store'

/** Kursun durum değişiklikleri; hepsi bildirimden geri alınabilir. */
export function useCourseActions() {
  const { t } = useI18n()
  const router = useRouter()
  const store = useEducationStore()

  function run(message: string, title: string, change: () => void) {
    const previous = store.courses
    change()
    toast.success(t(`education.toast.${message}`, { title }), {
      action: { label: t('common.undo'), onClick: () => store.restoreCourses(previous) },
    })
  }

  const setStatus = ({ id, title }: CourseSummary, status: CourseStatus) =>
    run(status, title, () => store.updateCourse(id, { status }))

  function remove({ id, title }: CourseSummary) {
    run('removed', title, () => store.removeCourse(id))
    router.push({ name: 'education-courses' })
  }

  return { setStatus, remove }
}
