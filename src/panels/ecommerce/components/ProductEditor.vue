<script setup lang="ts">
import { formatDecimal } from '@/lib/format'
import { toTypedSchema } from '@vee-validate/zod'
import { useField, useForm } from 'vee-validate'
import { z } from 'zod'
import { PRODUCT_CATEGORIES, type ProductCategory, type ProductDraft } from '../products'

const props = defineProps<{ initial: ProductDraft | null }>()
const emit = defineEmits<{ save: [draft: ProductDraft]; cancel: [] }>()

const { t } = useI18n()

/** Türkçe yazım: ondalık ayırıcı virgül, binlik ayırıcı yok. Nokta da kabul edilir. */
const PRICE = /^\d{1,7}([.,]\d{1,2})?$/
const MAX_STOCK = 999_999
const toNumber = (text: string) => Number(text.replace(',', '.'))

const schema = computed(() => {
  const required = z.string().trim().min(1, t('validation.required'))
  return toTypedSchema(
    z.object({
      name: required,
      category: z.enum(PRODUCT_CATEGORIES),
      price: required.refine(
        (value) => PRICE.test(value) && toNumber(value) > 0,
        t('ecommerce.products.invalidPrice'),
      ),
      stock: z.custom<number>(Number.isInteger, t('ecommerce.products.invalidStock')),
      active: z.boolean(),
    }),
  )
})

const { handleSubmit } = useForm({
  validationSchema: schema,
  initialValues: {
    name: props.initial?.name ?? '',
    category: props.initial?.category ?? PRODUCT_CATEGORIES[0],
    price: props.initial ? String(props.initial.price).replace('.', ',') : '',
    stock: props.initial?.stock ?? 0,
    active: props.initial?.active ?? true,
  },
})
const { value: category } = useField<ProductCategory>('category')
const { value: stock, errorMessage: stockError } = useField<number | null>('stock')
const { value: active } = useField<boolean>('active')

const onSubmit = handleSubmit((values) =>
  emit('save', { ...values, price: toNumber(values.price) }),
)
</script>

<template>
  <form class="min-h-0 flex-1 overflow-y-auto" novalidate @submit="onSubmit">
    <div class="space-y-4 px-4 pb-2">
      <FormField name="name" :label="$t('ecommerce.products.name')" />
      <div class="space-y-1.5">
        <Label for="product-category">{{ $t('ecommerce.products.category') }}</Label>
        <Select v-model="category">
          <SelectTrigger id="product-category" class="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem v-for="item in PRODUCT_CATEGORIES" :key="item" :value="item">
              {{ $t(`ecommerce.category.${item}`) }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div class="grid grid-cols-2 items-start gap-3">
        <FormField
          name="price"
          inputmode="decimal"
          :placeholder="formatDecimal(0, 2)"
          :label="$t('ecommerce.products.priceField')"
        />
        <div class="space-y-1.5">
          <Label for="product-stock">{{ $t('ecommerce.products.stock') }}</Label>
          <NumberStepper
            id="product-stock"
            v-model="stock"
            :min="0"
            :max="MAX_STOCK"
            :invalid="!!stockError"
          />
          <p v-if="stockError" class="text-destructive text-xs">{{ stockError }}</p>
        </div>
      </div>
      <div class="flex items-center justify-between gap-4 rounded-lg border p-3">
        <div>
          <Label for="product-active">{{ $t('ecommerce.products.active') }}</Label>
          <p class="text-muted-foreground mt-1 text-xs">
            {{ $t('ecommerce.products.activeHint') }}
          </p>
        </div>
        <Switch id="product-active" v-model="active" />
      </div>
    </div>
    <div class="flex justify-end gap-2 p-4">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t('common.save') }}</Button>
    </div>
  </form>
</template>
