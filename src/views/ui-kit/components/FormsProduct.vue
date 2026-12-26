<script setup lang="ts">
import { Globe, Store, Truck } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { parseDecimal } from '@/lib/decimal'
import { formatDecimal } from '@/lib/format'

const TAGS = ['new', 'sale', 'gift', 'eco'] as const
type Tag = (typeof TAGS)[number]
const CHANNELS = [
  { value: 'online', icon: Globe },
  { value: 'store', icon: Store },
  { value: 'both', icon: Truck },
] as const
type Channel = (typeof CHANNELS)[number]['value']
interface Option {
  id: string
  name: string
  stock: number | null
}

const { t } = useI18n()
const id = useId()

let nextId = 1
const createOption = (): Option => ({ id: `option-${nextId++}`, name: '', stock: 1 })
const blank = () => ({
  name: '',
  priceText: '',
  description: '',
  channel: 'both' as Channel | null,
  tags: ['new'] as Tag[],
  options: [createOption()],
  isActive: true,
})

const image = ref<File | null>(null)
const form = ref(blank())
const isSubmitted = ref(false)

const channels = computed(() =>
  CHANNELS.map((item) => ({ ...item, label: t(`uiKit.forms.product.channel.${item.value}`) })),
)
const tags = computed(() =>
  TAGS.map((value) => ({ value, label: t(`uiKit.forms.product.tag.${value}`) })),
)
const errors = computed(() => {
  if (!isSubmitted.value) return { name: '', price: '', options: '' }
  const { name, priceText, options } = form.value
  const isComplete = options.every((option) => option.name.trim() && option.stock !== null)
  return {
    name: name.trim() ? '' : t('validation.required'),
    price: parseDecimal(priceText) ? '' : t('uiKit.forms.product.invalidPrice'),
    options: isComplete ? '' : t('uiKit.forms.product.invalidOptions'),
  }
})

function reset() {
  form.value = blank()
  image.value = null
  isSubmitted.value = false
}
function submit() {
  isSubmitted.value = true
  if (Object.values(errors.value).some(Boolean)) return
  toast.success(t('uiKit.forms.product.saved', { name: form.value.name.trim() }))
  reset()
}
</script>

<template>
  <PanelCard :title="$t('uiKit.forms.product.title')" :subtitle="$t('uiKit.forms.product.desc')">
    <form class="space-y-5" novalidate @submit.prevent="submit">
      <div class="grid items-start gap-5 sm:grid-cols-[14rem_minmax(0,1fr)]">
        <ImageInput v-model="image" :label="$t('uiKit.forms.product.image')" />
        <div class="space-y-4">
          <div class="space-y-1.5">
            <Label :for="`${id}-name`">{{ $t('uiKit.forms.product.name') }}</Label>
            <Input :id="`${id}-name`" v-model="form.name" :aria-invalid="!!errors.name" />
            <p v-if="errors.name" class="text-destructive text-xs">{{ errors.name }}</p>
          </div>
          <div class="space-y-1.5">
            <Label :for="`${id}-price`">{{ $t('uiKit.forms.product.price') }}</Label>
            <Input
              :id="`${id}-price`"
              v-model="form.priceText"
              inputmode="decimal"
              :placeholder="formatDecimal(0, 2)"
              :aria-invalid="!!errors.price"
            />
            <p v-if="errors.price" class="text-destructive text-xs">{{ errors.price }}</p>
          </div>
        </div>
      </div>
      <div class="space-y-1.5">
        <Label :for="`${id}-description`">{{ $t('uiKit.forms.product.description') }}</Label>
        <TextArea :id="`${id}-description`" v-model="form.description" rows="2" />
      </div>
      <div class="space-y-2">
        <p class="text-sm font-medium">{{ $t('uiKit.forms.product.options') }}</p>
        <RepeatableRows
          v-slot="{ item, index, update }"
          v-model="form.options"
          :create="createOption"
          :add-label="$t('uiKit.forms.product.addOption')"
        >
          <div class="flex gap-2">
            <Input
              :model-value="item.name"
              :placeholder="$t('uiKit.forms.product.optionPlaceholder')"
              :aria-label="`${$t('uiKit.forms.product.option')} ${index + 1}`"
              :aria-invalid="!!errors.options && !item.name.trim()"
              @update:model-value="update({ name: String($event) })"
            />
            <div class="w-32 shrink-0">
              <NumberStepper
                :id="`${id}-${item.id}`"
                :model-value="item.stock"
                :min="0"
                :aria-label="`${$t('uiKit.forms.product.stock')} ${index + 1}`"
                :invalid="!!errors.options && item.stock === null"
                @update:model-value="update({ stock: $event })"
              />
            </div>
          </div>
        </RepeatableRows>
        <p v-if="errors.options" class="text-destructive text-xs">{{ errors.options }}</p>
      </div>
      <div class="space-y-2">
        <p class="text-sm font-medium">{{ $t('uiKit.forms.product.channel.label') }}</p>
        <ChoiceGroup
          v-model="form.channel"
          :items="channels"
          :label="$t('uiKit.forms.product.channel.label')"
          cards
        />
      </div>
      <div class="space-y-2">
        <Label :for="`${id}-tags`">{{ $t('uiKit.forms.product.tags') }}</Label>
        <MultiSelect :id="`${id}-tags`" v-model="form.tags" :items="tags" />
      </div>
      <div class="flex flex-wrap items-center gap-3 border-t pt-4">
        <Switch :id="`${id}-active`" v-model="form.isActive" />
        <Label :for="`${id}-active`">{{ $t('uiKit.forms.product.active') }}</Label>
        <div class="ml-auto flex gap-2">
          <Button type="button" variant="ghost" @click="reset">
            {{ $t('uiKit.forms.reset') }}
          </Button>
          <Button type="submit">{{ $t('common.save') }}</Button>
        </div>
      </div>
    </form>
  </PanelCard>
</template>
