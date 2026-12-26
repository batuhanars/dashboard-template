<script setup lang="ts">
const PARTS = ['scope', 'payment', 'delivery', 'cancel'] as const

const { t } = useI18n()
const id = useId()
const box = useTemplateRef<HTMLElement>('box')
const items = computed(() =>
  PARTS.map((key) => ({ id: `${id}-${key}`, key, label: t(`gallery.demo.contract.${key}`) })),
)
</script>

<template>
  <div class="grid gap-5 sm:grid-cols-[9rem_minmax(0,1fr)]">
    <SectionNav :items="items" :label="$t('gallery.demo.contract.label')" :container="box" />
    <div
      ref="box"
      tabindex="0"
      class="focus-visible:ring-ring/50 relative h-56 space-y-5 overflow-y-auto rounded-lg border p-4 outline-none focus-visible:ring-3"
    >
      <section v-for="item in items" :id="item.id" :key="item.key" class="min-h-32">
        <h3 class="text-sm font-semibold">{{ item.label }}</h3>
        <p class="text-muted-foreground mt-1 text-sm">
          {{ $t(`gallery.demo.contract.${item.key}Text`) }}
        </p>
      </section>
    </div>
  </div>
</template>
