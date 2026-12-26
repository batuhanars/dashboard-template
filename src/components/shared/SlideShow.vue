<script setup lang="ts" generic="T extends { id: string }">
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

/** Yana kayan slaytlar: parmakla, ok düğmeleriyle ya da noktalarla gezilir. */
const props = defineProps<{ slides: readonly T[]; label: string }>()
defineSlots<{ default: (scope: { slide: T; index: number }) => unknown }>()

const track = useTemplateRef<HTMLElement>('track')
const current = ref(0)

function follow() {
  const el = track.value
  if (el?.clientWidth) current.value = Math.round(el.scrollLeft / el.clientWidth)
}
function show(index: number) {
  const el = track.value
  if (!el) return
  const count = props.slides.length
  // Sondan ileri gidince başa döner
  el.scrollTo({ left: ((index + count) % count) * el.clientWidth })
}
</script>

<template>
  <section class="group relative" :aria-label="label" aria-roledescription="carousel">
    <div
      ref="track"
      tabindex="0"
      class="focus-visible:ring-ring/50 flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto scroll-smooth rounded-lg outline-none focus-visible:ring-3 motion-reduce:scroll-auto [&::-webkit-scrollbar]:hidden"
      @scroll.passive="follow"
    >
      <div
        v-for="(slide, index) in slides"
        :key="slide.id"
        role="group"
        :aria-label="`${index + 1} / ${slides.length}`"
        class="w-full shrink-0 snap-center"
      >
        <slot :slide="slide" :index="index" />
      </div>
    </div>
    <Button
      v-for="side in [-1, 1]"
      :key="side"
      type="button"
      variant="outline"
      size="icon-sm"
      class="bg-background dark:bg-background absolute top-1/2 -translate-y-1/2 rounded-full"
      :class="side < 0 ? 'left-3' : 'right-3'"
      :aria-label="$t(side < 0 ? 'common.previousSlide' : 'common.nextSlide')"
      @click="show(current + side)"
    >
      <component :is="side < 0 ? ChevronLeft : ChevronRight" />
    </Button>
    <div class="mt-2 flex justify-center">
      <button
        v-for="(slide, index) in slides"
        :key="slide.id"
        type="button"
        class="group/dot focus-visible:ring-ring/50 rounded p-1.5 outline-none focus-visible:ring-3"
        :aria-label="`${index + 1} / ${slides.length}`"
        :aria-current="index === current || undefined"
        @click="show(index)"
      >
        <span
          class="block h-1.5 rounded-full transition-all"
          :class="index === current ? 'bg-primary w-5' : 'bg-muted-foreground/30 w-1.5'"
        />
      </button>
    </div>
  </section>
</template>
