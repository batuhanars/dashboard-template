import Image from '@tiptap/extension-image'
import { TableKit } from '@tiptap/extension-table'
import TextAlign from '@tiptap/extension-text-align'
import { CharacterCount, Placeholder } from '@tiptap/extensions'
import StarterKit from '@tiptap/starter-kit'
import { useEditor } from '@tiptap/vue-3'
import type { ComputedRef, Ref } from 'vue'

interface RichTextOptions {
  html: Ref<string>
  isEditable: () => boolean
  placeholder: () => string
  attributes: ComputedRef<Record<string, string>>
  /** Yapıştırılan ya da sürüklenen resimler. */
  onImage: (file: File, position?: number) => void
}

const imagesIn = (data: DataTransfer | null) =>
  [...(data?.files ?? [])].filter((file) => file.type.startsWith('image/'))

export function useRichText({
  html,
  isEditable,
  placeholder,
  attributes,
  onImage,
}: RichTextOptions) {
  const editor = useEditor({
    content: html.value,
    editable: isEditable(),
    extensions: [
      // h1 sayfanın başlığına ayrılır
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, defaultProtocol: 'https' },
      }),
      Image.configure({ allowBase64: true }),
      TableKit,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder }),
      CharacterCount,
    ],
    editorProps: {
      attributes: () => attributes.value,
      // Başka yerden gelen en büyük başlık düz metne dönmesin
      transformPastedHTML: (text) => text.replace(/<(\/?)h1\b/gi, '<$1h2'),
      handlePaste: (_view, event) => {
        // Word gibi yerlerden gelen metnin yanında resim kopyası da olur; metin öncelikli
        if (event.clipboardData?.getData('text/html')) return false
        const files = imagesIn(event.clipboardData)
        files.forEach((file) => onImage(file))
        return files.length > 0
      },
      handleDrop: (view, event, _slice, isMoved) => {
        const files = isMoved ? [] : imagesIn(event.dataTransfer)
        const position = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos
        files.forEach((file) => onImage(file, position))
        return files.length > 0
      },
    },
    onUpdate: ({ editor: current }) => {
      html.value = current.isEmpty ? '' : current.getHTML()
    },
  })

  // Dışarıdan gelen değişiklik (temizle, başka kayıt) yazıya yansır; kendi yazdığımız geri dönmez
  watch(html, (next) => {
    const current = editor.value
    if (!current || next === (current.isEmpty ? '' : current.getHTML())) return
    current.commands.setContent(next, { emitUpdate: false })
  })
  watch(isEditable, (isOn) => editor.value?.setEditable(isOn, false))
  // Dil değişince ipucu yazısı ve öznitelikler yeniden çizilir
  watch([placeholder, attributes], () => {
    const current = editor.value
    current?.view.dispatch(current.state.tr)
  })

  return editor
}
