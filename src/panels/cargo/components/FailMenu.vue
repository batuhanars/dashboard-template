<script setup lang="ts">
import { ChevronDown } from 'lucide-vue-next'
import { FAIL_REASONS, type FailReason } from '../shipments'

defineProps<{ size?: 'sm' | 'default' }>()
defineEmits<{ select: [reason: FailReason] }>()
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="outline" :size="size">
        {{ $t('cargo.action.undelivered') }}<ChevronDown />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem
        v-for="reason in FAIL_REASONS"
        :key="reason"
        @select="$emit('select', reason)"
      >
        {{ $t(`cargo.reason.${reason}`) }}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
