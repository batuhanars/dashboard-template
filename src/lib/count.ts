/** Aynı anahtarı verenleri sayar, çoktan aza sıralar. */
export function countBy<T, K extends string | number>(
  items: readonly T[],
  keyOf: (item: T) => K,
): { id: K; value: number }[] {
  const counts = new Map<K, number>()
  for (const item of items) {
    const key = keyOf(item)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return [...counts].map(([id, value]) => ({ id, value })).sort((a, b) => b.value - a.value)
}
