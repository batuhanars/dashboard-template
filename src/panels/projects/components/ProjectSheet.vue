<script setup lang="ts">
import { toast } from 'vue-sonner'
import type { Project, ProjectDraft } from '../projects'
import { useProjectsStore } from '../store'
import ProjectForm from './ProjectForm.vue'
import { useUndoable } from './useUndoable'

/** Proje verilirse düzenler, verilmezse yenisini açar ve sayfasına gider. */
const props = defineProps<{ project?: Project }>()
const open = defineModel<boolean>('open', { required: true })

const { t } = useI18n()
const router = useRouter()
const store = useProjectsStore()
const run = useUndoable()

function save(draft: ProjectDraft, start: string, weeks: number) {
  open.value = false
  const { project } = props
  if (project) {
    return run(t('projects.toast.projectSaved', { name: draft.name }), () =>
      store.updateProject(project.id, draft),
    )
  }
  const { id } = store.addProject(draft, start, weeks)
  toast.success(t('projects.toast.projectAdded', { name: draft.name }))
  return router.push({ name: 'projects-project', params: { id } })
}
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full sm:max-w-md">
      <SheetHeader>
        <SheetTitle>{{ $t(project ? 'projects.edit.title' : 'projects.edit.new') }}</SheetTitle>
        <SheetDescription>{{ $t('projects.edit.desc') }}</SheetDescription>
      </SheetHeader>
      <ProjectForm :initial="project ?? null" @save="save" @cancel="open = false" />
    </SheetContent>
  </Sheet>
</template>
