<script setup lang="ts" generic="T extends string">
/**
 * Klasör sekmesi: sekme şeridi alttaki karta oturur, ikisi tek parça görünür.
 * Slot'un kökü tek bir kart olmalı (DataTable, PanelCard, Card); üst köşeleri burada
 * düzlenir, şerit 1 px bindirmeyle kartın üst çizgisini kapatır.
 */
defineProps<{ items: readonly { value: T; label: string; count?: number }[] }>()
const model = defineModel<T>({ required: true })

// reka-ui paneli yalnızca ilk değeriyle kaydeder; tek panelde bağı sabit kimlikle kurarız
const panelId = useId()
</script>

<template>
  <Tabs v-model="model" class="gap-0">
    <TabsList
      class="relative z-10 -mb-px h-auto w-full flex-wrap rounded-t-xl rounded-b-none border border-b-0 p-1.5 sm:w-fit"
    >
      <TabsTrigger
        v-for="item in items"
        :key="item.value"
        :value="item.value"
        as-child
        class="group px-3"
      >
        <button :aria-controls="panelId">
          {{ item.label }}
          <span
            v-if="item.count !== undefined"
            class="text-muted-foreground group-data-[state=active]:bg-primary/10 group-data-[state=active]:text-primary rounded-full px-1.5 text-xs font-semibold tabular-nums"
          >
            {{ item.count }}
          </span>
        </button>
      </TabsTrigger>
    </TabsList>
    <!-- Tek panel: değeri seçili sekmeyi izler, böylece içerik sekme değişince yeniden kurulmaz -->
    <TabsContent
      :id="panelId"
      :value="model"
      class="focus-visible:ring-ring/50 min-w-0 rounded-b-xl focus-visible:ring-3 [&>*]:rounded-t-none sm:[&>*]:rounded-tr-xl"
    >
      <slot />
    </TabsContent>
  </Tabs>
</template>
