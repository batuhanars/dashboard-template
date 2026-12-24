<script setup lang="ts">
import { toast } from 'vue-sonner'
import { delay } from '@/lib/mocks/delay'

const { t } = useI18n()

const SAVE_DELAY_MS = 1500

function showWithAction() {
  toast(t('uiKit.feedback.toast.archived'), {
    action: {
      label: t('uiKit.feedback.undo'),
      onClick: () => toast.success(t('uiKit.feedback.toast.restored')),
    },
  })
}

function showPromise() {
  toast.promise(delay(SAVE_DELAY_MS), {
    loading: t('uiKit.feedback.toast.saving'),
    success: () => t('uiKit.feedback.toast.success'),
    error: () => t('common.error'),
  })
}
</script>

<template>
  <PanelCard
    :title="$t('uiKit.feedback.toasts')"
    :subtitle="$t('uiKit.feedback.toastsDesc')"
    content-class="flex flex-wrap content-start gap-2"
  >
    <Button variant="outline" size="sm" @click="toast.success(t('uiKit.feedback.toast.success'))">
      {{ $t('uiKit.tone.success') }}
    </Button>
    <Button variant="outline" size="sm" @click="toast.info(t('uiKit.feedback.toast.info'))">
      {{ $t('uiKit.tone.info') }}
    </Button>
    <Button variant="outline" size="sm" @click="toast.warning(t('uiKit.feedback.toast.warning'))">
      {{ $t('uiKit.tone.warning') }}
    </Button>
    <Button variant="outline" size="sm" @click="toast.error(t('uiKit.feedback.toast.danger'))">
      {{ $t('uiKit.tone.danger') }}
    </Button>
    <Button variant="outline" size="sm" @click="showWithAction">
      {{ $t('uiKit.feedback.withAction') }}
    </Button>
    <Button variant="outline" size="sm" @click="showPromise">
      {{ $t('uiKit.feedback.promise') }}
    </Button>
  </PanelCard>
</template>
