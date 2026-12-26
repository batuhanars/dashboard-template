<script setup lang="ts">
import dayjs from 'dayjs'
import { formatNumber } from '@/lib/format'

const CAPACITY = 8
const ROOMS = [
  { id: 'a', name: 'Salon A', seats: 12, values: [6, 8, 5, 9, 7, 2] },
  { id: 'b', name: 'Salon B', seats: 8, values: [3, 4, 6, 6, 8, 0] },
  { id: 'c', name: 'Atölye', seats: 20, values: [0, 7, 2, 4, 10, 5] },
  { id: 'd', name: 'Stüdyo', seats: 6, values: [5, 3, 0, 6, 4, 1] },
]

const { t, locale } = useI18n()
const row = ref(ROOMS[0]?.id)
const column = ref<string | null>('2')

/** 2024-01-01 pazartesidir. */
const columns = computed(() =>
  Array.from({ length: 6 }, (_, i) => ({
    id: String(i),
    label: dayjs('2024-01-01').add(i, 'day').locale(locale.value).format('dddd'),
  })),
)
const rows = computed(() =>
  ROOMS.map((room) => ({ ...room, hint: t('uiKit.process.seats', { count: room.seats }) })),
)
const hoursText = (value: number) => t('uiKit.process.hours', { count: formatNumber(value) })

function select(rowId: string, columnId?: string) {
  row.value = rowId
  column.value = columnId ?? null
}
</script>

<template>
  <LoadGrid
    :title="$t('uiKit.process.load')"
    :subtitle="$t('uiKit.process.loadDesc', { count: CAPACITY })"
    :heading="$t('uiKit.process.room')"
    :columns="columns"
    :rows="rows"
    :capacity="CAPACITY"
    :format="hoursText"
    :selected-row="row"
    :selected-column="column"
    @select="select"
  />
</template>
