import type { Task, TaskDraft } from '../tasks'
import { useProjectsStore } from '../store'
import { useUndoable } from './useUndoable'

export function useTaskEditor() {
  const { t } = useI18n()
  const store = useProjectsStore()
  const run = useUndoable()
  const open = ref(false)
  const editing = shallowRef<Task | null>(null)
  const initial = shallowRef<Partial<TaskDraft>>({})

  function show(draft: Partial<TaskDraft>, task: Task | null) {
    initial.value = draft
    editing.value = task
    open.value = true
  }
  function save(draft: TaskDraft) {
    const id = editing.value?.id
    open.value = false
    run(t(`projects.toast.${id ? 'taskSaved' : 'taskAdded'}`, { title: draft.title }), () =>
      store.saveTask(draft, id),
    )
  }
  function remove(task: Task) {
    open.value = false
    run(t('projects.toast.taskRemoved', { title: task.title }), () => store.removeTask(task.id))
  }

  return {
    open,
    editing,
    initial,
    save,
    remove,
    create: (draft: Partial<TaskDraft> = {}) => show(draft, null),
    edit: (task: Task) => show(task, task),
  }
}

export type TaskEditor = ReturnType<typeof useTaskEditor>
