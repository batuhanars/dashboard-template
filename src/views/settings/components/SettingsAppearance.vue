<script setup lang="ts">
import { Moon, Sun } from 'lucide-vue-next'
import SettingRow from './SettingRow.vue'

const { t } = useI18n()
const { theme, set: setTheme } = useTheme()
const { locale, setLocale, available } = useLocale()

const themes = computed(() => [
  { value: 'light' as const, label: t('theme.light'), icon: Sun },
  { value: 'dark' as const, label: t('theme.dark'), icon: Moon },
])
const locales = computed(() => available.map((value) => ({ value, label: t(`locale.${value}`) })))
</script>

<template>
  <PanelCard
    :title="$t('settings.appearance.title')"
    :subtitle="$t('settings.appearance.subtitle')"
    flush
    content-class="divide-y border-t"
  >
    <SettingRow
      :title="$t('settings.appearance.theme')"
      :description="$t('settings.appearance.themeDesc')"
    >
      <SegmentedControl
        :model-value="theme"
        :items="themes"
        :label="$t('settings.appearance.theme')"
        @update:model-value="setTheme"
      />
    </SettingRow>
    <SettingRow
      :title="$t('settings.appearance.locale')"
      :description="$t('settings.appearance.localeDesc')"
    >
      <SegmentedControl
        :model-value="locale"
        :items="locales"
        :label="$t('settings.appearance.locale')"
        @update:model-value="setLocale"
      />
    </SettingRow>
  </PanelCard>
</template>
