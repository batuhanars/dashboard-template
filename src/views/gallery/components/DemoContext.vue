<script setup lang="ts">
import { Copy, FileText, Pencil, Trash2 } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

const { t } = useI18n()
const items = computed(() => [
  { key: 'edit', label: t('gallery.demo.menu.edit'), icon: Pencil, shortcut: 'E' },
  { key: 'duplicate', label: t('gallery.demo.menu.duplicate'), icon: Copy, shortcut: 'Ctrl D' },
  {
    key: 'delete',
    label: t('common.delete'),
    icon: Trash2,
    shortcut: 'Del',
    destructive: true,
    separated: true,
  },
])
const select = (key: string) => toast(items.value.find((item) => item.key === key)?.label ?? key)
</script>

<template>
  <ContextMenu :items="items" @select="select">
    <div
      tabindex="0"
      class="bg-muted/30 focus-visible:ring-ring/50 flex min-h-28 flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-4 text-center text-sm outline-none select-none focus-visible:ring-3"
    >
      <FileText class="text-muted-foreground size-6" aria-hidden="true" />
      {{ $t('gallery.demo.rightClick') }}
    </div>
  </ContextMenu>
</template>
