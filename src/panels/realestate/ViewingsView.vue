<script setup lang="ts">
import { CalendarCheck, CalendarPlus } from 'lucide-vue-next'
import dayjs from 'dayjs'
import ViewingRow from './components/ViewingRow.vue'
import ViewingSheet from './components/ViewingSheet.vue'
import { useChoices } from './components/useChoices'
import { useViewingEditor } from './components/useViewingEditor'
import { useViewingsPage } from './components/useViewingsPage'
import { useRealEstateStore } from './store'

const { t, locale } = useI18n()
const store = useRealEstateStore()
const editor = useViewingEditor()
const { agents } = useChoices()
const { filter, agent, days, counts } = useViewingsPage()

const tabs = computed(() =>
  counts.value.map((item) => ({ ...item, label: t(`realestate.viewing.tab.${item.value}`) })),
)
/** Bugün ve yarın adıyla, diğer günler "28 Aralık Pazartesi" gibi */
function dayLabel(date: string): string {
  const diff = dayjs(date).diff(dayjs(store.now).startOf('day'), 'day')
  const text = dayjs(date).locale(locale.value).format('D MMMM dddd')
  if (diff === 0) return `${t('realestate.viewing.today')} · ${text}`
  return diff === 1 ? `${t('realestate.viewing.tomorrow')} · ${text}` : text
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('realestate.nav.viewings') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('realestate.viewing.subtitle') }}</p>
      </div>
      <Button @click="editor.create()"><CalendarPlus />{{ $t('realestate.viewing.plan') }}</Button>
    </div>
    <FolderTabs v-model="filter" :items="tabs">
      <PanelCard flush>
        <div class="flex border-b px-4 py-3">
          <Select v-model="agent">
            <SelectTrigger class="w-full sm:w-52" :aria-label="$t('realestate.agent')">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{{ $t('realestate.viewing.allAgents') }}</SelectItem>
              <SelectItem v-for="item in agents" :key="item.value" :value="item.value">
                {{ item.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <section v-for="{ date, viewings } in days" :key="date">
          <h2 class="bg-muted/40 text-muted-foreground border-b px-5 py-2 text-xs font-semibold">
            {{ dayLabel(date) }}
          </h2>
          <ul class="divide-border/60 divide-y border-b">
            <ViewingRow
              v-for="viewing in viewings"
              :key="viewing.id"
              :viewing="viewing"
              @reschedule="editor.reschedule(viewing)"
            />
          </ul>
        </section>
        <EmptyState
          v-if="!days.length"
          :icon="CalendarCheck"
          :title="$t(`realestate.viewing.empty.${filter}`)"
        />
      </PanelCard>
    </FolderTabs>
    <ViewingSheet :editor="editor" />
  </div>
</template>
