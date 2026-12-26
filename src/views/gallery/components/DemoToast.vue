<script setup lang="ts">
import { toast } from 'vue-sonner'
import { delay } from '@/lib/mocks/delay'

const { t } = useI18n()

const SAVE_DELAY_MS = 1500

function showWithAction() {
  toast(t('gallery.feedback.toast.archived'), {
    action: {
      label: t('gallery.feedback.undo'),
      onClick: () => toast.success(t('gallery.feedback.toast.restored')),
    },
  })
}

function showPromise() {
  toast.promise(delay(SAVE_DELAY_MS), {
    loading: t('gallery.feedback.toast.saving'),
    success: () => t('gallery.feedback.toast.success'),
    error: () => t('common.error'),
  })
}
</script>

<template>
  <div class="flex flex-wrap content-start gap-2">
    <Button variant="outline" @click="toast.success(t('gallery.feedback.toast.success'))">
      {{ $t('uiKit.tone.success') }}
    </Button>
    <Button variant="outline" @click="toast.info(t('gallery.feedback.toast.info'))">
      {{ $t('uiKit.tone.info') }}
    </Button>
    <Button variant="outline" @click="toast.warning(t('gallery.feedback.toast.warning'))">
      {{ $t('uiKit.tone.warning') }}
    </Button>
    <Button variant="outline" @click="toast.error(t('gallery.feedback.toast.danger'))">
      {{ $t('uiKit.tone.danger') }}
    </Button>
    <Button variant="outline" @click="showWithAction">
      {{ $t('gallery.feedback.withAction') }}
    </Button>
    <Button variant="outline" @click="showPromise">
      {{ $t('gallery.feedback.promise') }}
    </Button>
  </div>
</template>
