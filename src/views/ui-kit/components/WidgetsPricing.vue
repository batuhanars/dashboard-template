<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import { formatCurrency } from '@/lib/format'

const plans = [
  { key: 'starter', price: 0, features: ['users3', 'reports'], featured: false },
  { key: 'pro', price: 490, features: ['users25', 'reports', 'export'], featured: true },
  {
    key: 'enterprise',
    price: 1490,
    features: ['unlimited', 'reports', 'export', 'support'],
    featured: false,
  },
]
</script>

<template>
  <div class="grid gap-5 md:grid-cols-3">
    <PanelCard
      v-for="plan in plans"
      :key="plan.key"
      :title="$t(`uiKit.widgets.plan.${plan.key}`)"
      :class="plan.featured && 'border-primary ring-primary/15 ring-4'"
      content-class="flex flex-col"
    >
      <template v-if="plan.featured" #actions>
        <StatusBadge tone="info" :dot="false">{{ $t('uiKit.widgets.popular') }}</StatusBadge>
      </template>
      <p>
        <span class="text-3xl font-bold tracking-tight">{{ formatCurrency(plan.price) }}</span>
        <span class="text-muted-foreground text-sm"> {{ $t('uiKit.widgets.perMonth') }}</span>
      </p>
      <ul class="my-5 flex-1 space-y-2.5 text-sm">
        <li v-for="feature in plan.features" :key="feature" class="flex items-center gap-2">
          <Check class="text-success size-4 shrink-0" />
          {{ $t(`uiKit.widgets.feature.${feature}`) }}
        </li>
      </ul>
      <Button :variant="plan.featured ? 'default' : 'outline'" class="w-full">
        {{ $t('uiKit.widgets.choose') }}
      </Button>
    </PanelCard>
  </div>
</template>
