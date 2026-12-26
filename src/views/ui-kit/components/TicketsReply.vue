<script setup lang="ts">
import { Reply, SendHorizontal } from 'lucide-vue-next'

defineProps<{ recipient: string }>()
const emit = defineEmits<{ send: [options: { close: boolean }] }>()
const text = defineModel<string>({ required: true })

const id = useId()
const field = useTemplateRef<{ focus: () => void }>('field')
// Yarım kalmış yanıt varsa alan açık gelir
const open = ref(text.value.trim() !== '')
const isEmpty = computed(() => !text.value.trim())

async function show() {
  open.value = true
  await nextTick()
  field.value?.focus()
}

function send(close: boolean) {
  if (isEmpty.value) return
  emit('send', { close })
  open.value = false
}

/** Ctrl + Enter (Mac'te Cmd + Enter) gönderir; düz Enter satır açar. */
function onEnter(event: KeyboardEvent) {
  if (!event.ctrlKey && !event.metaKey) return
  event.preventDefault()
  send(false)
}
</script>

<template>
  <div class="border-t p-4 sm:px-5">
    <Button v-if="!open" variant="outline" @click="show">
      <Reply />
      {{ $t('uiKit.tickets.reply') }}
    </Button>
    <form v-else class="space-y-3" @submit.prevent="send(false)">
      <Label :for="id" class="text-muted-foreground text-xs font-normal">
        {{ $t('uiKit.tickets.to', { name: recipient }) }}
      </Label>
      <TextArea
        :id="id"
        ref="field"
        v-model="text"
        rows="6"
        :placeholder="$t('uiKit.tickets.placeholder')"
        @keydown.enter="onEnter"
      />
      <div class="flex flex-wrap items-center gap-2">
        <Button type="submit" :disabled="isEmpty">
          <SendHorizontal />
          {{ $t('uiKit.messages.send') }}
        </Button>
        <Button type="button" variant="outline" :disabled="isEmpty" @click="send(true)">
          {{ $t('uiKit.tickets.sendAndClose') }}
        </Button>
        <Button type="button" variant="ghost" @click="open = false">
          {{ $t('common.close') }}
        </Button>
        <span class="text-muted-foreground ml-auto hidden text-xs sm:inline">
          {{ $t('uiKit.tickets.shortcut') }}
        </span>
      </div>
    </form>
  </div>
</template>
