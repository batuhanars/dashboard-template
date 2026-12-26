<script setup lang="ts">
import SettingsProfileForm from './components/SettingsProfileForm.vue'
import SettingsAppearance from './components/SettingsAppearance.vue'
import SettingsNotifications from './components/SettingsNotifications.vue'
import SettingsDangerZone from './components/SettingsDangerZone.vue'

const TABS = ['profile', 'appearance', 'notifications', 'danger'] as const
type Tab = (typeof TABS)[number]

const { t } = useI18n()
const { user } = storeToRefs(useAuthStore())
const { param, patch } = useListQuery()

const tab = computed<Tab>({
  get: () => TABS.find((value) => value === param('tab')) ?? 'profile',
  set: (value) => patch({ tab: value === 'profile' ? undefined : value }),
})
const tabs = computed(() => TABS.map((value) => ({ value, label: t(`settings.tabs.${value}`) })))
</script>

<template>
  <div class="max-w-4xl space-y-5">
    <div>
      <h1 class="text-xl font-bold tracking-tight">{{ $t('settings.title') }}</h1>
      <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('settings.subtitle') }}</p>
    </div>
    <FolderTabs v-model="tab" :items="tabs">
      <SettingsProfileForm v-if="tab === 'profile' && user" :user="user" />
      <SettingsAppearance v-else-if="tab === 'appearance'" />
      <SettingsNotifications v-else-if="tab === 'notifications'" />
      <SettingsDangerZone v-else-if="tab === 'danger'" />
    </FolderTabs>
  </div>
</template>
