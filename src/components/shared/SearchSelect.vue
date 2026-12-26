<script setup lang="ts" generic="T extends string | number">
import { Check, ChevronDown, X } from 'lucide-vue-next'
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxTrigger,
  ComboboxViewport,
} from 'reka-ui'
import { foldText } from '@/lib/search'

/** Aramalı seçim kutusu: uzun listeler için. Türkçe harf yazmadan da bulur. */
const props = defineProps<{
  items: readonly { value: T; label: string; hint?: string }[]
  id?: string
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  /** Seçimi kaldırma düğmesi çizilir. */
  clearable?: boolean
}>()
const model = defineModel<T | null>({ required: true })

const open = ref(false)
const search = ref('')
const selectedLabel = computed(() => labelOf(model.value))
const filtered = computed(() => {
  const query = foldText(search.value.trim())
  // Seçili ad kutuda yazılıyken liste daraltılmaz: yeniden açınca bütün seçenekler görünür
  if (!query || search.value === selectedLabel.value) return props.items
  return props.items.filter(({ label, hint }) => foldText(`${label} ${hint ?? ''}`).includes(query))
})

function labelOf(value: unknown): string {
  return props.items.find((item) => item.value === value)?.label ?? ''
}

// Liste kapanınca yarım kalan arama silinir, kutuda hep seçili ad durur
watch(open, async (isOpen) => {
  if (isOpen) return
  await nextTick()
  search.value = selectedLabel.value
})

function clear() {
  model.value = null
  search.value = ''
}
</script>

<template>
  <ComboboxRoot
    v-model="model"
    v-model:open="open"
    :disabled="disabled"
    ignore-filter
    open-on-click
  >
    <ComboboxAnchor class="relative block">
      <ComboboxInput
        :id="id"
        v-model="search"
        :display-value="labelOf"
        :placeholder="placeholder"
        :aria-invalid="invalid || undefined"
        autocomplete="off"
        @keydown.tab="open = false"
        class="border-input dark:bg-input/30 placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 h-9 w-full rounded-md border bg-transparent py-1 pr-9 pl-3 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
        :class="clearable && 'pr-16'"
      />
      <button
        v-if="clearable && model !== null && !disabled"
        type="button"
        class="text-muted-foreground hover:text-foreground absolute inset-y-0 right-8 flex w-7 items-center justify-center"
        :aria-label="$t('picker.clear')"
        @click="clear"
      >
        <X class="size-3.5" />
      </button>
      <ComboboxTrigger
        class="text-muted-foreground absolute inset-y-0 right-0 flex w-9 items-center justify-center"
        :aria-label="$t('picker.openList')"
      >
        <ChevronDown class="size-4 opacity-50" />
      </ComboboxTrigger>
    </ComboboxAnchor>
    <ComboboxPortal>
      <ComboboxContent
        position="popper"
        :side-offset="4"
        class="bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=open]:fade-in-0 z-50 w-(--reka-combobox-trigger-width) overflow-hidden rounded-md border shadow-md motion-reduce:animate-none"
      >
        <ComboboxViewport class="max-h-64 overflow-y-auto p-1">
          <ComboboxEmpty class="text-muted-foreground px-2 py-6 text-center text-sm">
            {{ $t('common.noRecords') }}
          </ComboboxEmpty>
          <ComboboxItem
            v-for="item in filtered"
            :key="item.value"
            :value="item.value"
            :text-value="item.label"
            class="data-highlighted:bg-accent data-highlighted:text-accent-foreground flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none data-[state=checked]:font-semibold"
          >
            <span class="truncate">{{ item.label }}</span>
            <span
              v-if="item.hint"
              class="text-muted-foreground ml-auto shrink-0 text-xs font-normal"
            >
              {{ item.hint }}
            </span>
            <span class="flex size-4 shrink-0 items-center" :class="!item.hint && 'ml-auto'">
              <ComboboxItemIndicator><Check class="text-primary size-4" /></ComboboxItemIndicator>
            </span>
          </ComboboxItem>
        </ComboboxViewport>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
