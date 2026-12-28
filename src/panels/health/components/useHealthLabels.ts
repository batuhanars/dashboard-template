import { formatDecimal, formatNumber } from '@/lib/format'
import type { LabTest } from '../labs'
import type { Drug, PrescriptionItem } from '../prescriptions'
import { useHealthStore } from '../store'

/** Birden çok sayfada aynı yazılan adlar ve değerler. */
export function useHealthLabels() {
  const { t } = useI18n()
  const store = useHealthStore()

  const doctorName = (id: string) => t('health.doctor', { name: store.findDoctor(id)?.name ?? '—' })
  const patientName = (id: string) => store.findPatient(id)?.name ?? '—'
  const drugName = (id: string) => store.findDrug(id)?.name ?? '—'

  const valueText = (test: LabTest, value: number) => formatDecimal(value, test.digits)
  /** Normal aralık: `70–100`, `en çok 200` ya da `en az 40` */
  function referenceText({ low, high }: LabTest): string {
    if (low === null) return t('health.lab.atMost', { value: formatNumber(high ?? 0) })
    if (high === null) return t('health.lab.atLeast', { value: formatNumber(low) })
    return `${formatNumber(low)}–${formatNumber(high)}`
  }
  /** `Günde 2 × 1 tablet` */
  function dosageText({ timesPerDay, dose }: PrescriptionItem, unit?: Drug['unit']): string {
    return t('health.drug.dosage', {
      times: timesPerDay,
      dose,
      unit: unit ? t(`health.unit.${unit}`) : '',
    })
  }

  return { doctorName, patientName, drugName, valueText, referenceText, dosageText }
}
