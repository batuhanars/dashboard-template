import type { Doctor } from '../clinic'
import type { LabPanel, LabTest } from '../labs'
import type { Allergy } from '../patients'
import type { Drug, DrugUnit } from '../prescriptions'

export const doctors: Doctor[] = [
  { id: 'nilufer', name: 'Nilüfer Arat', branch: 'internal', room: 101 },
  { id: 'hakan', name: 'Hakan Sipahi', branch: 'internal', room: 102 },
  { id: 'aylin', name: 'Aylin Toprak', branch: 'cardiology', room: 201 },
  { id: 'cem', name: 'Cem Varol', branch: 'pediatrics', room: 103 },
  { id: 'esra', name: 'Esra Güner', branch: 'eye', room: 202 },
]

type DrugRow = [id: string, name: string, category: string, unit: DrugUnit, allergens?: Allergy[]]

/** Adlar uydurmadır; gerçek projede onaylı ilaç veri tabanı bağlanır. */
const DRUGS: DrugRow[] = [
  ['penicillin', 'Örneksilin 1000 mg', 'antibiotic', 'tablet', ['penicillin']],
  ['macrolide', 'Örnekmisin 500 mg', 'antibiotic', 'tablet'],
  ['sulfa', 'Örneksülfa 800 mg', 'antibiotic', 'tablet', ['sulfa']],
  ['nsaid', 'Örnekprofen 400 mg', 'painkiller', 'tablet', ['painkiller']],
  ['paracetamol', 'Örnekparol 500 mg', 'painkiller', 'tablet'],
  ['syrup', 'Örnekparol Şurup', 'painkiller', 'spoon'],
  ['pressure', 'Örnektansin 5 mg', 'pressure', 'tablet'],
  ['diabetes', 'Örnekformin 850 mg', 'diabetes', 'tablet'],
  ['cholesterol', 'Örnekstatin 20 mg', 'cholesterol', 'tablet'],
  ['thyroid', 'Örnektiroks 50 mcg', 'thyroid', 'tablet'],
  ['asthma', 'Örneksolun Sprey', 'asthma', 'puff'],
  ['allergy', 'Örneklerjin 10 mg', 'allergy', 'tablet'],
  ['stomach', 'Örnekprazol 20 mg', 'stomach', 'tablet'],
  ['eye', 'Örnekgöz Damla', 'eye', 'drop'],
  ['vitamin', 'Örnekvit D3 Damla', 'vitamin', 'drop'],
]

export const drugs: Drug[] = DRUGS.map(([id, name, category, unit, allergens = []]) => ({
  id,
  name,
  category,
  unit,
  allergens,
}))

type TestRow = [
  id: string,
  unit: string,
  low: number | null,
  high: number | null,
  criticalLow: number | null,
  criticalHigh: number | null,
  digits: number,
]

/** Normal aralıklar gösterim içindir; laboratuvara, yaşa ve cinsiyete göre değişir. */
const TESTS: Record<LabPanel, TestRow[]> = {
  blood: [
    ['hemoglobin', 'g/dL', 12, 16, 7, 20, 1],
    ['hematocrit', '%', 36, 48, 20, 60, 1],
    ['leukocyte', '10³/µL', 4, 10, 2, 30, 1],
    ['platelet', '10³/µL', 150, 400, 50, 1000, 0],
  ],
  metabolic: [
    ['glucose', 'mg/dL', 70, 100, 50, 400, 0],
    ['hba1c', '%', 4, 5.7, null, null, 1],
    ['creatinine', 'mg/dL', 0.6, 1.2, null, 4, 2],
    ['potassium', 'mmol/L', 3.5, 5.1, 2.8, 6.2, 1],
  ],
  lipid: [
    ['cholesterol', 'mg/dL', null, 200, null, null, 0],
    ['ldl', 'mg/dL', null, 130, null, null, 0],
    ['hdl', 'mg/dL', 40, null, null, null, 0],
    ['triglyceride', 'mg/dL', null, 150, null, 1000, 0],
  ],
  thyroid: [
    ['tsh', 'mIU/L', 0.4, 4, null, null, 2],
    ['freeT4', 'ng/dL', 0.9, 1.7, null, null, 2],
    ['b12', 'pg/mL', 200, 900, null, null, 0],
    ['vitaminD', 'ng/mL', 20, 50, null, 150, 0],
  ],
}

const toTests = (rows: TestRow[]): LabTest[] =>
  rows.map(([id, unit, low, high, criticalLow, criticalHigh, digits]) => ({
    id,
    unit,
    low,
    high,
    criticalLow,
    criticalHigh,
    digits,
  }))

export const labTests: Record<LabPanel, LabTest[]> = {
  blood: toTests(TESTS.blood),
  metabolic: toTests(TESTS.metabolic),
  lipid: toTests(TESTS.lipid),
  thyroid: toTests(TESTS.thyroid),
}
