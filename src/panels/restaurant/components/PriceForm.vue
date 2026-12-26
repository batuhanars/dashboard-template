<script setup lang="ts">
import { formatCurrency } from '@/lib/format'
import { MENU_CATEGORIES, adjustPrice, type MenuCategory } from '../menu'
import { useRestaurantStore } from '../store'

const MIN_PERCENT = -90
const MAX_PERCENT = 200

/** Toplu fiyat değişikliği: uygulanmadan önce yeni fiyatlar görünür. */
const emit = defineEmits<{ save: [prices: Map<string, number>]; cancel: [] }>()

const { t } = useI18n()
const store = useRestaurantStore()
const scope = ref<MenuCategory | 'all'>('all')
const percentText = ref('10')

const percent = computed(() => {
  const text = percentText.value.trim().replace(',', '.')
  const value = /^[+-]?\d{1,3}(\.\d{1,2})?$/.test(text) ? Number(text) : 0
  return value >= MIN_PERCENT && value <= MAX_PERCENT ? value : 0
})
const changes = computed(() =>
  store.menu
    .filter(({ category }) => scope.value === 'all' || category === scope.value)
    .map(({ id, name, price }) => ({ id, name, price, next: adjustPrice(price, percent.value) }))
    .filter(({ price, next }) => price !== next),
)
const message = computed(() => {
  if (!percent.value) return t('restaurant.prices.invalid')
  return changes.value.length ? '' : t('restaurant.prices.nothing')
})

function submit() {
  if (message.value) return
  emit('save', new Map(changes.value.map(({ id, next }) => [id, next])))
}
</script>

<template>
  <form class="flex min-h-0 flex-1 flex-col" novalidate @submit.prevent="submit">
    <div class="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-4">
      <div class="space-y-1.5">
        <Label for="price-scope">{{ $t('restaurant.prices.scope') }}</Label>
        <Select v-model="scope">
          <SelectTrigger id="price-scope" class="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{{ $t('restaurant.prices.all') }}</SelectItem>
            <SelectItem v-for="item in MENU_CATEGORIES" :key="item" :value="item">
              {{ $t(`restaurant.category.${item}`) }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div class="space-y-1.5">
        <Label for="price-percent">{{ $t('restaurant.prices.percent') }}</Label>
        <Input
          id="price-percent"
          v-model="percentText"
          class="w-28 tabular-nums"
          :aria-invalid="!percent"
        />
        <p class="text-muted-foreground text-xs">{{ $t('restaurant.prices.percentHint') }}</p>
      </div>
      <section>
        <h3 class="text-sm font-semibold">{{ $t('restaurant.prices.preview') }}</h3>
        <p
          v-if="message"
          class="mt-1 text-sm"
          :class="percent ? 'text-muted-foreground' : 'text-destructive'"
        >
          {{ message }}
        </p>
        <ul v-else class="divide-border/60 mt-1 divide-y text-sm">
          <li v-for="item in changes" :key="item.id" class="flex items-center gap-3 py-2">
            <span class="min-w-0 flex-1 truncate">{{ item.name }}</span>
            <span class="text-muted-foreground tabular-nums line-through">
              {{ formatCurrency(item.price) }}
            </span>
            <span class="w-16 text-right font-semibold tabular-nums">
              {{ formatCurrency(item.next) }}
            </span>
          </li>
        </ul>
      </section>
    </div>
    <div class="flex justify-end gap-2 border-t p-4">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit" :disabled="!!message">
        {{ $t('restaurant.prices.apply', { count: percent ? changes.length : 0 }) }}
      </Button>
    </div>
  </form>
</template>
