<script setup lang="ts">
import type { Component } from 'vue'

/** Bileşen sayfası: solda bölümler, geniş ekranda sağda bölüm listesi. */
const props = defineProps<{
  title: string
  description: string
  /** `name` kodda yazılacak bileşen adlarıdır. */
  items: readonly { id: string; name: string; demo: Component }[]
}>()
const { t } = useI18n()
const sections = computed(() =>
  props.items.map(({ id }) => ({ id, label: t(`gallery.item.${id}.title`) })),
)
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-xl font-bold tracking-tight">{{ title }}</h1>
      <p class="text-muted-foreground mt-0.5 max-w-2xl text-sm">{{ description }}</p>
    </div>
    <div class="grid grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_11rem]">
      <div class="space-y-5">
        <section
          v-for="item in items"
          :id="item.id"
          :key="item.id"
          class="bg-card grid gap-x-8 gap-y-5 rounded-xl border p-5 shadow-xs lg:grid-cols-[13rem_minmax(0,1fr)]"
          :aria-labelledby="`${item.id}-title`"
        >
          <header>
            <h2 :id="`${item.id}-title`" class="text-sm font-semibold">
              {{ $t(`gallery.item.${item.id}.title`) }}
            </h2>
            <p class="text-muted-foreground mt-1 text-xs leading-relaxed">
              {{ $t(`gallery.item.${item.id}.desc`) }}
            </p>
            <code class="text-muted-foreground mt-2 block text-[11px] wrap-anywhere">
              {{ item.name }}
            </code>
          </header>
          <div class="min-w-0"><component :is="item.demo" /></div>
        </section>
      </div>
      <SectionNav
        class="sticky top-0 hidden xl:block"
        :items="sections"
        :label="$t('gallery.onThisPage')"
      />
    </div>
  </div>
</template>
