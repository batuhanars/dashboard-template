import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { RouterLink } from 'vue-router'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Appointment } from '../appointments'
import { useBookingStore } from '../store'
import AppointmentActions from './AppointmentActions.vue'
import AppointmentStatusBadge from './AppointmentStatusBadge.vue'

export function useAppointmentColumns(onEdit: (id: string) => void) {
  const { t } = useI18n()
  const { specialists } = useBookingStore()
  const names = new Map(specialists.map(({ id, name }) => [id, name]))
  const hint = (value: string) =>
    h('p', { class: 'text-muted-foreground text-xs tabular-nums' }, value)

  return computed<ColumnDef<Appointment, unknown>[]>(() => [
    {
      id: 'date',
      accessorFn: ({ date }) => date,
      header: () => t('booking.field.date'),
      cell: ({ row: { original } }) =>
        h('div', [
          h('p', { class: 'font-medium tabular-nums' }, formatDate(original.date)),
          hint(`${original.start}–${original.end}`),
        ]),
    },
    {
      id: 'client',
      accessorFn: ({ client }) => client.name,
      header: () => t('booking.field.client'),
      cell: ({ row }) => {
        const { id, name, phone } = row.original.client
        return h('div', [
          h(
            RouterLink,
            {
              to: { name: 'booking-client', params: { id } },
              class: 'text-primary font-semibold hover:underline',
            },
            () => name,
          ),
          hint(phone),
        ])
      },
    },
    {
      id: 'service',
      header: () => t('booking.field.service'),
      enableSorting: false,
      cell: ({ row: { original } }) =>
        h('div', [
          h('p', t(`booking.service.${original.serviceId}`)),
          hint(names.get(original.specialistId) ?? ''),
        ]),
    },
    {
      id: 'price',
      accessorFn: ({ price }) => price,
      header: () => t('booking.field.price'),
      cell: ({ row }) =>
        h('span', { class: 'font-medium tabular-nums' }, formatCurrency(row.original.price)),
    },
    {
      id: 'status',
      header: () => t('booking.field.status'),
      enableSorting: false,
      cell: ({ row }) => h(AppointmentStatusBadge, { status: row.original.status }),
    },
    {
      id: 'actions',
      header: () => h('span', { class: 'sr-only' }, t('common.actions')),
      enableSorting: false,
      cell: ({ row }) => h(AppointmentActions, { appointment: row.original, onEdit }),
    },
  ])
}
