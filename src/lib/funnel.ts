export interface FunnelStage {
  count: number
  /** İlk basamağa oranı, yüzde */
  share: number
  /** Sonraki basamağa geçmeyenler; son basamakta yoktur */
  lost: number | null
  lostShare: number | null
}

const shareOf = (part: number, total: number) => (total ? (part / total) * 100 : 0)

/** Basamaklara ulaşan sayılardan oranları ve kayıpları çıkarır. */
export function funnelStages(counts: readonly number[]): FunnelStage[] {
  return counts.map((count, i) => {
    const next = counts[i + 1]
    return {
      count,
      share: shareOf(count, counts[0] ?? 0),
      lost: next === undefined ? null : count - next,
      lostShare: next === undefined ? null : shareOf(count - next, count),
    }
  })
}
