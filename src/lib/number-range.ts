export interface NumberRange {
  min: number
  max: number
}

const RANGE = /^(\d{1,12})-(\d{1,12})$/
/** Kaydırıcının en büyük basamağı bu kadar parçaya bölünür. */
const STEPS_PER_DIGIT = 20

/** Adresteki `500-2000` yazımı; anlaşılmıyorsa null. */
export function parseNumberRange(text: string): NumberRange | null {
  const [, min, max] = RANGE.exec(text) ?? []
  if (!min || !max || Number(min) > Number(max)) return null
  return { min: Number(min), max: Number(max) }
}
export const numberRangeText = (range: NumberRange | null) =>
  range ? `${range.min}-${range.max}` : ''

export const inNumberRange = (value: number, range: NumberRange | null) =>
  !range || (value >= range.min && value <= range.max)

/** Değerleri kapsayan, yuvarlak sayılı kaydırıcı sınırları. */
export function sliderBounds(values: readonly number[]) {
  const highest = Math.max(1, ...values)
  const step = Math.max(1, 10 ** Math.floor(Math.log10(highest)) / STEPS_PER_DIGIT)
  return { min: 0, max: Math.ceil(highest / step) * step, step }
}
