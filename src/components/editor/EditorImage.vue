<script setup lang="ts">
import type { Editor } from '@tiptap/vue-3'
import { ImagePlus } from 'lucide-vue-next'
import EditorButton from './EditorButton.vue'

/** Resim ekler; resim seçiliyken açıklamasını değiştirir. */
const props = defineProps<{ editor: Editor; maxMb: number; isUploading: boolean }>()
const emit = defineEmits<{ pick: [file: File, alt: string] }>()

const id = useId()
const open = ref(false)
const file = ref<File | null>(null)
const alt = ref('')
const isImage = computed(() => props.editor.isActive('image'))

watch(open, (isOpen) => {
  if (!isOpen) return
  file.value = null
  alt.value = isImage.value ? (props.editor.getAttributes('image').alt ?? '') : ''
})

function save() {
  if (file.value) emit('pick', file.value, alt.value.trim())
  else props.editor.chain().focus().updateAttributes('image', { alt: alt.value.trim() }).run()
  open.value = false
}
</script>

<template>
  <PopoverCard v-model:open="open" :label="$t('editor.image.title')" align="start">
    <template #trigger>
      <EditorButton :label="$t('editor.image.title')" :active="isImage" :disabled="isUploading">
        <ImagePlus />
      </EditorButton>
    </template>
    <form class="space-y-3" novalidate @submit.prevent.stop="save">
      <ImageInput v-if="!isImage" v-model="file" :label="$t('editor.image.pick')" :max-mb="maxMb" />
      <div class="space-y-1.5">
        <Label :for="id">{{ $t('editor.image.alt') }}</Label>
        <Input :id="id" v-model="alt" :placeholder="$t('editor.image.altPlaceholder')" />
        <p class="text-muted-foreground text-xs">{{ $t('editor.image.altHint') }}</p>
      </div>
      <div class="flex justify-end">
        <Button type="submit" size="sm" :disabled="!isImage && !file">
          {{ $t(isImage ? 'common.save' : 'editor.image.add') }}
        </Button>
      </div>
    </form>
  </PopoverCard>
</template>
