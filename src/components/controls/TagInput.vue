<script setup lang="ts">
import { X } from 'lucide-vue-next'
import {
  TagsInputInput,
  TagsInputItem,
  TagsInputItemDelete,
  TagsInputItemText,
  TagsInputRoot,
} from 'reka-ui'

/** Serbest etiket: yazıp Enter'a ya da virgüle basınca eklenir, aynısı ikinci kez eklenmez. */
defineProps<{ id?: string; placeholder?: string; disabled?: boolean; max?: number }>()
const model = defineModel<string[]>({ required: true })
</script>

<template>
  <TagsInputRoot
    v-model="model"
    :disabled="disabled"
    :max="max"
    delimiter=","
    add-on-paste
    add-on-blur
    class="border-input dark:bg-input/30 focus-within:border-ring focus-within:ring-ring/50 flex min-h-9 w-full flex-wrap items-center gap-1 rounded-md border bg-transparent px-1.5 py-1 shadow-xs transition-[color,box-shadow] focus-within:ring-3 data-disabled:opacity-50"
  >
    <TagsInputItem
      v-for="tag in model"
      :key="tag"
      :value="tag"
      class="bg-muted data-[state=active]:ring-ring flex h-6 max-w-full items-center rounded pl-2 text-xs font-medium data-[state=active]:ring-2"
    >
      <TagsInputItemText class="truncate" />
      <TagsInputItemDelete
        class="text-muted-foreground hover:text-foreground ml-0.5 flex h-6 w-5 shrink-0 items-center justify-center"
        :aria-label="$t('picker.remove', { name: tag })"
      >
        <X class="size-3" />
      </TagsInputItemDelete>
    </TagsInputItem>
    <TagsInputInput
      :id="id"
      :placeholder="model.length ? undefined : placeholder"
      class="placeholder:text-muted-foreground h-6 min-w-20 flex-1 bg-transparent px-1.5 text-base outline-none md:text-sm"
    />
  </TagsInputRoot>
</template>
