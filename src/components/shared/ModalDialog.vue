<script setup lang="ts">
import { X } from 'lucide-vue-next'
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from 'reka-ui'

const SIZES = { sm: 'sm:max-w-sm', md: 'sm:max-w-lg', lg: 'sm:max-w-3xl' }

/** Ortada açılan pencere. Basit evet/hayır sorusu için useConfirm, uzun form için Sheet. */
withDefaults(defineProps<{ title: string; description?: string; size?: keyof typeof SIZES }>(), {
  description: undefined,
  size: 'md',
})
const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogTrigger v-if="$slots.trigger" as-child><slot name="trigger" /></DialogTrigger>
    <DialogPortal>
      <DialogOverlay
        class="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50 motion-reduce:animate-none"
      />
      <DialogContent
        class="bg-card data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl border shadow-lg duration-200 outline-none motion-reduce:animate-none"
        :class="SIZES[size]"
        v-bind="description ? {} : { 'aria-describedby': undefined }"
      >
        <header class="pt-5 pr-12 pb-4 pl-5">
          <DialogTitle class="text-base font-semibold">{{ title }}</DialogTitle>
          <DialogDescription v-if="description" class="text-muted-foreground mt-1 text-sm">
            {{ description }}
          </DialogDescription>
        </header>
        <div v-if="$slots.default" class="min-h-0 overflow-y-auto px-5 pt-0.5 pb-5">
          <slot />
        </div>
        <footer
          v-if="$slots.footer"
          class="bg-muted/40 flex flex-wrap justify-end gap-2 rounded-b-xl border-t px-5 py-3"
        >
          <slot name="footer" :close="() => (open = false)" />
        </footer>
        <DialogClose
          class="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 absolute top-4 right-4 flex size-7 items-center justify-center rounded-md outline-none focus-visible:ring-3"
          :aria-label="$t('common.close')"
        >
          <X class="size-4" />
        </DialogClose>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
