import type { MaybeRefOrGetter } from 'vue'

const DEFAULT_DURATION_MS = 1100

/** Mount'ta ve hedef her değiştiğinde 0'dan hedefe sayar. */
export function useCountUp(target: MaybeRefOrGetter<number>, durationMs = DEFAULT_DURATION_MS) {
  const reducedMotion = usePreferredReducedMotion()
  const current = ref(0)
  let frame = 0

  function play(): void {
    cancelAnimationFrame(frame)
    const to = toValue(target)
    if (reducedMotion.value === 'reduce') {
      current.value = to
      return
    }

    current.value = 0
    let startedAt: number | undefined
    const step = (now: number) => {
      startedAt ??= now
      const progress = Math.min((now - startedAt) / durationMs, 1)
      current.value = progress < 1 ? to * (1 - (1 - progress) ** 4) : to
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  }

  watch(() => toValue(target), play)
  onMounted(play)
  onBeforeUnmount(() => cancelAnimationFrame(frame))

  return current
}
