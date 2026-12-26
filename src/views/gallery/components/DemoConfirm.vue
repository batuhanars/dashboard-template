<script setup lang="ts">
import { toast } from 'vue-sonner'
import type { ConfirmOptions } from '@/composables/useConfirm'

const { t } = useI18n()
const { confirm } = useConfirm()

async function ask(variant: ConfirmOptions['variant'], key: 'publish' | 'delete') {
  const isAccepted = await confirm({
    title: t(`gallery.feedback.dialog.${key}.title`),
    description: t(`gallery.feedback.dialog.${key}.desc`),
    confirmLabel: t(`gallery.feedback.dialog.${key}.action`),
    variant,
  })
  toast(t(isAccepted ? 'gallery.feedback.dialog.accepted' : 'gallery.feedback.dialog.cancelled'))
}
</script>

<template>
  <div class="flex flex-wrap content-start gap-2">
    <Button @click="ask('default', 'publish')">
      {{ $t('gallery.feedback.dialog.publish.action') }}
    </Button>
    <Button variant="destructive" @click="ask('destructive', 'delete')">
      {{ $t('gallery.feedback.dialog.delete.action') }}
    </Button>
  </div>
</template>
