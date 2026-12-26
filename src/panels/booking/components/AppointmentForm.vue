<script setup lang="ts">
import { formatCurrency } from '@/lib/format'
import { toDateKey } from '@/lib/calendar'
import { APPOINTMENT_STATUSES, type AppointmentDraft } from '../appointments'
import { useBookingStore } from '../store'
import { useAppointmentForm } from './useAppointmentForm'

const props = defineProps<{ initial: AppointmentDraft; editingId?: string }>()
const emit = defineEmits<{ save: [draft: AppointmentDraft]; cancel: [] }>()

const store = useBookingStore()
const { fields, errors, minutes, services, specialists, starts, isOff, submit } =
  useAppointmentForm(props, (draft) => emit('save', draft))
const { clientId, specialistId, serviceId, date, start, status, note } = fields

const clients = computed(() =>
  store.clients.map(({ id, name, phone }) => ({ value: id, label: name, hint: phone.slice(-5) })),
)
/** Yeni randevu geçmişe açılmaz; eski randevunun kendi günü seçili kalabilir. */
const today = toDateKey(store.now)
const minDate = props.editingId && props.initial.date < today ? props.initial.date : today
</script>

<template>
  <form class="min-h-0 flex-1 overflow-y-auto" novalidate @submit.prevent="submit">
    <div class="space-y-4 px-4 pb-2">
      <div class="space-y-1.5">
        <Label for="appointment-client">{{ $t('booking.field.client') }}</Label>
        <SearchSelect
          id="appointment-client"
          v-model="clientId"
          :items="clients"
          :invalid="!!errors.clientId"
          :placeholder="$t('booking.form.pickClient')"
        />
        <p v-if="errors.clientId" class="text-destructive text-xs">{{ errors.clientId }}</p>
      </div>
      <div class="space-y-1.5">
        <Label for="appointment-specialist">{{ $t('booking.field.specialist') }}</Label>
        <Select v-model="specialistId">
          <SelectTrigger id="appointment-specialist" class="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem v-for="item in specialists" :key="item.id" :value="item.id">
              {{ item.name }} · {{ $t(`booking.role.${item.role}`) }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div class="space-y-1.5">
        <Label for="appointment-service">{{ $t('booking.field.service') }}</Label>
        <Select v-model="serviceId">
          <SelectTrigger id="appointment-service" class="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem v-for="item in services" :key="item.id" :value="item.id">
              {{ $t(`booking.service.${item.id}`) }} ·
              {{ $t('booking.minutes', { count: item.minutes }) }} ·
              {{ formatCurrency(item.price) }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div class="space-y-1.5">
        <Label for="appointment-date">{{ $t('booking.field.date') }}</Label>
        <DatePicker id="appointment-date" v-model="date" :min="minDate" class="w-full" />
      </div>
      <fieldset class="space-y-1.5">
        <legend class="mb-1.5 text-sm leading-none font-medium">
          {{ $t('booking.field.start') }}
        </legend>
        <div v-if="starts.length" class="grid grid-cols-5 gap-1.5">
          <button
            v-for="time in starts"
            :key="time"
            type="button"
            :aria-pressed="start === time"
            class="focus-visible:ring-ring/50 rounded-md border py-1.5 text-xs font-medium tabular-nums transition-colors outline-none focus-visible:ring-3"
            :class="
              start === time
                ? 'border-primary bg-primary text-primary-foreground'
                : 'hover:border-primary/50 hover:bg-primary/5'
            "
            @click="start = time"
          >
            {{ time }}
          </button>
        </div>
        <p v-else class="text-muted-foreground rounded-md border border-dashed p-3 text-xs">
          {{ $t(isOff ? 'booking.form.dayOff' : 'booking.form.full') }}
        </p>
        <p v-if="errors.start" class="text-destructive text-xs">{{ errors.start }}</p>
        <p v-else-if="starts.length" class="text-muted-foreground text-xs">
          {{ $t('booking.form.startHint', { count: minutes }) }}
        </p>
      </fieldset>
      <div v-if="editingId" class="space-y-1.5">
        <Label for="appointment-status">{{ $t('booking.field.status') }}</Label>
        <Select v-model="status">
          <SelectTrigger id="appointment-status" class="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem v-for="item in APPOINTMENT_STATUSES" :key="item" :value="item">
              {{ $t(`booking.status.${item}`) }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div class="space-y-1.5">
        <Label for="appointment-note">{{ $t('booking.field.note') }}</Label>
        <TextArea id="appointment-note" v-model="note" rows="3" />
      </div>
    </div>
    <div class="flex justify-end gap-2 p-4">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t('common.save') }}</Button>
    </div>
  </form>
</template>
