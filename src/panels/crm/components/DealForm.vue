<script setup lang="ts">
import {
  BOARD_STAGES,
  LOSS_REASONS,
  PRODUCTS,
  STEP_TYPES,
  type DealDraft,
  type DealStage,
} from '../deals'
import { useCrmStore } from '../store'
import { useDealForm } from './useDealForm'

const props = defineProps<{ initial: DealDraft }>()
const emit = defineEmits<{ save: [draft: DealDraft]; cancel: [] }>()

const { t } = useI18n()
const store = useCrmStore()
const { fields, errors, isOpen, submit } = useDealForm(props.initial, (draft) =>
  emit('save', draft),
)
const { companyId, product, value, stage, lossReason, ownerId, expectedClose } = fields
const { stepType, stepDate, note } = fields

const STAGES: DealStage[] = [...BOARD_STAGES, 'lost']
const companies = computed(() =>
  store.companies.map(({ id, name, sector }) => ({
    value: id,
    label: name,
    hint: t(`crm.sector.${sector}`),
  })),
)
</script>

<template>
  <form class="min-h-0 flex-1 overflow-y-auto" novalidate @submit.prevent="submit">
    <div class="space-y-4 px-4 pb-2">
      <div class="space-y-1.5">
        <Label for="deal-company">{{ $t('crm.field.company') }}</Label>
        <SearchSelect
          id="deal-company"
          v-model="companyId"
          :items="companies"
          :invalid="!!errors.companyId"
          :placeholder="$t('crm.form.pickCompany')"
        />
        <p v-if="errors.companyId" class="text-destructive text-xs">{{ errors.companyId }}</p>
      </div>
      <div class="grid grid-cols-2 items-start gap-3">
        <div class="space-y-1.5">
          <Label for="deal-product">{{ $t('crm.field.product') }}</Label>
          <Select v-model="product">
            <SelectTrigger id="deal-product" class="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem v-for="item in PRODUCTS" :key="item" :value="item">
                {{ $t(`crm.product.${item}`) }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="space-y-1.5">
          <Label for="deal-value">{{ $t('crm.field.value') }}</Label>
          <Input
            id="deal-value"
            v-model="value"
            inputmode="numeric"
            placeholder="0"
            :aria-invalid="!!errors.value"
          />
          <p v-if="errors.value" class="text-destructive text-xs">{{ errors.value }}</p>
        </div>
      </div>
      <div class="grid grid-cols-2 items-start gap-3">
        <div class="space-y-1.5">
          <Label for="deal-stage">{{ $t('crm.field.stage') }}</Label>
          <Select v-model="stage">
            <SelectTrigger id="deal-stage" class="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem v-for="item in STAGES" :key="item" :value="item">
                {{ $t(`crm.stage.${item}`) }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="space-y-1.5">
          <Label for="deal-owner">{{ $t('crm.field.owner') }}</Label>
          <Select v-model="ownerId">
            <SelectTrigger id="deal-owner" class="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem v-for="rep in store.reps" :key="rep.id" :value="rep.id">
                {{ rep.name }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div v-if="stage === 'lost'" class="space-y-1.5">
        <Label for="deal-loss">{{ $t('crm.field.lossReason') }}</Label>
        <Select v-model="lossReason">
          <SelectTrigger id="deal-loss" class="w-full" :aria-invalid="!!errors.lossReason">
            <SelectValue :placeholder="$t('crm.form.pickReason')" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="item in LOSS_REASONS" :key="item" :value="item">
              {{ $t(`crm.loss.${item}`) }}
            </SelectItem>
          </SelectContent>
        </Select>
        <p v-if="errors.lossReason" class="text-destructive text-xs">{{ errors.lossReason }}</p>
      </div>
      <template v-if="isOpen">
        <div class="space-y-1.5">
          <Label for="deal-close">{{ $t('crm.field.expectedClose') }}</Label>
          <DatePicker id="deal-close" v-model="expectedClose" class="w-full" />
        </div>
        <div class="grid grid-cols-2 items-start gap-3">
          <div class="space-y-1.5">
            <Label for="deal-step">{{ $t('crm.field.nextStep') }}</Label>
            <Select v-model="stepType">
              <SelectTrigger id="deal-step" class="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{{ $t('crm.step.none') }}</SelectItem>
                <SelectItem v-for="item in STEP_TYPES" :key="item" :value="item">
                  {{ $t(`crm.step.${item}`) }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div v-if="stepType !== 'none'" class="space-y-1.5">
            <Label for="deal-step-date">{{ $t('crm.field.stepDate') }}</Label>
            <DatePicker id="deal-step-date" v-model="stepDate" class="w-full" />
          </div>
        </div>
      </template>
      <div class="space-y-1.5">
        <Label for="deal-note">{{ $t('crm.field.note') }}</Label>
        <TextArea id="deal-note" v-model="note" rows="3" />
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
