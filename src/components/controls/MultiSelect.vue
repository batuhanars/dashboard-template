<script setup lang="ts" generic="T extends string | number">
import { Check, ChevronDown, X } from 'lucide-vue-next'
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxTrigger,
  ComboboxViewport,
} from 'reka-ui'
import { foldText } from '@/lib/search'

/** Aramalı çoklu seçim: her seçilen kutuya etiket olarak eklenir, Backspace sonuncuyu siler. */
const props = defineProps<{
  items: readonly { value: T; label: string; hint?: string }[]
  id?: string
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  /** En çok bu kadar etiket yazılır, kalanı "+3" olarak gösterilir. */
  maxTags?: number
}>()
const model = defineModel<T[]>({ required: true })

const open = ref(false)
const search = ref('')
const root = useTemplateRef<HTMLElement>('root')

const chosen = computed(() =>
  model.value.flatMap((value) => props.items.find((item) => item.value === value) ?? []),
)
const visible = computed(() => chosen.value.slice(0, props.maxTags ?? chosen.value.length))
const hidden = computed(() => chosen.value.slice(visible.value.length))
const filtered = computed(() => {
  const query = foldText(search.value.trim())
  if (!query) return props.items
  return props.items.filter(({ label, hint }) => foldText(`${label} ${hint ?? ''}`).includes(query))
})

function focusInput() {
  root.value?.querySelector('input')?.focus()
}
function remove(value: T) {
  model.value = model.value.filter((item) => item !== value)
  focusInput()
}
function clear() {
  model.value = []
  focusInput()
}
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Tab') open.value = false
  if (event.key === 'Backspace' && !search.value) model.value = model.value.slice(0, -1)
}
// Seçim yapılınca aranan yazı silinir, sıradaki seçime hazır olur
watch(model, () => (search.value = ''))
/** Kutunun boş yerine tıklamak da listeyi açar. */
function openFromBox() {
  if (props.disabled) return
  focusInput()
  open.value = true
}
</script>

<template>
  <div ref="root">
    <ComboboxRoot
      v-model="model"
      v-model:open="open"
      :disabled="disabled"
      multiple
      ignore-filter
      open-on-click
    >
      <ComboboxAnchor
        class="border-input dark:bg-input/30 focus-within:border-ring focus-within:ring-ring/50 relative flex min-h-9 w-full cursor-text flex-wrap items-center gap-1 rounded-md border bg-transparent py-1 pl-1.5 shadow-xs transition-[color,box-shadow] focus-within:ring-3"
        :class="[
          chosen.length && !disabled ? 'pr-16' : 'pr-9',
          invalid && 'border-destructive ring-destructive/20',
          disabled && 'pointer-events-none opacity-50',
        ]"
        @click.self="openFromBox"
      >
        <span
          v-for="item in visible"
          :key="item.value"
          class="bg-primary/10 text-primary flex h-6 max-w-full items-center rounded pl-2 text-xs font-medium"
        >
          <span class="truncate">{{ item.label }}</span>
          <!-- Klavyede Backspace siler; her etiket ayrı bir Tab durağı olmasın -->
          <button
            type="button"
            tabindex="-1"
            class="hover:bg-primary/15 ml-0.5 flex h-6 w-5 shrink-0 items-center justify-center rounded-r"
            :aria-label="$t('picker.remove', { name: item.label })"
            :disabled="disabled"
            @click="remove(item.value)"
          >
            <X class="size-3" />
          </button>
        </span>
        <span
          v-if="hidden.length"
          class="bg-muted flex h-6 items-center rounded px-2 text-xs font-medium"
          :data-tip="hidden.map((item) => item.label).join(', ')"
        >
          +{{ hidden.length }}
        </span>
        <ComboboxInput
          :id="id"
          v-model="search"
          :placeholder="chosen.length ? undefined : placeholder"
          :aria-invalid="invalid || undefined"
          autocomplete="off"
          class="placeholder:text-muted-foreground h-6 min-w-12 flex-1 bg-transparent px-1.5 text-base outline-none md:text-sm"
          @keydown="onKeydown"
        />
        <button
          v-if="chosen.length && !disabled"
          type="button"
          class="text-muted-foreground hover:text-foreground absolute top-0 right-8 flex h-8.5 w-7 items-center justify-center"
          :aria-label="$t('picker.clear')"
          @click="clear"
        >
          <X class="size-3.5" />
        </button>
        <ComboboxTrigger
          class="text-muted-foreground absolute top-0 right-0 flex h-8.5 w-9 items-center justify-center"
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
              class="group data-highlighted:bg-accent data-highlighted:text-accent-foreground flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none"
            >
              <span
                class="border-input group-data-[state=checked]:bg-primary group-data-[state=checked]:border-primary text-primary-foreground flex size-4 shrink-0 items-center justify-center rounded-[4px] border"
              >
                <Check class="size-3.5 opacity-0 group-data-[state=checked]:opacity-100" />
              </span>
              <span class="truncate">{{ item.label }}</span>
              <span v-if="item.hint" class="text-muted-foreground ml-auto shrink-0 text-xs">
                {{ item.hint }}
              </span>
            </ComboboxItem>
          </ComboboxViewport>
        </ComboboxContent>
      </ComboboxPortal>
    </ComboboxRoot>
  </div>
</template>
