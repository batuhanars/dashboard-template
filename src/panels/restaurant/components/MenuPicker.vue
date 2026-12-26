<script setup lang="ts">
import { formatCurrency } from '@/lib/format'
import { MENU_CATEGORIES, type MenuCategory, type MenuItem } from '../menu'
import { useRestaurantStore } from '../store'

/** Menüden dokunarak ekleme: her dokunuş bir adet ekler. */
defineProps<{ quantityOf: (itemId: string) => number }>()
const emit = defineEmits<{ add: [item: MenuItem] }>()

const store = useRestaurantStore()
const category = ref<MenuCategory>('main')
const items = computed(() => store.menu.filter((item) => item.category === category.value))
</script>

<template>
  <div>
    <div class="flex flex-wrap gap-1" role="group" :aria-label="$t('restaurant.order.menu')">
      <button
        v-for="value in MENU_CATEGORIES"
        :key="value"
        type="button"
        class="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 aria-pressed:bg-muted aria-pressed:text-foreground rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3"
        :aria-pressed="category === value"
        @click="category = value"
      >
        {{ $t(`restaurant.category.${value}`) }}
      </button>
    </div>
    <div class="mt-2 grid grid-cols-2 gap-2">
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        class="hover:border-primary/50 focus-visible:ring-ring/50 relative rounded-lg border p-3 text-left text-sm transition-colors outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-50"
        :class="quantityOf(item.id) ? 'border-primary bg-primary/5' : ''"
        :disabled="!item.available"
        @click="emit('add', item)"
      >
        <span class="block pr-6 font-medium">{{ item.name }}</span>
        <span class="text-muted-foreground text-xs tabular-nums">
          {{ item.available ? formatCurrency(item.price) : $t('restaurant.soldOut') }}
        </span>
        <span
          v-if="quantityOf(item.id)"
          class="bg-primary text-primary-foreground absolute top-2 right-2 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-semibold tabular-nums"
        >
          {{ quantityOf(item.id) }}
        </span>
      </button>
    </div>
  </div>
</template>
