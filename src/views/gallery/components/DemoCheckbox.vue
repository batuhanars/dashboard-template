<script setup lang="ts">
import DemoState from './DemoState.vue'

const CHANNELS = ['email', 'sms', 'push'] as const
type Channel = (typeof CHANNELS)[number]

const id = useId()
const isOn = ref(true)
const channels = ref<Channel[]>(['email'])
const all = computed<boolean | 'indeterminate'>({
  get: () => {
    if (channels.value.length === CHANNELS.length) return true
    return channels.value.length ? 'indeterminate' : false
  },
  set: (value) => (channels.value = value ? [...CHANNELS] : []),
})
function set(channel: Channel, value: boolean | 'indeterminate') {
  const others = channels.value.filter((item) => item !== channel)
  channels.value = value ? [...others, channel] : others
}
</script>

<template>
  <div class="grid gap-5 sm:grid-cols-3">
    <DemoState :label="$t('gallery.state.parent')">
      <div class="space-y-2">
        <div class="flex items-center gap-2">
          <Checkbox :id="`${id}-all`" v-model="all" />
          <Label :for="`${id}-all`">{{ $t('common.selectAll') }}</Label>
        </div>
        <div v-for="item in CHANNELS" :key="item" class="flex items-center gap-2 pl-6">
          <Checkbox
            :id="`${id}-${item}`"
            :model-value="channels.includes(item)"
            @update:model-value="set(item, $event)"
          />
          <Label :for="`${id}-${item}`">{{ $t(`gallery.demo.channel.${item}`) }}</Label>
        </div>
      </div>
    </DemoState>
    <DemoState :label="$t('gallery.state.switch')">
      <div class="flex items-center gap-2.5">
        <Switch :id="`${id}-switch`" v-model="isOn" />
        <Label :for="`${id}-switch`">{{ $t('gallery.forms.notify') }}</Label>
      </div>
    </DemoState>
    <DemoState :label="$t('gallery.state.disabled')">
      <div class="flex items-center gap-4">
        <Checkbox :model-value="true" disabled :aria-label="$t('gallery.state.disabled')" />
        <Switch :model-value="true" disabled :aria-label="$t('gallery.state.disabled')" />
        <Switch :model-value="false" disabled :aria-label="$t('gallery.state.disabled')" />
      </div>
    </DemoState>
  </div>
</template>
