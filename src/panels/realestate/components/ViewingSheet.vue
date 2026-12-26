<script setup lang="ts">
import type { ViewingEditor } from './useViewingEditor'
import ViewingForm from './ViewingForm.vue'

const props = defineProps<{ editor: ViewingEditor }>()
const { open, editing, initial } = props.editor
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full sm:max-w-md">
      <SheetHeader>
        <SheetTitle>
          {{ $t(editing ? 'realestate.viewing.reschedule' : 'realestate.viewing.plan') }}
        </SheetTitle>
        <SheetDescription>{{ $t('realestate.viewing.formDesc') }}</SheetDescription>
      </SheetHeader>
      <ViewingForm
        :initial="initial"
        :editing-id="editing?.id"
        @save="editor.save"
        @cancel="open = false"
      />
    </SheetContent>
  </Sheet>
</template>
