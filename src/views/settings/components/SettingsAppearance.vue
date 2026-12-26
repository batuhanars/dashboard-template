<script setup lang="ts">
import { Moon, Sun } from 'lucide-vue-next'
import type { Theme } from '@/stores/ui'
import SettingRow from './SettingRow.vue'

const THEMES = [
  { value: 'light', icon: Sun },
  { value: 'dark', icon: Moon },
] as const satisfies readonly { value: Theme; icon: unknown }[]

const { theme, set: setTheme } = useTheme()
const { locale, setLocale, available } = useLocale()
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
      <div class="flex gap-1" role="group" :aria-label="$t('settings.appearance.theme')">
        <Button
          v-for="item in THEMES"
          :key="item.value"
          :variant="theme === item.value ? 'secondary' : 'ghost'"
          :aria-pressed="theme === item.value"
          @click="setTheme(item.value)"
        >
          <component :is="item.icon" />{{ $t(`theme.${item.value}`) }}
        </Button>
      </div>
    </SettingRow>
    <SettingRow
      :title="$t('settings.appearance.locale')"
      :description="$t('settings.appearance.localeDesc')"
    >
      <div class="flex gap-1" role="group" :aria-label="$t('settings.appearance.locale')">
        <Button
          v-for="item in available"
          :key="item"
          :variant="locale === item ? 'secondary' : 'ghost'"
          :aria-pressed="locale === item"
          @click="setLocale(item)"
        >
          {{ $t(`locale.${item}`) }}
        </Button>
      </div>
    </SettingRow>
  </PanelCard>
</template>
