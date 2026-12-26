<script setup lang="ts">
import DealForm from './DealForm.vue'
import type { DealEditor } from './useDealEditor'

const props = defineProps<{ editor: DealEditor }>()
const { open, editing, draft } = props.editor
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full sm:max-w-md">
      <SheetHeader>
        <SheetTitle>{{ editing ? editing.company.name : $t('crm.form.new') }}</SheetTitle>
        <SheetDescription>
          {{
            editing
              ? `${editing.company.contact.name} · ${editing.company.contact.phone}`
              : $t('crm.form.newDesc')
          }}
        </SheetDescription>
      </SheetHeader>
      <DealForm :initial="draft" @save="editor.save" @cancel="open = false" />
    </SheetContent>
  </Sheet>
</template>
