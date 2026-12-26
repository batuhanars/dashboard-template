<script setup lang="ts">
import { Download, LoaderCircle, Plus, Settings } from 'lucide-vue-next'
import DemoState from './DemoState.vue'

const VARIANTS = ['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const
const SIZES = ['sm', 'default', 'lg'] as const
</script>

<template>
  <div class="space-y-5">
    <DemoState :label="$t('gallery.state.variants')">
      <div class="flex flex-wrap items-center gap-2">
        <Button v-for="variant in VARIANTS" :key="variant" :variant="variant">
          {{ $t(`gallery.forms.variant.${variant}`) }}
        </Button>
      </div>
    </DemoState>
    <DemoState :label="$t('gallery.state.sizes')">
      <div class="flex flex-wrap items-center gap-2">
        <Button v-for="size in SIZES" :key="size" :size="size">
          {{ $t(`gallery.forms.size.${size}`) }}
        </Button>
      </div>
    </DemoState>
    <DemoState :label="$t('gallery.state.withIcon')">
      <div class="flex flex-wrap items-center gap-2">
        <Button><Plus />{{ $t('gallery.forms.add') }}</Button>
        <Button variant="outline"><Download />{{ $t('gallery.forms.download') }}</Button>
        <Button disabled><LoaderCircle class="animate-spin" />{{ $t('common.loading') }}</Button>
        <Button
          variant="outline"
          size="icon"
          :aria-label="$t('nav.settings')"
          :data-tip="$t('nav.settings')"
        >
          <Settings />
        </Button>
        <Button disabled>{{ $t('gallery.state.disabled') }}</Button>
      </div>
    </DemoState>
  </div>
</template>
