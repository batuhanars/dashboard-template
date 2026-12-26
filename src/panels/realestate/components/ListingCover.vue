<script setup lang="ts">
import type { Listing } from '../listings'

/** Fotoğraf yerine türüne göre çizilen kapak; rengi ve güneşi ilan numarasından gelir. */
const props = defineProps<{ listing: Pick<Listing, 'kind' | 'no'> }>()

const TONES = ['text-chart-1', 'text-chart-2', 'text-chart-3', 'text-chart-4', 'text-chart-5']
const tone = computed(() => TONES[props.listing.no % TONES.length])
const sunX = computed(() => 50 + ((props.listing.no * 53) % 220))
/** Apartmanın iki bloğunun kat sayısı */
const floors = computed(() => [4 + (props.listing.no % 3), 3 + ((props.listing.no >> 1) % 3)])
const FLOOR_HEIGHT = 17
const GROUND = 152
</script>

<template>
  <svg
    viewBox="0 0 320 180"
    preserveAspectRatio="xMidYMid slice"
    class="block"
    :class="tone"
    aria-hidden="true"
  >
    <g fill="currentColor">
      <rect width="320" height="180" opacity="0.12" />
      <circle :cx="sunX" cy="42" r="17" opacity="0.35" />
      <path d="M0 128 Q60 92 130 120 T260 108 T320 122 V180 H0Z" opacity="0.14" />
      <rect :y="GROUND" width="320" height="28" opacity="0.3" />
    </g>
    <g v-if="listing.kind === 'apartment'" fill="currentColor">
      <g v-for="(count, block) in floors" :key="block">
        <rect
          :x="82 + block * 82"
          :y="GROUND - count * FLOOR_HEIGHT - 10"
          width="70"
          :height="count * FLOOR_HEIGHT + 10"
          rx="3"
          :opacity="block ? 0.6 : 0.85"
        />
        <template v-for="floor in count" :key="floor">
          <rect
            v-for="column in 3"
            :key="column"
            class="fill-card"
            :x="72 + block * 82 + column * 19"
            :y="GROUND - floor * FLOOR_HEIGHT"
            width="11"
            height="9"
            rx="1"
            opacity="0.85"
          />
        </template>
      </g>
    </g>
    <g v-else-if="listing.kind === 'villa'" fill="currentColor">
      <rect x="100" y="98" width="120" height="54" opacity="0.65" />
      <path d="M88 100 L160 58 L232 100Z" />
      <rect class="fill-card" x="150" y="118" width="20" height="34" rx="1" opacity="0.9" />
      <rect class="fill-card" x="114" y="112" width="24" height="18" rx="1" opacity="0.85" />
      <rect class="fill-card" x="182" y="112" width="24" height="18" rx="1" opacity="0.85" />
      <circle cx="258" cy="122" r="18" opacity="0.45" />
      <rect x="256" y="132" width="4" height="20" opacity="0.7" />
      <circle cx="66" cy="130" r="13" opacity="0.4" />
      <rect x="64.5" y="138" width="3" height="14" opacity="0.7" />
    </g>
    <g v-else-if="listing.kind === 'office'" fill="currentColor">
      <rect x="116" y="42" width="88" height="110" rx="3" opacity="0.8" />
      <rect
        v-for="row in 6"
        :key="row"
        class="fill-card"
        x="124"
        :y="34 + row * 16"
        width="72"
        height="8"
        rx="1"
        opacity="0.8"
      />
      <rect class="fill-card" x="150" y="138" width="20" height="14" opacity="0.95" />
      <rect x="210" y="92" width="44" height="60" rx="3" opacity="0.45" />
    </g>
    <g v-else fill="currentColor">
      <path d="M52 152 L104 108 H232 L282 152Z" opacity="0.4" />
      <path
        d="M52 152 L104 108 H232 L282 152Z M110 152 L136 108 M166 152 L168 108 M224 152 L200 108"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-dasharray="6 4"
      />
      <circle cx="252" cy="96" r="16" opacity="0.55" />
      <rect x="250" y="106" width="4" height="22" opacity="0.8" />
    </g>
  </svg>
</template>
