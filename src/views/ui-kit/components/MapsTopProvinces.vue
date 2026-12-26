<script setup lang="ts">
import type { RankedProvince } from './useProvinceMap'

const props = defineProps<{ provinces: RankedProvince[]; format: (value: number) => string }>()
const selected = defineModel<number | null>('selected', { required: true })

const items = computed(() =>
  props.provinces.map(({ plate, name, value, rank }) => ({ id: plate, name, value, rank })),
)
</script>

<template>
  <RankedList
    v-model:selected="selected"
    :title="$t('uiKit.maps.top')"
    :subtitle="$t('uiKit.maps.topDesc')"
    :items="items"
    :format="format"
    selectable
  />
</template>
