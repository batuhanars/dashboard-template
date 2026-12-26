<script setup lang="ts">
import CalendarCategories from './components/CalendarCategories.vue'
import CalendarEditor from './components/CalendarEditor.vue'
import CalendarUpcoming from './components/CalendarUpcoming.vue'
import UiKitPage from './components/UiKitPage.vue'
import { useCalendarPage } from './components/useCalendarPage'

const page = useCalendarPage()
const { view, today, anchor, days, agendaDays, itemsByDay, periodLabel } = page
const { editorOpen, editingId, draft } = page
const { now } = storeToRefs(useCalendarStore())

const isWide = useMediaQuery('(min-width: 768px)')
// Dar ekranda yedi sütun sığmaz: ay ve hafta günlük listeye döner
const showAgenda = computed(() => !isWide.value && view.value !== 'day')
</script>

<template>
  <UiKitPage :title="$t('nav.uiKitCalendar')" :description="$t('uiKit.calendar.description')">
    <div class="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_18rem]">
      <PanelCard flush content-class="overflow-hidden rounded-xl">
        <CalendarToolbar
          v-model:view="view"
          :label="periodLabel"
          :create-label="$t('uiKit.calendar.new')"
          @shift="page.shift"
          @today="page.goToday"
          @create="page.createAt(anchor)"
        />
        <CalendarAgenda
          v-if="showAgenda"
          :days="agendaDays"
          :today="today"
          :items-by-day="itemsByDay"
          @edit="page.edit"
        />
        <CalendarMonth
          v-else-if="view === 'month'"
          :days="days"
          :anchor="anchor"
          :today="today"
          :items-by-day="itemsByDay"
          @create="page.createAt"
          @edit="page.edit"
          @move="page.move"
          @open-day="page.openDay"
        />
        <CalendarTimeGrid
          v-else
          :days="days"
          :today="today"
          :now="now"
          :items-by-day="itemsByDay"
          @create="page.createAt"
          @edit="page.edit"
          @move="page.move"
          @open-day="page.openDay"
        />
      </PanelCard>
      <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
        <CalendarUpcoming :today="today" @edit="page.edit" />
        <CalendarCategories class="self-start" />
      </div>
    </div>
    <CalendarEditor
      v-model:open="editorOpen"
      :draft="draft"
      :editing="editingId !== null"
      @save="page.save"
      @remove="page.remove"
    />
  </UiKitPage>
</template>
