<script setup lang="ts">
import { ImagePlus, Trash2 } from 'lucide-vue-next'

const TYPES = ['image/png', 'image/jpeg', 'image/webp']
const BYTES_PER_MB = 1024 * 1024

/** Sürükleyip bırakarak ya da seçerek resim ekler. `current` önceden kayıtlı resmin adresidir. */
const props = withDefaults(
  defineProps<{ label: string; current?: string; round?: boolean; maxMb?: number }>(),
  { current: undefined, maxMb: 2 },
)
const emit = defineEmits<{ remove: [] }>()
const file = defineModel<File | null>({ required: true })

const { t } = useI18n()
const area = useTemplateRef<HTMLElement>('area')
const field = useTemplateRef<HTMLInputElement>('field')
const error = ref('')
const picked = useObjectUrl(file)
const url = computed(() => picked.value ?? props.current)

function choose(next: File | undefined) {
  if (!next) return
  if (!TYPES.includes(next.type)) {
    error.value = t('common.image.wrongType')
  } else if (next.size > props.maxMb * BYTES_PER_MB) {
    error.value = t('common.image.tooBig', { size: props.maxMb })
  } else {
    error.value = ''
    file.value = next
  }
}
function pick(event: Event) {
  const input = event.target as HTMLInputElement
  choose(input.files?.[0])
  // Aynı dosya yeniden seçilebilsin
  input.value = ''
}
function remove() {
  file.value = null
  error.value = ''
  emit('remove')
  field.value?.focus()
}
const { isOverDropZone } = useDropZone(area, { onDrop: (files) => choose(files?.[0]) })
</script>

<template>
  <div class="space-y-1.5">
    <div ref="area" class="relative" :class="round ? 'size-28' : 'w-full'">
      <label
        class="has-focus-visible:border-ring has-focus-visible:ring-ring/50 hover:border-primary/60 hover:bg-muted/40 flex cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden border text-center transition-colors has-focus-visible:ring-3"
        :class="[
          round ? 'size-28 rounded-full' : 'aspect-video w-full rounded-lg',
          !url && 'border-dashed p-3',
          isOverDropZone && 'border-primary bg-primary/5',
          error && 'border-destructive',
        ]"
      >
        <input
          ref="field"
          type="file"
          class="sr-only"
          :accept="TYPES.join(',')"
          :aria-label="label"
          @change="pick"
        />
        <img v-if="url" :src="url" alt="" class="size-full object-cover" />
        <template v-else>
          <ImagePlus class="text-muted-foreground size-6" aria-hidden="true" />
          <span class="text-xs font-medium">{{ label }}</span>
          <span v-if="!round" class="text-muted-foreground text-xs">
            {{ $t('common.image.hint', { size: maxMb }) }}
          </span>
        </template>
      </label>
      <Button
        v-if="url"
        type="button"
        size="icon-sm"
        variant="outline"
        class="bg-background dark:bg-background absolute"
        :class="round ? 'right-0 bottom-0 rounded-full' : 'top-2 right-2'"
        :aria-label="$t('common.image.remove')"
        @click="remove"
      >
        <Trash2 />
      </Button>
    </div>
    <p v-if="error" role="alert" class="text-destructive text-xs">{{ error }}</p>
  </div>
</template>
