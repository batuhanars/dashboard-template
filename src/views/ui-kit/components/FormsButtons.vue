<script setup lang="ts">
import { Download, LoaderCircle, Plus, Settings } from 'lucide-vue-next'

const VARIANTS = ['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const
const SIZES = ['sm', 'default', 'lg'] as const
</script>

<template>
  <PanelCard
    :title="$t('uiKit.forms.buttons')"
    :subtitle="$t('uiKit.forms.buttonsDesc')"
    content-class="space-y-4"
  >
    <div class="flex flex-wrap items-center gap-2">
      <Button v-for="variant in VARIANTS" :key="variant" :variant="variant">
        {{ $t(`uiKit.forms.variant.${variant}`) }}
      </Button>
    </div>
    <Separator />
    <div class="flex flex-wrap items-center gap-2">
      <Button v-for="size in SIZES" :key="size" :size="size">
        {{ $t(`uiKit.forms.size.${size}`) }}
      </Button>
    </div>
    <Separator />
    <div class="flex flex-wrap items-center gap-2">
      <Button><Plus />{{ $t('uiKit.forms.add') }}</Button>
      <Button variant="outline"><Download />{{ $t('uiKit.forms.download') }}</Button>
      <Button disabled><LoaderCircle class="animate-spin" />{{ $t('common.loading') }}</Button>
      <Button variant="outline" size="icon" :aria-label="$t('nav.settings')"><Settings /></Button>
    </div>
  </PanelCard>
</template>
