import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { RouterLink } from 'vue-router'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { formatDateTime } from '@/lib/format'
import { labStateTone, type LabSummary } from '../labs'
import LabLevelBadge from './LabLevelBadge.vue'
import { useHealthLabels } from './useHealthLabels'

export function useLabColumns() {
  const { t } = useI18n()
  const { doctorName, patientName } = useHealthLabels()
  const text = (value: string) => h('span', { class: 'text-muted-foreground tabular-nums' }, value)

  return computed<ColumnDef<LabSummary, unknown>[]>(() => [
    {
      id: 'patient',
      accessorFn: ({ patientId }) => patientName(patientId),
      header: () => t('health.field.patient'),
      cell: ({ row: { original } }) =>
        h('div', [
          h(
            RouterLink,
            {
              to: { name: 'health-lab', params: { id: original.id } },
              class: 'text-primary font-semibold hover:underline',
            },
            () => patientName(original.patientId),
          ),
          h('p', { class: 'text-muted-foreground text-xs tabular-nums' }, original.no),
        ]),
    },
    {
      id: 'panel',
      header: () => t('health.field.panel'),
      enableSorting: false,
      cell: ({ row }) => t(`health.panel.${row.original.panel}`),
    },
    {
      id: 'doctor',
      header: () => t('health.field.orderedBy'),
      enableSorting: false,
      cell: ({ row }) => text(doctorName(row.original.doctorId)),
    },
    {
      id: 'orderedAt',
      accessorFn: ({ orderedAt }) => orderedAt,
      header: () => t('health.field.orderedAt'),
      cell: ({ row }) => text(formatDateTime(row.original.orderedAt)),
    },
    {
      id: 'result',
      accessorFn: ({ abnormal }) => abnormal.length,
      header: () => t('health.field.result'),
      cell: ({ row }) => h(LabLevelBadge, { lab: row.original }),
    },
    {
      id: 'state',
      header: () => t('health.field.state'),
      enableSorting: false,
      cell: ({ row: { original } }) =>
        h(StatusBadge, { tone: labStateTone[original.state] }, () =>
          t(`health.labState.${original.state}`),
        ),
    },
  ])
}
