import type { Ref } from 'vue'
import { decimalText, parseDecimal } from '@/lib/decimal'
import type { CourseDraft, Lesson, Section } from '../courses'

const DEFAULT_MINUTES = 10

/** Süre yazılırken metin olarak tutulur. */
export interface LessonFields extends Omit<Lesson, 'minutes'> {
  minutes: string
}
export interface SectionFields extends Omit<Section, 'lessons'> {
  lessons: LessonFields[]
}

const createLesson = (): LessonFields => ({
  id: crypto.randomUUID(),
  title: '',
  type: 'video',
  minutes: String(DEFAULT_MINUTES),
})
const createSection = (): SectionFields => ({
  id: crypto.randomUUID(),
  title: '',
  lessons: [createLesson()],
})

const minutesFrom = (text: string) => (/^\d{1,3}$/.test(text.trim()) ? Number(text) : 0)

/** Öğeyi bir basamak yukarı ya da aşağı taşır; uçlarda liste değişmez. */
function moveItem<T>(items: readonly T[], index: number, step: 1 | -1): T[] {
  const target = index + step
  const item = items[index]
  if (item === undefined || target < 0 || target >= items.length) return [...items]
  const rest = items.filter((_, i) => i !== index)
  return [...rest.slice(0, target), item, ...rest.slice(target)]
}

/** Kurs bilgileri ve ders planı düzenleyicisi. */
export function useCourseForm(initial: CourseDraft, onSave: (draft: CourseDraft) => void) {
  const { t } = useI18n()

  const fields = {
    title: ref(initial.title),
    description: ref(initial.description),
    category: ref(initial.category),
    level: ref(initial.level),
    instructorId: ref(initial.instructorId),
    price: ref(initial.price ? decimalText(initial.price) : ''),
  }
  const sections: Ref<SectionFields[]> = ref(
    initial.sections.length
      ? initial.sections.map((section) => ({
          ...section,
          lessons: section.lessons.map((lesson) => ({
            ...lesson,
            minutes: String(lesson.minutes),
          })),
        }))
      : [createSection()],
  )

  function changeLessons(sectionId: string, change: (lessons: LessonFields[]) => LessonFields[]) {
    sections.value = sections.value.map((section) =>
      section.id === sectionId ? { ...section, lessons: change(section.lessons) } : section,
    )
  }
  const plan = {
    addSection: () => (sections.value = [...sections.value, createSection()]),
    removeSection: (id: string) =>
      (sections.value = sections.value.filter((section) => section.id !== id)),
    moveSection: (index: number, step: 1 | -1) =>
      (sections.value = moveItem(sections.value, index, step)),
    addLesson: (sectionId: string) =>
      changeLessons(sectionId, (lessons) => [...lessons, createLesson()]),
    removeLesson: (sectionId: string, id: string) =>
      changeLessons(sectionId, (lessons) => lessons.filter((lesson) => lesson.id !== id)),
    moveLesson: (sectionId: string, index: number, step: 1 | -1) =>
      changeLessons(sectionId, (lessons) => moveItem(lessons, index, step)),
  }

  const submitted = ref(false)
  /** Boş fiyat ücretsiz demektir. */
  const price = computed(() => (fields.price.value.trim() ? parseDecimal(fields.price.value) : 0))
  const isMissing = (text: string) => submitted.value && !text.trim()
  const isBadMinutes = (text: string) => submitted.value && !minutesFrom(text)
  const errors = computed(() => ({
    title: isMissing(fields.title.value) ? t('validation.required') : '',
    price: submitted.value && price.value === null ? t('education.form.invalidPrice') : '',
    plan: sections.value.some(
      ({ title, lessons }) =>
        isMissing(title) ||
        lessons.some((lesson) => isMissing(lesson.title) || isBadMinutes(lesson.minutes)),
    )
      ? t('education.form.invalidPlan')
      : '',
  }))
  const totals = computed(() => {
    const lessons = sections.value.flatMap((section) => section.lessons)
    return {
      sections: sections.value.length,
      lessons: lessons.length,
      minutes: lessons.reduce((sum, { minutes }) => sum + minutesFrom(minutes), 0),
    }
  })

  function submit() {
    submitted.value = true
    if (Object.values(errors.value).some(Boolean)) return
    onSave({
      title: fields.title.value.trim(),
      description: fields.description.value.trim(),
      category: fields.category.value,
      level: fields.level.value,
      instructorId: fields.instructorId.value,
      price: price.value ?? 0,
      sections: sections.value.map((section) => ({
        ...section,
        title: section.title.trim(),
        lessons: section.lessons.map((lesson) => ({
          ...lesson,
          title: lesson.title.trim(),
          minutes: minutesFrom(lesson.minutes),
        })),
      })),
    })
  }

  return { fields, sections, plan, errors, totals, isMissing, isBadMinutes, submit }
}

export type CourseForm = ReturnType<typeof useCourseForm>
