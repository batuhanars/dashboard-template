<script setup lang="ts">
import { Mail, Phone } from 'lucide-vue-next'

const { t } = useI18n()
const details = computed(() => [
  { key: 'email', icon: Mail, label: t('users.columns.email'), text: 'zeynep.kaya@example.com' },
  { key: 'phone', icon: Phone, label: t('gallery.demo.phone'), text: '0532 000 00 00' },
])
</script>

<template>
  <div class="grid items-start gap-5 sm:grid-cols-2">
    <PanelCard :title="$t('gallery.demo.cardTitle')" :subtitle="$t('gallery.demo.cardDesc')">
      <template #actions>
        <Button size="sm" variant="outline">{{ $t('gallery.demo.menu.edit') }}</Button>
      </template>
      <DetailList :items="details" />
    </PanelCard>
    <StatCard :label="$t('gallery.demo.sales')" :value="12840" :delta-pct="8.4" />
  </div>
</template>
