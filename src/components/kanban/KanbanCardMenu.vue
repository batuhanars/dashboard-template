<script setup lang="ts" generic="C extends string">
import { ArrowDown, ArrowUp, Ellipsis } from 'lucide-vue-next'

/** Sürüklemenin klavye ve dokunmatik karşılığı. Sayfaya özgü seçenekler slot'tan gelir. */
defineProps<{
  title: string
  /** Kartın gidebileceği sütunlar; kendi sütunu listede olmaz. */
  targets: readonly { id: C; label: string; dotClass: string }[]
  isFirst: boolean
  isLast: boolean
}>()
const emit = defineEmits<{ shift: [direction: 'up' | 'down']; send: [column: C] }>()
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button
        variant="ghost"
        size="icon-sm"
        class="text-muted-foreground -mt-1.5 -mr-1.5"
        :aria-label="$t('kanban.menu', { title })"
      >
        <Ellipsis />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuLabel>{{ $t('kanban.moveTo') }}</DropdownMenuLabel>
      <DropdownMenuItem
        v-for="target in targets"
        :key="target.id"
        @select="emit('send', target.id)"
      >
        <span class="mx-1 size-2 rounded-full" :class="target.dotClass" />
        {{ target.label }}
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem :disabled="isFirst" @select="emit('shift', 'up')">
        <ArrowUp />
        {{ $t('kanban.up') }}
      </DropdownMenuItem>
      <DropdownMenuItem :disabled="isLast" @select="emit('shift', 'down')">
        <ArrowDown />
        {{ $t('kanban.down') }}
      </DropdownMenuItem>
      <template v-if="$slots.default">
        <DropdownMenuSeparator />
        <slot />
      </template>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
