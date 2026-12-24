/** Değerleri eşit kalabalıkta gruplara ayıran üst sınırlar (son grup hariç). */
export function quantileThresholds(values: number[], groupCount: number): number[] {
  const sorted = [...values].sort((a, b) => a - b)
  if (!sorted.length) return []
  return Array.from({ length: groupCount - 1 }, (_, i) => {
    const index = Math.ceil(((i + 1) * sorted.length) / groupCount) - 1
    return sorted[index] ?? 0
  })
}

export function groupIndex(value: number, thresholds: number[]): number {
  const index = thresholds.findIndex((limit) => value <= limit)
  return index === -1 ? thresholds.length : index
}
