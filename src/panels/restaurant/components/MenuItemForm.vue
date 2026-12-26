<script setup lang="ts">
import { decimalText, parseDecimal } from '@/lib/decimal'
import { formatDecimal } from '@/lib/format'
import { foldText } from '@/lib/search'
import { MENU_CATEGORIES, type MenuItem, type MenuItemDraft } from '../menu'
import { useRestaurantStore } from '../store'

const MAX_PREP_MINUTES = 90
const DEFAULT_PREP_MINUTES = 10

const props = defineProps<{ initial: MenuItem | null }>()
const emit = defineEmits<{ save: [draft: MenuItemDraft]; remove: []; cancel: [] }>()

const { t } = useI18n()
const store = useRestaurantStore()

const name = ref(props.initial?.name ?? '')
const category = ref(props.initial?.category ?? MENU_CATEGORIES[0])
const priceText = ref(props.initial ? decimalText(props.initial.price) : '')
const prepText = ref(String(props.initial?.prepMinutes ?? DEFAULT_PREP_MINUTES))
const submitted = ref(false)

const price = computed(() => parseDecimal(priceText.value) ?? 0)
const prepMinutes = computed(() => {
  const text = prepText.value.trim()
  return /^\d{1,2}$/.test(text) && Number(text) <= MAX_PREP_MINUTES ? Number(text) : 0
})
const isTaken = computed(() =>
  store.menu.some(
    (item) => item.id !== props.initial?.id && foldText(item.name) === foldText(name.value.trim()),
  ),
)
const errors = computed(() => {
  if (!submitted.value) return { name: '', price: '', prep: '' }
  const nameError = isTaken.value ? t('restaurant.menuPage.nameTaken') : ''
  return {
    name: name.value.trim() ? nameError : t('validation.required'),
    price: price.value ? '' : t('restaurant.menuPage.invalidPrice'),
    prep: prepMinutes.value ? '' : t('restaurant.menuPage.invalidPrep'),
  }
})

function submit() {
  submitted.value = true
  if (Object.values(errors.value).some(Boolean)) return
  emit('save', {
    name: name.value.trim(),
    category: category.value,
    price: price.value,
    prepMinutes: prepMinutes.value,
  })
}
</script>

<template>
  <form class="min-h-0 flex-1 overflow-y-auto" novalidate @submit.prevent="submit">
    <div class="space-y-4 px-4 pb-2">
      <div class="space-y-1.5">
        <Label for="item-name">{{ $t('restaurant.menuPage.name') }}</Label>
        <Input id="item-name" v-model="name" :aria-invalid="!!errors.name" />
        <p v-if="errors.name" class="text-destructive text-xs">{{ errors.name }}</p>
      </div>
      <div class="space-y-1.5">
        <Label for="item-category">{{ $t('restaurant.menuPage.category') }}</Label>
        <Select v-model="category">
          <SelectTrigger id="item-category" class="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem v-for="item in MENU_CATEGORIES" :key="item" :value="item">
              {{ $t(`restaurant.category.${item}`) }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div class="space-y-1.5">
        <Label for="item-price">{{ $t('restaurant.menuPage.price') }}</Label>
        <Input
          id="item-price"
          v-model="priceText"
          inputmode="decimal"
          :placeholder="formatDecimal(0, 2)"
          :aria-invalid="!!errors.price"
        />
        <p v-if="errors.price" class="text-destructive text-xs">{{ errors.price }}</p>
      </div>
      <div class="space-y-1.5">
        <Label for="item-prep">{{ $t('restaurant.menuPage.prepMinutes') }}</Label>
        <Input
          id="item-prep"
          v-model="prepText"
          inputmode="numeric"
          :aria-invalid="!!errors.prep"
        />
        <p v-if="errors.prep" class="text-destructive text-xs">{{ errors.prep }}</p>
      </div>
    </div>
    <div class="flex gap-2 p-4">
      <Button
        v-if="initial"
        type="button"
        variant="ghost"
        class="text-destructive hover:text-destructive"
        @click="emit('remove')"
      >
        {{ $t('restaurant.menuPage.remove') }}
      </Button>
      <Button type="button" variant="outline" class="ml-auto" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t('common.save') }}</Button>
    </div>
  </form>
</template>
