import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { RouterLink } from 'vue-router'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { formatDate, formatNumber } from '@/lib/format'
import type { PatientSummary } from '../patients'
import { useHealthLabels } from './useHealthLabels'

export function usePatientColumns() {
  const { t } = useI18n()
  const { doctorName } = useHealthLabels()
  const text = (value: string) => h('span', { class: 'text-muted-foreground tabular-nums' }, value)

  return computed<ColumnDef<PatientSummary, unknown>[]>(() => [
    {
      id: 'name',
      accessorFn: ({ name }) => name,
      header: () => t('health.field.patient'),
      cell: ({ row: { original } }) =>
        h('div', [
          h(
            RouterLink,
            {
              to: { name: 'health-patient', params: { id: original.id } },
              class: 'text-primary font-semibold hover:underline',
            },
            () => original.name,
          ),
          h('p', { class: 'text-muted-foreground text-xs tabular-nums' }, original.phone),
        ]),
    },
    {
      id: 'age',
      accessorFn: ({ age }) => age,
      header: () => t('health.field.age'),
      cell: ({ row: { original } }) =>
        text(`${formatNumber(original.age)} · ${t(`health.sex.${original.sex}`)}`),
    },
    {
      id: 'tags',
      header: () => t('health.field.warnings'),
      enableSorting: false,
      cell: ({ row: { original } }) => {
        const { allergies, conditions } = original
        if (!allergies.length && !conditions.length) return text('—')
        return h('div', { class: 'flex flex-wrap gap-1 max-sm:justify-end' }, [
          ...allergies.map((id) =>
            h(StatusBadge, { key: id, tone: 'danger' }, () => t(`health.allergy.${id}`)),
          ),
          ...conditions.map((id) =>
            h(StatusBadge, { key: id, tone: 'info' }, () => t(`health.condition.${id}`)),
          ),
        ])
      },
    },
    {
      id: 'visits',
      accessorFn: ({ visits }) => visits.length,
      header: () => t('health.field.visits'),
      cell: ({ row }) => text(formatNumber(row.original.visits.length)),
    },
    {
      id: 'last',
      accessorFn: ({ last }) => last?.arrivedAt,
      header: () => t('health.field.lastVisit'),
      cell: ({ row }) => {
        const { last } = row.original
        if (!last) return text('—')
        return h('div', [
          h('p', { class: 'tabular-nums' }, formatDate(last.day)),
          h('p', { class: 'text-muted-foreground text-xs' }, doctorName(last.doctorId)),
        ])
      },
    },
  ])
}
