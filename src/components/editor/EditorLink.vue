<script setup lang="ts">
import type { Editor } from '@tiptap/vue-3'
import { Link2 } from 'lucide-vue-next'
import EditorButton from './EditorButton.vue'

const props = defineProps<{ editor: Editor }>()

const { t } = useI18n()
const id = useId()
const open = ref(false)
const url = ref('')
const error = ref('')
const isLink = computed(() => props.editor.isActive('link'))

watch(open, (isOpen) => {
  if (!isOpen) return
  url.value = props.editor.getAttributes('link').href ?? ''
  error.value = ''
})

/**
 * "ornek.com" → "https://ornek.com"; kendi sitemizdeki "/sayfa" ve "#bolum" olduğu gibi kalır.
 * Boş, boşluklu ya da `javascript:` gibi izin verilmeyen adreste null döner.
 */
function normalize(text: string): string | null {
  const value = text.trim()
  if (!value || /\s/.test(value)) return null
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(value)) return value
  // İki noktadan sonra rakam varsa şema değil bağlantı noktasıdır: "localhost:3000"
  if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(value)) return null
  return value.includes('@') ? `mailto:${value}` : `https://${value}`
}
function save() {
  const href = normalize(url.value)
  if (!href) {
    error.value = t('editor.link.invalid')
    return
  }
  const { selection } = props.editor.state
  const chain = props.editor.chain().focus()
  // Seçili metin yoksa adresin kendisi yazılır
  const isSaved =
    selection.empty && !isLink.value
      ? chain
          .insertContent({
            type: 'text',
            text: url.value.trim(),
            marks: [{ type: 'link', attrs: { href } }],
          })
          .run()
      : chain.extendMarkRange('link').setLink({ href }).run()
  if (isSaved) open.value = false
  else error.value = t('editor.link.invalid')
}
function remove() {
  props.editor.chain().focus().extendMarkRange('link').unsetLink().run()
  open.value = false
}
</script>

<template>
  <PopoverCard v-model:open="open" :label="$t('editor.link.title')" align="start">
    <template #trigger>
      <EditorButton :label="$t('editor.link.title')" :active="isLink"><Link2 /></EditorButton>
    </template>
    <form class="space-y-3" novalidate @submit.prevent.stop="save">
      <div class="space-y-1.5">
        <Label :for="id">{{ $t('editor.link.url') }}</Label>
        <Input :id="id" v-model="url" placeholder="https://" :aria-invalid="!!error" />
        <p v-if="error" class="text-destructive text-xs">{{ error }}</p>
      </div>
      <div class="flex justify-end gap-2">
        <Button v-if="isLink" type="button" size="sm" variant="ghost" @click="remove">
          {{ $t('editor.link.remove') }}
        </Button>
        <Button type="submit" size="sm">{{ $t('common.apply') }}</Button>
      </div>
    </form>
  </PopoverCard>
</template>
