<script setup lang="ts">
import { confirmState } from '@/composables/useConfirm'

function handleConfirm() {
  confirmState.resolve?.(true)
  confirmState.open = false
}

function handleCancel() {
  confirmState.resolve?.(false)
  confirmState.open = false
}
</script>

<template>
  <AlertDialog
    :open="confirmState.open"
    @update:open="
      (v) => {
        if (!v) handleCancel()
      }
    "
  >
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{{ confirmState.options.title }}</AlertDialogTitle>
        <AlertDialogDescription v-if="confirmState.options.description">
          {{ confirmState.options.description }}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel @click="handleCancel">
          {{ confirmState.options.cancelLabel ?? $t('common.cancel') }}
        </AlertDialogCancel>
        <!-- AlertDialogAction tıklamadan önce update:open yayar ve onayı iptale çevirir -->
        <Button :variant="confirmState.options.variant ?? 'default'" @click="handleConfirm">
          {{ confirmState.options.confirmLabel ?? $t('common.confirm') }}
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
