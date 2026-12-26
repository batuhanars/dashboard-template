<script setup lang="ts" generic="K extends string">
import type { Component } from 'vue'
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuPortal,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from 'reka-ui'

/** Sağ tıklayınca (dokunmatikte basılı tutunca) açılan menü. Aynı işler görünür bir yerde de bulunmalı. */
defineProps<{
  items: readonly {
    key: K
    label: string
    icon?: Component
    shortcut?: string
    destructive?: boolean
    /** Üstüne ayırıcı çizgi koyar. */
    separated?: boolean
    disabled?: boolean
  }[]
}>()
const emit = defineEmits<{ select: [key: K] }>()
</script>

<template>
  <ContextMenuRoot>
    <ContextMenuTrigger as-child><slot /></ContextMenuTrigger>
    <ContextMenuPortal>
      <ContextMenuContent
        class="bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 z-50 min-w-48 rounded-md border p-1 shadow-md motion-reduce:animate-none"
      >
        <template v-for="item in items" :key="item.key">
          <ContextMenuSeparator v-if="item.separated" class="bg-border -mx-1 my-1 h-px" />
          <ContextMenuItem
            :disabled="item.disabled"
            class="data-highlighted:bg-accent data-highlighted:text-accent-foreground flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
            :class="
              item.destructive &&
              'text-destructive data-highlighted:bg-destructive/10 data-highlighted:text-destructive'
            "
            @select="emit('select', item.key)"
          >
            <component
              :is="item.icon"
              v-if="item.icon"
              class="size-4 shrink-0"
              :class="!item.destructive && 'text-muted-foreground'"
              aria-hidden="true"
            />
            {{ item.label }}
            <span v-if="item.shortcut" class="text-muted-foreground ml-auto pl-6 text-xs">
              {{ item.shortcut }}
            </span>
          </ContextMenuItem>
        </template>
      </ContextMenuContent>
    </ContextMenuPortal>
  </ContextMenuRoot>
</template>
