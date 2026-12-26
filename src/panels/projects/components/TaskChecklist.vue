<script setup lang="ts">
import { Plus, X } from 'lucide-vue-next'
import type { ChecklistItem } from '../tasks'

defineProps<{ items: readonly ChecklistItem[] }>()
defineEmits<{ add: []; toggle: [id: string]; remove: [id: string] }>()
const text = defineModel<string>('text', { required: true })
</script>

<template>
  <fieldset class="space-y-2">
    <legend class="mb-2 text-sm leading-none font-medium">
      {{ $t('projects.form.checklist') }}
      <span v-if="items.length" class="text-muted-foreground font-normal tabular-nums">
        {{ items.filter(({ done }) => done).length }}/{{ items.length }}
      </span>
    </legend>
    <div v-for="item in items" :key="item.id" class="flex items-center gap-2.5">
      <Checkbox
        :id="`check-${item.id}`"
        :model-value="item.done"
        @update:model-value="$emit('toggle', item.id)"
      />
      <label
        :for="`check-${item.id}`"
        class="min-w-0 flex-1 text-sm wrap-anywhere"
        :class="item.done && 'text-muted-foreground line-through'"
      >
        {{ item.text }}
      </label>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        :aria-label="$t('projects.form.removeItem', { text: item.text })"
        @click="$emit('remove', item.id)"
      >
        <X />
      </Button>
    </div>
    <div class="flex gap-2">
      <Input
        id="task-new-item"
        v-model="text"
        maxlength="120"
        :placeholder="$t('projects.form.newItem')"
        :aria-label="$t('projects.form.newItem')"
        @keydown.enter.prevent="$emit('add')"
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        :aria-label="$t('projects.form.addItem')"
        @click="$emit('add')"
      >
        <Plus />
      </Button>
    </div>
  </fieldset>
</template>
