<script setup lang="ts">
import { toast } from 'vue-sonner'
import type { ConfirmOptions } from '@/composables/useConfirm'

const { t } = useI18n()
const { confirm } = useConfirm()

async function ask(variant: ConfirmOptions['variant'], key: 'publish' | 'delete') {
  const accepted = await confirm({
    title: t(`uiKit.feedback.dialog.${key}.title`),
    description: t(`uiKit.feedback.dialog.${key}.desc`),
    confirmLabel: t(`uiKit.feedback.dialog.${key}.action`),
    variant,
  })
  toast(t(accepted ? 'uiKit.feedback.dialog.accepted' : 'uiKit.feedback.dialog.cancelled'))
}
</script>

<template>
  <PanelCard
    :title="$t('uiKit.feedback.dialogs')"
    :subtitle="$t('uiKit.feedback.dialogsDesc')"
    content-class="flex flex-wrap content-start gap-2"
  >
    <Button size="sm" @click="ask('default', 'publish')">
      {{ $t('uiKit.feedback.dialog.publish.action') }}
    </Button>
    <Button size="sm" variant="destructive" @click="ask('destructive', 'delete')">
      {{ $t('uiKit.feedback.dialog.delete.action') }}
    </Button>
    <Sheet>
      <SheetTrigger as-child>
        <Button size="sm" variant="outline">{{ $t('uiKit.feedback.openSheet') }}</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{{ $t('uiKit.feedback.sheetTitle') }}</SheetTitle>
          <SheetDescription>{{ $t('uiKit.feedback.sheetDesc') }}</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  </PanelCard>
</template>
