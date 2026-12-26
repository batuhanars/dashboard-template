import { toTypedSchema } from '@vee-validate/zod'
import { useField, useForm } from 'vee-validate'
import { z } from 'zod'
import { decimalText, parseDecimal } from '@/lib/decimal'
import { shiftDate } from '@/lib/day'
import { PHASES, type PhaseId } from '../projects'
import { useProjectsStore } from '../store'
import {
  PRIORITIES,
  TASK_STATUSES,
  type ChecklistItem,
  type Priority,
  type TaskDraft,
  type TaskStatus,
} from '../tasks'

const DEFAULT_HOURS = 8
const DEFAULT_DUE_DAYS = 7
const MAX_HOURS = 200

export function useTaskForm(initial: Partial<TaskDraft>, onSave: (draft: TaskDraft) => void) {
  const { t } = useI18n()
  const store = useProjectsStore()

  const openProjects = computed(() =>
    store.projects.filter(({ status, id }) => status !== 'done' || id === initial.projectId),
  )
  /** Projenin bugünkü aşaması; başlamadıysa ilki */
  function currentPhase(projectId: string): PhaseId {
    const phases = store.findProject(projectId)?.phases ?? []
    return phases.filter(({ start }) => start <= store.today).at(-1)?.id ?? PHASES[0]
  }

  const schema = computed(() => {
    const required = z.string().trim().min(1, t('validation.required'))
    return toTypedSchema(
      z.object({
        title: required,
        projectId: required,
        phase: z.enum(PHASES),
        assigneeId: required,
        priority: z.enum(PRIORITIES),
        status: z.enum(TASK_STATUSES),
        due: z.string({ invalid_type_error: t('validation.required') }),
        hours: required.refine(
          (text) => {
            const hours = parseDecimal(text) ?? 0
            return hours > 0 && hours <= MAX_HOURS
          },
          t('projects.form.invalidHours', { max: MAX_HOURS }),
        ),
      }),
    )
  })
  const firstProject = initial.projectId ?? openProjects.value[0]?.id ?? ''
  const { handleSubmit, errors } = useForm({
    validationSchema: schema,
    initialValues: {
      title: initial.title ?? '',
      projectId: firstProject,
      phase: initial.phase ?? currentPhase(firstProject),
      assigneeId: initial.assigneeId ?? store.members[0]?.id ?? '',
      priority: initial.priority ?? 'medium',
      status: initial.status ?? 'todo',
      due: initial.due ?? shiftDate(store.today, DEFAULT_DUE_DAYS),
      hours: decimalText(initial.hours ?? DEFAULT_HOURS),
    },
  })
  const { value: projectId } = useField<string>('projectId')
  const { value: phase } = useField<PhaseId>('phase')
  const { value: assigneeId } = useField<string>('assigneeId')
  const { value: priority } = useField<Priority>('priority')
  const { value: status } = useField<TaskStatus>('status')
  const { value: due } = useField<string | null>('due')

  const checklist = ref<ChecklistItem[]>([...(initial.checklist ?? [])])
  const newItem = ref('')
  function addItem() {
    const text = newItem.value.trim()
    if (!text) return
    checklist.value = [...checklist.value, { id: crypto.randomUUID(), text, done: false }]
    newItem.value = ''
  }
  const toggleItem = (id: string) =>
    (checklist.value = checklist.value.map((item) =>
      item.id === id ? { ...item, done: !item.done } : item,
    ))
  const removeItem = (id: string) =>
    (checklist.value = checklist.value.filter((item) => item.id !== id))

  const submit = handleSubmit((values) => {
    // Kutuda yazılı kalan madde de kaydedilir
    addItem()
    onSave({ ...values, hours: parseDecimal(values.hours) ?? 0, checklist: checklist.value })
  })

  return {
    openProjects,
    projectId,
    phase,
    assigneeId,
    priority,
    status,
    due,
    checklist,
    newItem,
    errors,
    addItem,
    toggleItem,
    removeItem,
    submit,
  }
}
