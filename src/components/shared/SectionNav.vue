<script setup lang="ts">
/** Bölüm bu kadar yaklaşınca "içindeyiz" sayılır. */
const OFFSET = 96
const CLICK_LOCK_MS = 800

/** Uzun sayfada bölüm listesi: kaydırdıkça bulunulan bölüm işaretlenir. */
const props = defineProps<{
  items: readonly { id: string; label: string }[]
  label: string
  /** Kaydırılan alan; verilmezse sayfanın ana alanı. */
  container?: HTMLElement | null
}>()

const current = ref<string | undefined>(props.items[0]?.id)
const scroller = () => props.container ?? document.querySelector('main')

/** Tıklayınca seçilen bölüm, kaydırma bitene kadar işaretli kalır. */
const isLocked = refAutoReset(false, CLICK_LOCK_MS)

function follow() {
  const root = scroller()
  if (isLocked.value || !root) return
  const isAtEnd = root.scrollTop > 0 && root.scrollTop + root.clientHeight >= root.scrollHeight - 2
  const top = root.getBoundingClientRect().top + OFFSET
  const passed = props.items.filter(({ id }) => {
    const section = document.getElementById(id)
    return section && section.getBoundingClientRect().top <= top
  })
  current.value = (isAtEnd ? props.items.at(-1) : (passed.at(-1) ?? props.items[0]))?.id
}
function show(id: string) {
  isLocked.value = true
  current.value = id
  const root = scroller()
  const section = document.getElementById(id)
  if (!root || !section) return
  const gap = Number.parseFloat(getComputedStyle(root).paddingTop) || 0
  const top = section.getBoundingClientRect().top - root.getBoundingClientRect().top - gap
  const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches
  root.scrollBy({ top, behavior: isCalm ? 'auto' : 'smooth' })
}
onMounted(follow)
useEventListener(document, 'scroll', follow, { capture: true, passive: true })
</script>

<template>
  <nav :aria-label="label">
    <ul class="border-l text-sm">
      <li v-for="item in items" :key="item.id">
        <button
          type="button"
          class="focus-visible:ring-ring/50 -ml-px w-full border-l-2 py-1 pl-3 text-left transition-colors outline-none focus-visible:ring-3"
          :class="
            item.id === current
              ? 'border-primary text-primary font-medium'
              : 'text-muted-foreground hover:text-foreground border-transparent'
          "
          :aria-current="item.id === current || undefined"
          @click="show(item.id)"
        >
          {{ item.label }}
        </button>
      </li>
    </ul>
  </nav>
</template>
