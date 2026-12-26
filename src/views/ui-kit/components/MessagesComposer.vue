<script setup lang="ts">
import { SendHorizontal } from 'lucide-vue-next'

const emit = defineEmits<{ send: [] }>()
const text = defineModel<string>({ required: true })

/** Enter gönderir, Shift+Enter satır açar. Harf birleştirme sürerken Enter göndermez. */
function onEnter(event: KeyboardEvent) {
  if (event.shiftKey || event.isComposing) return
  event.preventDefault()
  emit('send')
}
</script>

<template>
  <form class="flex items-end gap-2 border-t p-3 sm:p-4" @submit.prevent="emit('send')">
    <textarea
      v-model="text"
      rows="1"
      :placeholder="$t('uiKit.messages.placeholder')"
      :aria-label="$t('uiKit.messages.placeholder')"
      class="border-input dark:bg-input/30 placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 field-sizing-content max-h-32 min-h-9 min-w-0 flex-1 resize-none rounded-md border bg-transparent px-3 py-1.5 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-3 md:text-sm md:leading-6"
      @keydown.enter="onEnter"
    />
    <Button type="submit" :disabled="!text.trim()" :aria-label="$t('uiKit.messages.send')">
      <SendHorizontal />
      <span class="hidden sm:inline">{{ $t('uiKit.messages.send') }}</span>
    </Button>
  </form>
</template>
