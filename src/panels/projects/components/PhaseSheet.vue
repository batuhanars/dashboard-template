<script setup lang="ts">
import PhaseForm from './PhaseForm.vue'
import type { PhaseEditor } from './usePhaseEditor'

const props = defineProps<{ editor: PhaseEditor }>()
const { open, target, projectName } = props.editor
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent v-if="target" class="w-full sm:max-w-sm">
      <SheetHeader>
        <SheetTitle>{{ $t(`projects.phase.${target.phase.id}`) }}</SheetTitle>
        <SheetDescription>{{ projectName }}</SheetDescription>
      </SheetHeader>
      <PhaseForm :phase="target.phase" @save="editor.save" @cancel="open = false" />
    </SheetContent>
  </Sheet>
</template>
