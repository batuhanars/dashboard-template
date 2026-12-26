<script setup lang="ts">
import { Check, LayoutTemplate } from 'lucide-vue-next'
import { LAYOUT_VARIANTS } from '@/lib/layout-variants'

/** Üst çubuktaki çerçeve seçici. Kullanıcıya sunulmayacaksa AppHeader'dan kaldırılır. */
const { layout } = storeToRefs(useUiStore())
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <button
        class="text-muted-foreground hover:bg-accent hover:text-accent-foreground hidden size-9 items-center justify-center rounded-lg transition-colors lg:flex"
        :data-tip="$t('layout.variant.title')"
        :aria-label="$t('layout.variant.title')"
      >
        <LayoutTemplate class="size-5" />
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="w-56">
      <DropdownMenuLabel>{{ $t('layout.variant.title') }}</DropdownMenuLabel>
      <DropdownMenuRadioGroup v-model="layout">
        <DropdownMenuRadioItem
          v-for="item in LAYOUT_VARIANTS"
          :key="item"
          :value="item"
          class="gap-3 pr-8 pl-2 [&>span:first-child]:right-2 [&>span:first-child]:left-auto"
        >
          <template #indicator-icon><Check class="text-primary size-4" /></template>
          <span class="w-14 shrink-0"><LayoutThumb :variant="item" /></span>
          {{ $t(`layout.variant.${item}`) }}
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
