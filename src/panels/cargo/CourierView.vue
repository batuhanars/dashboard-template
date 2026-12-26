<script setup lang="ts">
import type { ChartData } from 'chart.js'
import { ArrowLeftRight, Building2, ChevronDown, Phone, UserX } from 'lucide-vue-next'
import { formatDayMonth } from '@/lib/format'
import CourierRoute from './components/CourierRoute.vue'
import { useCourierDetail } from './components/useCourierDetail'
import { useShipmentActions } from './components/useShipmentActions'
import { useCargoStore } from './store'

const { t } = useI18n()
const { colors } = useChartTheme()
const route = useRoute()
const store = useCargoStore()
const { handOver } = useShipmentActions()
const detail = useCourierDetail(() => String(route.params.id))
const { courier, route: deliveries, trend, pending, success, colleagues } = detail

const contact = computed(() => {
  if (!courier.value) return []
  const { phone, branchId } = courier.value
  return [
    {
      key: 'phone',
      icon: Phone,
      label: t('cargo.shipment.phone'),
      text: phone,
      href: `tel:${phone.replace(/\s/g, '')}`,
    },
    {
      key: 'branch',
      icon: Building2,
      label: t('cargo.shipment.branch'),
      text: store.branchName(branchId),
    },
  ]
})
const chart = computed<ChartData>(() => {
  const bar = { maxBarThickness: 18, borderRadius: 4 }
  return {
    labels: trend.value.days.map(formatDayMonth),
    datasets: [
      {
        ...bar,
        label: t('cargo.status.delivered'),
        data: trend.value.delivered,
        backgroundColor: colors.value.series1,
      },
      {
        ...bar,
        label: t('cargo.status.undelivered'),
        data: trend.value.undelivered,
        backgroundColor: colors.value.danger,
      },
    ],
  }
})
</script>

<template>
  <div v-if="courier" class="space-y-5">
    <header>
      <BackLink to="cargo-couriers">{{ $t('cargo.courier.back') }}</BackLink>
      <div class="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div class="flex items-center gap-3">
          <PersonAvatar :name="courier.name" />
          <div>
            <h1 class="text-xl font-bold tracking-tight">{{ courier.name }}</h1>
            <p class="text-muted-foreground text-sm">{{ store.branchName(courier.branchId) }}</p>
          </div>
        </div>
        <DropdownMenu v-if="pending.length && colleagues.length">
          <DropdownMenuTrigger as-child>
            <Button variant="outline">
              <ArrowLeftRight />{{ $t('cargo.courier.handOver') }}<ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" class="min-w-56">
            <DropdownMenuLabel>{{ $t('cargo.courier.handOverTo') }}</DropdownMenuLabel>
            <DropdownMenuItem
              v-for="item in colleagues"
              :key="item.id"
              class="justify-between gap-4"
              @select="handOver(pending, item)"
            >
              {{ item.name }}
              <span class="text-muted-foreground text-xs tabular-nums">
                {{ $t('cargo.action.load', { count: store.loads.get(item.id) ?? 0 }) }}
              </span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div class="min-w-0 space-y-5">
        <CourierRoute :deliveries="deliveries" />
        <ChartCard
          :title="$t('cargo.courier.trend')"
          :subtitle="$t('cargo.courier.trendDesc')"
          type="bar"
          height="h-56"
          :data="chart"
        />
      </div>
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
        <PanelCard
          :title="$t('cargo.courier.success')"
          :subtitle="$t('cargo.courier.successDesc', { count: success.count })"
        >
          <div class="flex justify-center">
            <RadialGauge :value="success.rate" :label="$t('cargo.courier.success')" />
          </div>
        </PanelCard>
        <PanelCard :title="$t('cargo.courier.contact')">
          <DetailList :items="contact" />
        </PanelCard>
      </div>
    </div>
  </div>
  <PanelCard v-else>
    <EmptyState :icon="UserX" :title="$t('cargo.courier.notFound')">
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'cargo-couriers' }">{{ $t('cargo.courier.back') }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
