<script setup lang="ts">
import { MapPin, X } from 'lucide-vue-next'
import { presetRange, type DateRange } from '@/lib/date-range'
import { turkeyProvinces } from '@/lib/turkey-provinces'
import { CHANNELS, DEVICES } from '../sessions'
import { useAnalyticsStore } from '../store'

/** Bütün sayfalarda ortak süzgeçler */
const store = useAnalyticsStore()
const { channel, device, province } = storeToRefs(store)

const range = computed<DateRange | null>({
  get: () => store.range,
  set: (value) => (store.range = value ?? presetRange('last30')),
})
const provinceName = computed(
  () => turkeyProvinces.find(({ plate }) => plate === province.value)?.name,
)
</script>

<template>
  <div class="flex flex-wrap items-center gap-2" role="group" :aria-label="$t('analytics.filters')">
    <DateRangePicker v-model="range" class="w-full sm:w-64" />
    <Select v-model="channel">
      <SelectTrigger
        class="bg-card min-w-0 flex-1 sm:w-44 sm:flex-none"
        :aria-label="$t('analytics.channelLabel')"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{{ $t('analytics.allChannels') }}</SelectItem>
        <SelectItem v-for="item in CHANNELS" :key="item" :value="item">
          {{ $t(`analytics.channel.${item}`) }}
        </SelectItem>
      </SelectContent>
    </Select>
    <Select v-model="device">
      <SelectTrigger
        class="bg-card min-w-0 flex-1 sm:w-40 sm:flex-none"
        :aria-label="$t('analytics.deviceLabel')"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{{ $t('analytics.allDevices') }}</SelectItem>
        <SelectItem v-for="item in DEVICES" :key="item" :value="item">
          {{ $t(`analytics.device.${item}`) }}
        </SelectItem>
      </SelectContent>
    </Select>
    <Button v-if="provinceName" variant="secondary" @click="province = null">
      <MapPin />{{ provinceName }}<X /><span class="sr-only">{{
        $t('analytics.removeProvince')
      }}</span>
    </Button>
    <Button v-if="store.isFiltered" variant="ghost" @click="store.clearFilters">
      {{ $t('analytics.clear') }}
    </Button>
  </div>
</template>
