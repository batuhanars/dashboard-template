<script setup lang="ts">
import { toast } from 'vue-sonner'
import SettingRow from './SettingRow.vue'

const { t } = useI18n()
const { confirm } = useConfirm()

async function handleDeleteAccount() {
  const ok = await confirm({
    title: t('settings.danger.confirmTitle'),
    description: t('settings.danger.confirmDesc'),
    confirmLabel: t('common.delete'),
    variant: 'destructive',
  })
  if (ok) {
    toast.success(t('settings.danger.deleteRequested'))
  }
}
</script>

<template>
  <PanelCard
    :title="$t('settings.danger.title')"
    :subtitle="$t('settings.danger.subtitle')"
    flush
    content-class="border-t"
  >
    <SettingRow
      :title="$t('settings.danger.deleteAccount')"
      :description="$t('settings.danger.deleteDesc')"
    >
      <Button variant="destructive" @click="handleDeleteAccount">
        {{ $t('settings.danger.deleteAccount') }}
      </Button>
    </SettingRow>
  </PanelCard>
</template>
