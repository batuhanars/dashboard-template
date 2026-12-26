<script setup lang="ts">
import ExpenseForm from './ExpenseForm.vue'
import type { ExpenseEditor } from './useExpenseEditor'

const props = defineProps<{ editor: ExpenseEditor }>()
const { open, editingId, draft } = props.editor
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full sm:max-w-md">
      <SheetHeader>
        <SheetTitle>{{
          $t(editingId ? 'finance.expense.edit' : 'finance.expense.new')
        }}</SheetTitle>
        <SheetDescription>{{ $t('finance.expense.formDesc') }}</SheetDescription>
      </SheetHeader>
      <ExpenseForm
        :initial="draft"
        :removable="!!editingId"
        @save="editor.save"
        @remove="editor.remove"
        @cancel="open = false"
      />
    </SheetContent>
  </Sheet>
</template>
