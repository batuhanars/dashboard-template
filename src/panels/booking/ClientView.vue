<script setup lang="ts">
import { CalendarPlus, Pencil, UserX } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { formatDate, formatNumber } from '@/lib/format'
import { sumBy } from '@/lib/period'
import { isOpen } from './appointments'
import { segmentTone, type ClientDraft } from './clients'
import AppointmentSheet from './components/AppointmentSheet.vue'
import ClientAppointments from './components/ClientAppointments.vue'
import ClientContact from './components/ClientContact.vue'
import ClientKpis from './components/ClientKpis.vue'
import ClientSheet from './components/ClientSheet.vue'
import { useAppointmentEditor } from './components/useAppointmentEditor'
import { useBookingStore } from './store'

const HISTORY_COUNT = 8

const { t } = useI18n()
const route = useRoute()
const store = useBookingStore()
const editor = useAppointmentEditor()
const editing = ref(false)

const client = computed(() => store.clientSummaries.find(({ id }) => id === route.params.id))
const upcoming = computed(() => (client.value?.appointments ?? []).filter(isOpen).reverse())
const history = computed(() => (client.value?.appointments ?? []).filter((item) => !isOpen(item)))
const services = computed(() =>
  sumBy(
    history.value
      .filter(({ status }) => status === 'done')
      .map(({ serviceId }) => [serviceId, 1] as const),
  ).map((item) => ({ ...item, name: t(`booking.service.${item.id}`) })),
)

function save(draft: ClientDraft) {
  if (!client.value) return
  store.updateClient(client.value.id, draft)
  editing.value = false
  toast.success(t('booking.toast.clientUpdated'))
}
</script>

<template>
  <div v-if="client" class="space-y-5">
    <header>
      <BackLink to="booking-clients">{{ $t('booking.client.back') }}</BackLink>
      <div class="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div class="flex flex-wrap items-center gap-2.5">
            <h1 class="text-xl font-bold tracking-tight">{{ client.name }}</h1>
            <StatusBadge :tone="segmentTone[client.segment]">
              {{ $t(`booking.segment.${client.segment}`) }}
            </StatusBadge>
          </div>
          <p class="text-muted-foreground mt-0.5 text-sm">
            {{
              client.first
                ? $t('booking.client.since', { date: formatDate(client.first) })
                : $t('booking.client.noAppointments')
            }}
          </p>
        </div>
        <div class="flex gap-2">
          <Button variant="outline" @click="editing = true">
            <Pencil />{{ $t('booking.action.edit') }}
          </Button>
          <Button @click="editor.createFor(client.id)">
            <CalendarPlus />{{ $t('booking.form.new') }}
          </Button>
        </div>
      </div>
    </header>
    <ClientKpis :key="client.id" :client="client" />
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div class="min-w-0 space-y-5">
        <ClientAppointments
          :title="$t('booking.client.upcoming')"
          :items="upcoming"
          :empty-text="$t('booking.overview.noUpcoming')"
          @edit="editor.edit"
        />
        <ClientAppointments
          :title="$t('booking.client.history')"
          :items="history.slice(0, HISTORY_COUNT)"
          :empty-text="$t('booking.client.noHistory')"
          @edit="editor.edit"
        >
          <template v-if="history.length > HISTORY_COUNT" #actions>
            <RouterLink
              :to="{ name: 'booking-appointments', query: { status: 'all', q: client.name } }"
              class="text-primary text-xs font-medium hover:underline"
            >
              {{ $t('booking.overview.all') }}
            </RouterLink>
          </template>
        </ClientAppointments>
      </div>
      <div class="space-y-5">
        <ClientContact :client="client" />
        <RankedList
          v-if="services.length"
          :title="$t('booking.client.services')"
          :items="services"
          :format="(value) => $t('booking.client.times', { count: formatNumber(value) })"
        />
      </div>
    </div>
    <AppointmentSheet :editor="editor" />
    <ClientSheet v-model:open="editing" :initial="client" @save="save" />
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="UserX"
      :title="$t('booking.client.notFound')"
      :description="$t('booking.client.notFoundDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'booking-clients' }">{{ $t('booking.client.back') }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
