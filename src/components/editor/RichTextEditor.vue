<script setup lang="ts">
import { EditorContent } from '@tiptap/vue-3'
import { toast } from 'vue-sonner'
import { formatNumber } from '@/lib/format'
import { imageProblem, readAsDataUrl } from '@/lib/image-file'
import EditorToolbar from './EditorToolbar.vue'
import { useRichText } from './useRichText'
import './rich-text.css'

/**
 * Zengin metin editörü, `v-model` HTML taşır (boşken ''). Yalnızca izinli biçimler kalır:
 * yapıştırılan betik, stil ve yabancı etiketler atılır. `readonly` kayıtlı metni gösterir;
 * başka yerde `v-html` ile basılacaksa sunucuda ayrıca temizlenmelidir.
 *
 * Araç çubuğu kaydırınca üstte kalır. Kaydırılan alanın iç boşluğu varsa `--editor-sticky-top`
 * o kadar eksi verilir, yoksa çubuğun üstünden metin görünür.
 */
const props = withDefaults(
  defineProps<{
    label: string
    id?: string
    placeholder?: string
    readonly?: boolean
    invalid?: boolean
    maxMb?: number
    /** Resmi sunucuya yükleyip adresini döner; verilmezse resim metnin içine gömülür. */
    uploadImage?: (file: File) => Promise<string>
  }>(),
  { id: undefined, placeholder: '', maxMb: 2, uploadImage: readAsDataUrl },
)
const html = defineModel<string>({ required: true })

const { t } = useI18n()
const uploading = ref(0)

const attributes = computed<Record<string, string>>(() => ({
  class: props.readonly ? 'rich-text' : 'rich-text min-h-72 px-4 py-3',
  ...(props.id && { id: props.id }),
  ...(!props.readonly && {
    role: 'textbox',
    'aria-multiline': 'true',
    'aria-label': props.label,
    ...(props.invalid && { 'aria-invalid': 'true' }),
  }),
}))
const editor = useRichText({
  html,
  isEditable: () => !props.readonly,
  placeholder: () => props.placeholder,
  attributes,
  onImage: (file, position) => addImage(file, '', position),
})
const words = computed(() => editor.value?.storage.characterCount.words() ?? 0)

async function addImage(file: File, alt: string, position?: number) {
  const problem = imageProblem(file, props.maxMb)
  if (problem) {
    toast.error(t(`common.image.${problem}`, { size: props.maxMb }))
    return
  }
  uploading.value += 1
  try {
    const src = await props.uploadImage(file)
    const content = { type: 'image', attrs: { src, alt } }
    const chain = editor.value?.chain().focus()
    if (position === undefined) chain?.insertContent(content).run()
    else chain?.insertContentAt(position, content).run()
  } catch (error) {
    console.error('Resim eklenemedi', error)
    toast.error(t('editor.image.failed'))
  } finally {
    uploading.value -= 1
  }
}
defineExpose({ focus: () => editor.value?.commands.focus() })
</script>

<template>
  <EditorContent v-if="readonly" :editor="editor" />
  <div
    v-else
    class="border-input dark:bg-input/30 focus-within:border-ring focus-within:ring-ring/50 rounded-md border shadow-xs transition-[color,box-shadow] has-[.rich-text:focus]:ring-3"
    :class="invalid && 'border-destructive ring-destructive/20'"
  >
    <EditorToolbar
      v-if="editor"
      :editor="editor"
      :max-mb="maxMb"
      :is-uploading="uploading > 0"
      @image="addImage"
    />
    <EditorContent :editor="editor" />
    <div class="text-muted-foreground flex justify-between border-t px-4 py-1.5 text-xs">
      <span role="status">{{ uploading ? $t('editor.image.uploading') : '' }}</span>
      <span>{{ $t('editor.words', { count: formatNumber(words) }, words) }}</span>
    </div>
  </div>
</template>
