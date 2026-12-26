<script setup lang="ts">
import { formatNumber } from '@/lib/format'
import { groupIndex, quantileThresholds } from '@/lib/quantiles'
import type { TurkeyProvince } from '@/lib/turkey-provinces'
import { TURKEY_VIEW_BOX, turkeyProvinces } from '@/lib/turkey-provinces'

const props = withDefaults(
  defineProps<{
    /** Plaka kodu → değer. Kaydı olmayan il "veri yok" renginde kalır. */
    values: Record<number, number>
    label: string
    format?: (value: number) => string
    /** Verilirse bu plakalar dışındaki iller soluklaşır. */
    highlighted?: number[] | null
  }>(),
  { format: formatNumber, highlighted: null },
)
const selected = defineModel<number | null>('selected', { default: null })

const LEVELS = [0.2, 0.38, 0.56, 0.78, 1]
const TOOLTIP_MARGIN = 80

const frame = useTemplateRef<HTMLElement>('frame')
const { elementX, elementY, elementWidth } = useMouseInElement(frame)
const hovered = ref<TurkeyProvince | null>(null)

const thresholds = computed(() => quantileThresholds(Object.values(props.values), LEVELS.length))
/** Aralıklar gruptaki gerçek değerlerden yazılır; boş kalan grup gösterilmez. */
const legend = computed(() => {
  const all = Object.values(props.values)
  return LEVELS.flatMap((opacity, i) => {
    const group = all.filter((value) => groupIndex(value, thresholds.value) === i)
    if (!group.length) return []
    const [min, max] = [Math.min(...group), Math.max(...group)].map((value) => props.format(value))
    return [{ opacity, label: min === max ? `${min}` : `${min} – ${max}` }]
  })
})
const selectedPath = computed(
  () => turkeyProvinces.find((province) => province.plate === selected.value)?.path,
)
const tooltipStyle = computed(() => {
  const limit = Math.max(elementWidth.value - TOOLTIP_MARGIN, TOOLTIP_MARGIN)
  return {
    left: `${Math.min(Math.max(elementX.value, TOOLTIP_MARGIN), limit)}px`,
    top: `${elementY.value - 12}px`,
  }
})

function fillOpacity(plate: number): number {
  const value = props.values[plate]
  return value === undefined ? 1 : (LEVELS[groupIndex(value, thresholds.value)] ?? 1)
}

function toggle(plate: number) {
  selected.value = selected.value === plate ? null : plate
}
</script>

<template>
  <div>
    <div ref="frame" class="relative" @mouseleave="hovered = null">
      <!-- Klavye ve ekran okuyucu için iller, haritanın yanındaki seçim kutusundan seçilir -->
      <svg :viewBox="TURKEY_VIEW_BOX" role="img" :aria-label="label" class="block w-full">
        <path
          v-for="province in turkeyProvinces"
          :key="province.plate"
          :d="province.path"
          :data-plate="province.plate"
          class="province stroke-card cursor-pointer"
          :class="values[province.plate] === undefined ? 'fill-muted' : 'fill-chart-1'"
          :fill-opacity="fillOpacity(province.plate)"
          :opacity="highlighted && !highlighted.includes(province.plate) ? 0.3 : 1"
          @mouseenter="hovered = province"
          @click="toggle(province.plate)"
        />
        <path v-if="hovered" :d="hovered.path" class="outline-path" stroke-width="1.5" />
        <path v-if="selectedPath" :d="selectedPath" class="outline-path" stroke-width="2.5" />
      </svg>
      <div
        v-if="hovered"
        class="bg-popover text-popover-foreground pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border px-3 py-2 text-xs whitespace-nowrap shadow-md"
        :style="tooltipStyle"
      >
        <p class="font-semibold">{{ hovered.name }}</p>
        <p class="text-muted-foreground tabular-nums">
          {{
            values[hovered.plate] === undefined
              ? $t('common.noData')
              : format(values[hovered.plate] ?? 0)
          }}
        </p>
      </div>
    </div>
    <ul class="text-muted-foreground mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
      <li v-for="item in legend" :key="item.opacity" class="flex items-center gap-1.5 tabular-nums">
        <span class="bg-chart-1 size-3 rounded-sm" :style="{ opacity: item.opacity }" />
        {{ item.label }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.province {
  stroke-width: 0.8;
  transition:
    fill-opacity 0.4s,
    opacity 0.2s;
}
.outline-path {
  fill: none;
  stroke: var(--foreground);
  stroke-linejoin: round;
  pointer-events: none;
}
@media (prefers-reduced-motion: reduce) {
  .province {
    transition: none;
  }
}
</style>
