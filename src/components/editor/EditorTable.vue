<script setup lang="ts">
import type { Editor } from '@tiptap/vue-3'
import { Table2 } from 'lucide-vue-next'
import EditorButton from './EditorButton.vue'

const NEW_TABLE = { rows: 3, cols: 3, withHeaderRow: true }
const ACTIONS = ['addRowAfter', 'deleteRow', 'addColumnAfter', 'deleteColumn'] as const

/** Tablo dışındayken tablo ekler, içindeyken satır ve sütun menüsünü açar. */
const props = defineProps<{ editor: Editor }>()
const isInTable = computed(() => props.editor.isActive('table'))
</script>

<template>
  <EditorButton
    v-if="!isInTable"
    :label="$t('editor.table.insert')"
    @click="editor.chain().focus().insertTable(NEW_TABLE).run()"
  >
    <Table2 />
  </EditorButton>
  <DropdownMenu v-else>
    <DropdownMenuTrigger as-child>
      <EditorButton :label="$t('editor.table.edit')" active><Table2 /></EditorButton>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" @close-auto-focus.prevent="editor.commands.focus()">
      <DropdownMenuItem
        v-for="action in ACTIONS"
        :key="action"
        @select="editor.chain()[action]().run()"
      >
        {{ $t(`editor.table.${action}`) }}
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" @select="editor.chain().deleteTable().run()">
        {{ $t('editor.table.deleteTable') }}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
