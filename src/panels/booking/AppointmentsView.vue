<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import AppointmentSheet from './components/AppointmentSheet.vue'
import { useAppointmentColumns } from './components/useAppointmentColumns'
import { useAppointmentEditor } from './components/useAppointmentEditor'
import { useAppointmentsPage } from './components/useAppointmentsPage'
import { useBookingStore } from './store'

const { t } = useI18n()
const { status, specialistId, range, search, sorting, pageIndex, counts, pageCount, rows } =
  useAppointmentsPage()
const editor = useAppointmentEditor()
const columns = useAppointmentColumns(editor.edit)

const tabs = computed(() =>
  counts.value.map((item) => ({
    ...item,
    label:
      item.value === 'all'
        ? t('common.all')
        : t(item.value === 'upcoming' ? 'booking.list.upcoming' : `booking.status.${item.value}`),
  })),
)
const specialists = useBookingStore().specialists.map(({ id, name }) => ({
  value: id,
  label: name,
}))
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('booking.nav.appointments') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('booking.list.subtitle') }}</p>
      </div>
      <Button @click="editor.create()"><Plus />{{ $t('booking.form.new') }}</Button>
    </div>
    <FolderTabs v-model="status" :items="tabs">
      <DataTable
        :columns="columns"
        :data="rows"
        :page-count="pageCount"
        :page-index="pageIndex"
        :initial-filter="search"
        @update:global-filter="search = $event"
        @update:sorting="sorting = $event"
        @update:pagination="pageIndex = $event.pageIndex"
      >
        <template #toolbar>
          <SearchSelect
            v-model="specialistId"
            :items="specialists"
            clearable
            class="w-full sm:ml-auto sm:w-48"
            :placeholder="$t('booking.calendar.allSpecialists')"
          />
          <DateRangePicker
            v-model="range"
            clearable
            class="w-full sm:w-64"
            align="end"
            :placeholder="$t('booking.list.anyDate')"
          />
        </template>
      </DataTable>
    </FolderTabs>
    <AppointmentSheet :editor="editor" />
  </div>
</template>
