<script setup lang="ts">
import { Moon, Sun } from 'lucide-vue-next'
import { LAYOUT_VARIANTS } from '@/lib/layout-variants'
import type { Theme } from '@/stores/ui'
import SettingRow from './SettingRow.vue'

const { t } = useI18n()
const { theme, set: setTheme } = useTheme()
const { locale, setLocale, available } = useLocale()

const themeControl = useTemplateRef('themeControl')
function pickTheme(value: Theme) {
  setTheme(value, themeControl.value?.querySelector(`[value="${value}"]`))
}

const themes = computed(() => [
  { value: 'light' as const, label: t('theme.light'), icon: Sun },
  { value: 'dark' as const, label: t('theme.dark'), icon: Moon },
])
const { layout } = storeToRefs(useUiStore())
const layouts = computed(() =>
  LAYOUT_VARIANTS.map((value) => ({
    value,
    label: t(`layout.variant.${value}`),
    description: t(`layout.variant.${value}Desc`),
  })),
)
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
      <div ref="themeControl">
        <SegmentedControl
          :model-value="theme"
          :items="themes"
          :label="$t('settings.appearance.theme')"
          @update:model-value="pickTheme"
        />
      </div>
    </SettingRow>
    <div class="space-y-4 px-5 py-4">
      <div>
        <p class="text-sm font-medium">{{ $t('settings.appearance.layout') }}</p>
        <p class="text-muted-foreground mt-0.5 text-sm">
          {{ $t('settings.appearance.layoutDesc') }}
        </p>
      </div>
      <ChoiceGroup
        v-model="layout"
        cards
        :items="layouts"
        :label="$t('settings.appearance.layout')"
      >
        <template #media="{ item }"><LayoutThumb :variant="item.value" /></template>
      </ChoiceGroup>
    </div>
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
