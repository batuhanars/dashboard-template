<script setup lang="ts">
import { CHANNELS, channelIcon, type Channel } from '../orders'

/** Siparişin geliş yolu. `clearable` ise seçili düğmeye basınca seçim kalkar (süzgeç). */
const props = defineProps<{ label: string; clearable?: boolean }>()
const model = defineModel<Channel | null>({ required: true })

function select(channel: Channel) {
  model.value = props.clearable && model.value === channel ? null : channel
}
</script>

<template>
  <div class="flex gap-1.5" role="group" :aria-label="label">
    <button
      v-for="channel in CHANNELS"
      :key="channel"
      type="button"
      class="bg-card hover:bg-muted focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary flex h-9 flex-1 items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 sm:flex-none"
      :aria-pressed="model === channel"
      @click="select(channel)"
    >
      <component
        :is="channelIcon[channel]"
        class="hidden size-4 min-[400px]:block"
        aria-hidden="true"
      />
      {{ $t(`restaurant.channel.${channel}`) }}
    </button>
  </div>
</template>
