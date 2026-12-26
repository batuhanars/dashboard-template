<script setup lang="ts">
import UiKitPage from './components/UiKitPage.vue'
import UiKitSection from './components/UiKitSection.vue'
import TablesOrders from './components/TablesOrders.vue'
import TablesTabbed from './components/TablesTabbed.vue'
import TablesProducts from './components/TablesProducts.vue'
import TablesInvoice from './components/TablesInvoice.vue'
import TablesStates from './components/TablesStates.vue'
</script>

<template>
  <UiKitPage :title="$t('nav.uiKitTables')" :description="$t('uiKit.tables.description')">
    <UiKitSection :title="$t('uiKit.tables.data')" :description="$t('uiKit.tables.dataDesc')">
      <TablesOrders />
    </UiKitSection>
    <UiKitSection :title="$t('uiKit.tables.tabbed')" :description="$t('uiKit.tables.tabbedDesc')">
      <TablesTabbed />
    </UiKitSection>
    <UiKitSection :title="$t('uiKit.tables.simple')">
      <div class="grid gap-5 xl:grid-cols-2">
        <TablesProducts />
        <TablesInvoice />
      </div>
    </UiKitSection>
    <UiKitSection :title="$t('uiKit.tables.states')"><TablesStates /></UiKitSection>
  </UiKitPage>
</template>
