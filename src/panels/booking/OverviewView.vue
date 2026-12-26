<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import AppointmentSheet from './components/AppointmentSheet.vue'
import OverviewBusyHours from './components/OverviewBusyHours.vue'
import OverviewKpis from './components/OverviewKpis.vue'
import OverviewLoads from './components/OverviewLoads.vue'
import OverviewPending from './components/OverviewPending.vue'
import OverviewUpcoming from './components/OverviewUpcoming.vue'
import { useAppointmentEditor } from './components/useAppointmentEditor'
import { useBookingOverview } from './components/useBookingOverview'

const { locale } = useI18n()
const overview = useBookingOverview()
const { now } = overview
const editor = useAppointmentEditor()

const todayLabel = computed(() =>
  new Intl.DateTimeFormat(locale.value, { day: 'numeric', month: 'long', weekday: 'long' }).format(
    now.value,
  ),
)
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('booking.overview.title') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ todayLabel }}</p>
      </div>
      <Button @click="editor.create()"><Plus />{{ $t('booking.form.new') }}</Button>
    </div>

    <OverviewKpis :overview="overview" />
    <div class="grid items-start gap-5 xl:grid-cols-3">
      <OverviewUpcoming class="xl:col-span-2" :overview="overview" @edit="editor.edit" />
      <OverviewPending :overview="overview" @edit="editor.edit" />
    </div>
    <div class="grid items-start gap-5 xl:grid-cols-3">
      <OverviewBusyHours class="xl:col-span-2" :overview="overview" />
      <OverviewLoads :overview="overview" />
    </div>
    <AppointmentSheet :editor="editor" />
  </div>
</template>
