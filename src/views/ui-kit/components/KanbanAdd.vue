<script setup lang="ts">
import { Plus } from 'lucide-vue-next'

const emit = defineEmits<{ add: [title: string] }>()

const open = ref(false)
const title = ref('')
const field = useTemplateRef<{ focus: () => void }>('field')

async function show() {
  open.value = true
  await nextTick()
  field.value?.focus()
}

function close() {
  open.value = false
  title.value = ''
}

/** Alan açık kalır: art arda kart eklenebilir. */
function submit() {
  const text = title.value.trim()
  if (!text) return
  emit('add', text)
  title.value = ''
}

function onEnter(event: KeyboardEvent) {
  if (event.shiftKey || event.isComposing) return
  event.preventDefault()
  submit()
}
</script>

<template>
  <Button
    v-if="!open"
    variant="ghost"
    size="sm"
    class="text-muted-foreground w-full justify-start"
    @click="show"
  >
    <Plus />
    {{ $t('uiKit.kanban.add') }}
  </Button>
  <form v-else class="space-y-2" @submit.prevent="submit" @keydown.esc="close">
    <TextArea
      ref="field"
      v-model="title"
      rows="2"
      class="bg-card resize-none"
      :placeholder="$t('uiKit.kanban.titlePlaceholder')"
      :aria-label="$t('uiKit.kanban.titlePlaceholder')"
      @keydown.enter="onEnter"
    />
    <div class="flex gap-2">
      <Button type="submit" size="sm" :disabled="!title.trim()">
        {{ $t('gallery.forms.add') }}
      </Button>
      <Button type="button" variant="ghost" size="sm" @click="close">
        {{ $t('common.cancel') }}
      </Button>
    </div>
  </form>
</template>
