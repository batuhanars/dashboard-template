<script setup lang="ts">
import { Upload } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { IMAGE_TYPES, imageProblem } from '@/lib/image-file'
import type { Media } from '../media'
import { useContentStore } from '../store'

const MAX_MB = 2

/** Bilgisayardan resim seçip kütüphaneye ekler; aynı anda birden çok dosya seçilebilir. */
defineProps<{ variant?: 'default' | 'outline' }>()
const emit = defineEmits<{ added: [media: Media] }>()
const { t } = useI18n()
const store = useContentStore()
const input = useTemplateRef('input')
const isBusy = ref(false)

async function add(file: File) {
  const problem = imageProblem(file, MAX_MB)
  if (problem) {
    toast.error(t(`common.image.${problem}`, { size: MAX_MB }), { description: file.name })
    return
  }
  try {
    emit('added', await store.addMedia(file))
  } catch {
    toast.error(t('content.media.failed'), { description: file.name })
  }
}
async function pick(event: Event) {
  const element = event.target as HTMLInputElement
  const files = [...(element.files ?? [])]
  // Aynı dosya yeniden seçilebilsin
  element.value = ''
  isBusy.value = true
  for (const file of files) await add(file)
  isBusy.value = false
}
</script>

<template>
  <Button :variant="variant" :disabled="isBusy" @click="input?.click()">
    <Upload />{{ $t('content.media.upload') }}
  </Button>
  <input
    ref="input"
    type="file"
    class="hidden"
    multiple
    :accept="IMAGE_TYPES.join()"
    @change="pick"
  />
</template>
