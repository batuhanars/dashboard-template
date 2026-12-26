<script setup lang="ts">
import { Trash2, UserX } from 'lucide-vue-next'

defineProps<{
  count: number
  bulkDeactivatePending: boolean
  bulkRemovePending: boolean
}>()
defineEmits<{ bulkDeactivate: []; bulkRemove: [] }>()
</script>

<template>
  <div
    class="border-primary/30 bg-primary/5 flex flex-wrap items-center gap-3 rounded-xl border px-4 py-2.5"
  >
    <span class="text-sm font-medium">{{ $t('users.list.selected', { count }) }}</span>
    <div class="ml-auto flex gap-2">
      <Button
        variant="outline"
        size="sm"
        :disabled="bulkDeactivatePending"
        @click="$emit('bulkDeactivate')"
      >
        <UserX />{{ $t('users.list.bulkDeactivate') }}
      </Button>
      <Button
        variant="destructive"
        size="sm"
        :disabled="bulkRemovePending"
        @click="$emit('bulkRemove')"
      >
        <Trash2 />{{ $t('users.list.bulkRemove') }}
      </Button>
    </div>
  </div>
</template>
