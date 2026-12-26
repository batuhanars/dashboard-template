<script setup lang="ts">
import DemoState from './DemoState.vue'

const TABS = ['all', 'open', 'closed'] as const
const COUNTS = { all: 24, open: 7, closed: 17 }

const { t } = useI18n()
const folder = ref<(typeof TABS)[number]>('all')
const items = computed(() =>
  TABS.map((value) => ({ value, label: t(`gallery.demo.tab.${value}`), count: COUNTS[value] })),
)
</script>

<template>
  <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
    <DemoState :label="$t('gallery.state.folder')">
      <FolderTabs v-model="folder" :items="items">
        <PanelCard>
          <p class="text-muted-foreground text-sm">
            {{ $t('gallery.demo.tabContent', { name: $t(`gallery.demo.tab.${folder}`) }) }}
          </p>
        </PanelCard>
      </FolderTabs>
    </DemoState>
    <DemoState :label="$t('gallery.state.plain')">
      <Tabs default-value="all">
        <TabsList>
          <TabsTrigger v-for="item in items" :key="item.value" :value="item.value">
            {{ item.label }}
          </TabsTrigger>
        </TabsList>
        <TabsContent
          v-for="item in items"
          :key="item.value"
          :value="item.value"
          class="text-muted-foreground pt-2 text-sm"
        >
          {{ $t('gallery.demo.tabContent', { name: item.label }) }}
        </TabsContent>
      </Tabs>
    </DemoState>
  </div>
</template>
