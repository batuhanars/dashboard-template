<script setup lang="ts">
import { BellOff, Bold, Italic, Underline } from 'lucide-vue-next'
import DemoState from './DemoState.vue'

const STYLES = [
  { key: 'bold', icon: Bold },
  { key: 'italic', icon: Italic },
  { key: 'underline', icon: Underline },
] as const
type TextStyle = (typeof STYLES)[number]['key']

const isMuted = ref(true)
const styles = ref<TextStyle[]>(['bold'])

function setStyle(key: TextStyle, isOn: boolean) {
  const others = styles.value.filter((item) => item !== key)
  styles.value = isOn ? [...others, key] : others
}
</script>

<template>
  <div class="grid gap-5 sm:grid-cols-2">
    <DemoState :label="$t('gallery.state.single')">
      <ToggleButton v-model="isMuted"><BellOff />{{ $t('gallery.demo.mute') }}</ToggleButton>
    </DemoState>
    <DemoState :label="$t('gallery.state.group')">
      <div class="flex flex-wrap items-center gap-4">
        <ButtonGroup :label="$t('gallery.demo.textStyle')">
          <ToggleButton
            v-for="item in STYLES"
            :key="item.key"
            size="icon"
            :model-value="styles.includes(item.key)"
            :aria-label="$t(`gallery.demo.style.${item.key}`)"
            :data-tip="$t(`gallery.demo.style.${item.key}`)"
            @update:model-value="setStyle(item.key, $event)"
          >
            <component :is="item.icon" />
          </ToggleButton>
        </ButtonGroup>
        <p
          class="text-sm"
          :class="{
            'font-bold': styles.includes('bold'),
            italic: styles.includes('italic'),
            underline: styles.includes('underline'),
          }"
        >
          {{ $t('gallery.demo.sampleText') }}
        </p>
      </div>
    </DemoState>
  </div>
</template>
