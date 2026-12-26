<script setup lang="ts">
import TaskForm from './TaskForm.vue'
import type { TaskEditor } from './useTaskEditor'

const props = defineProps<{ editor: TaskEditor }>()
const { open, editing, initial } = props.editor
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full gap-0 sm:max-w-md">
      <SheetHeader>
        <SheetTitle>{{ $t(editing ? 'projects.form.edit' : 'projects.form.new') }}</SheetTitle>
        <SheetDescription>{{ $t('projects.form.desc') }}</SheetDescription>
      </SheetHeader>
      <TaskForm
        :initial="initial"
        :is-new="!editing"
        @save="editor.save"
        @remove="editing && editor.remove(editing)"
        @cancel="open = false"
      />
    </SheetContent>
  </Sheet>
</template>
