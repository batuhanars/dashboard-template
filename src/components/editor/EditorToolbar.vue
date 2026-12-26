<script setup lang="ts">
import type { Editor } from '@tiptap/vue-3'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  ChevronDown,
  Code,
  Italic,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  RemoveFormatting,
  SquareCode,
  Strikethrough,
  Underline,
  Undo2,
} from 'lucide-vue-next'
import { ToolbarButton, ToolbarRoot, ToolbarSeparator } from 'reka-ui'
import EditorButton from './EditorButton.vue'
import EditorImage from './EditorImage.vue'
import EditorLink from './EditorLink.vue'
import EditorTable from './EditorTable.vue'

const HEADINGS = [2, 3, 4] as const
const ALIGNMENTS = [
  { value: 'left', icon: AlignLeft },
  { value: 'center', icon: AlignCenter },
  { value: 'right', icon: AlignRight },
] as const

const props = defineProps<{ editor: Editor; maxMb: number; isUploading: boolean }>()
defineEmits<{ image: [file: File, alt: string] }>()

const run = () => props.editor.chain().focus()
const marks = [
  { key: 'bold', icon: Bold, shortcut: 'Ctrl+B', toggle: () => run().toggleBold().run() },
  { key: 'italic', icon: Italic, shortcut: 'Ctrl+I', toggle: () => run().toggleItalic().run() },
  {
    key: 'underline',
    icon: Underline,
    shortcut: 'Ctrl+U',
    toggle: () => run().toggleUnderline().run(),
  },
  { key: 'strike', icon: Strikethrough, shortcut: '', toggle: () => run().toggleStrike().run() },
  { key: 'code', icon: Code, shortcut: 'Ctrl+E', toggle: () => run().toggleCode().run() },
]
const blocks = [
  { key: 'bulletList', icon: List, toggle: () => run().toggleBulletList().run() },
  { key: 'orderedList', icon: ListOrdered, toggle: () => run().toggleOrderedList().run() },
  { key: 'blockquote', icon: Quote, toggle: () => run().toggleBlockquote().run() },
  { key: 'codeBlock', icon: SquareCode, toggle: () => run().toggleCodeBlock().run() },
]
const headingLevel = computed(
  () => HEADINGS.find((level) => props.editor.isActive('heading', { level })) ?? null,
)
</script>

<template>
  <ToolbarRoot
    :aria-label="$t('editor.toolbar')"
    class="bg-card sticky top-(--editor-sticky-top,0px) z-10 flex flex-wrap items-center gap-0.5 rounded-t-md border-b p-1"
  >
    <EditorButton
      :label="$t('editor.undo')"
      :disabled="!editor.can().undo()"
      @click="run().undo().run()"
    >
      <Undo2 />
    </EditorButton>
    <EditorButton
      :label="$t('editor.redo')"
      :disabled="!editor.can().redo()"
      @click="run().redo().run()"
    >
      <Redo2 />
    </EditorButton>
    <ToolbarSeparator class="bg-border mx-1 h-5 w-px" />

    <DropdownMenu>
      <DropdownMenuTrigger as-child>
        <ToolbarButton
          type="button"
          :aria-label="$t('editor.block.label')"
          class="hover:bg-accent focus-visible:ring-ring/50 flex h-8 w-30 items-center justify-between gap-1 rounded-md px-2 text-sm font-medium outline-none focus-visible:ring-3"
        >
          <span class="truncate">
            {{ $t(headingLevel ? `editor.block.h${headingLevel}` : 'editor.block.paragraph') }}
          </span>
          <ChevronDown class="size-3.5 opacity-60" />
        </ToolbarButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" @close-auto-focus.prevent="editor.commands.focus()">
        <DropdownMenuItem @select="editor.chain().setParagraph().run()">
          {{ $t('editor.block.paragraph') }}
        </DropdownMenuItem>
        <DropdownMenuItem
          v-for="level in HEADINGS"
          :key="level"
          class="font-semibold"
          @select="editor.chain().setHeading({ level }).run()"
        >
          {{ $t(`editor.block.h${level}`) }}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    <ToolbarSeparator class="bg-border mx-1 h-5 w-px" />

    <EditorButton
      v-for="{ key, icon, shortcut, toggle } in marks"
      :key="key"
      :label="[$t(`editor.${key}`), shortcut && `(${shortcut})`].filter(Boolean).join(' ')"
      :active="editor.isActive(key)"
      toggle
      @click="toggle"
    >
      <component :is="icon" />
    </EditorButton>
    <ToolbarSeparator class="bg-border mx-1 h-5 w-px" />

    <EditorButton
      v-for="{ value, icon } in ALIGNMENTS"
      :key="value"
      :label="$t(`editor.align.${value}`)"
      :active="editor.isActive({ textAlign: value })"
      toggle
      @click="run().toggleTextAlign(value).run()"
    >
      <component :is="icon" />
    </EditorButton>
    <ToolbarSeparator class="bg-border mx-1 h-5 w-px" />

    <EditorButton
      v-for="{ key, icon, toggle } in blocks"
      :key="key"
      :label="$t(`editor.${key}`)"
      :active="editor.isActive(key)"
      toggle
      @click="toggle"
    >
      <component :is="icon" />
    </EditorButton>
    <ToolbarSeparator class="bg-border mx-1 h-5 w-px" />

    <EditorLink :editor="editor" />
    <EditorImage
      :editor="editor"
      :max-mb="maxMb"
      :is-uploading="isUploading"
      @pick="(file, alt) => $emit('image', file, alt)"
    />
    <EditorTable :editor="editor" />
    <EditorButton :label="$t('editor.line')" @click="run().setHorizontalRule().run()">
      <Minus />
    </EditorButton>
    <EditorButton
      :label="$t('editor.clear')"
      @click="run().unsetAllMarks().clearNodes().unsetTextAlign().run()"
    >
      <RemoveFormatting />
    </EditorButton>
  </ToolbarRoot>
</template>
