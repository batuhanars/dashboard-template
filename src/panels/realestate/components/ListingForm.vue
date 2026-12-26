<script setup lang="ts">
import { isHome, type Listing, type ListingDraft } from '../listings'
import ChipToggle from './ChipToggle.vue'
import ChoiceSelect from './ChoiceSelect.vue'
import { useChoices } from './useChoices'
import { useListingForm } from './useListingForm'

const props = defineProps<{ initial: Listing | null }>()
const emit = defineEmits<{ save: [draft: ListingDraft]; cancel: [] }>()

const choices = useChoices()
const { purposes, kinds, features: featureItems, districts, agents } = choices
const form = useListingForm(props.initial, (draft) => emit('save', draft))
const { purpose, kind, district, agentId, description, features } = form
</script>

<template>
  <form class="flex min-h-0 flex-1 flex-col" novalidate @submit="form.submit">
    <div class="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-4">
      <FormField name="title" :label="$t('realestate.form.title')" />
      <div class="grid grid-cols-2 items-start gap-3">
        <ChoiceSelect
          id="listing-purpose"
          v-model="purpose"
          :label="$t('realestate.form.purpose')"
          :items="purposes"
        />
        <ChoiceSelect
          id="listing-kind"
          v-model="kind"
          :label="$t('realestate.form.kind')"
          :items="kinds"
        />
        <ChoiceSelect
          id="listing-district"
          v-model="district"
          :label="$t('realestate.form.district')"
          :items="districts"
        />
        <FormField name="neighborhood" :label="$t('realestate.form.neighborhood')" />
        <FormField
          name="price"
          inputmode="decimal"
          :label="$t(purpose === 'rent' ? 'realestate.form.rent' : 'realestate.form.price')"
        />
        <FormField name="area" inputmode="decimal" :label="$t('realestate.form.area')" />
        <FormField
          v-if="isHome(kind)"
          name="rooms"
          inputmode="numeric"
          :label="$t('realestate.form.rooms')"
        />
        <FormField
          v-if="kind !== 'land'"
          name="buildingAge"
          inputmode="numeric"
          :label="$t('realestate.form.buildingAge')"
        />
      </div>
      <div class="space-y-1.5">
        <p class="text-sm leading-none font-medium">{{ $t('realestate.form.features') }}</p>
        <ChipToggle
          :items="featureItems"
          :selected="features"
          :label="$t('realestate.form.features')"
          @toggle="form.toggleFeature"
        />
      </div>
      <div class="space-y-1.5">
        <Label for="listing-description">{{ $t('realestate.form.description') }}</Label>
        <TextArea id="listing-description" v-model="description" rows="3" maxlength="600" />
      </div>
      <FormField name="ownerName" :label="$t('realestate.form.ownerName')" />
      <FormField
        name="ownerPhone"
        type="tel"
        placeholder="05xx xxx xx xx"
        :label="$t('realestate.form.ownerPhone')"
      />
      <ChoiceSelect
        id="listing-agent"
        v-model="agentId"
        :label="$t('realestate.agent')"
        :items="agents"
      />
    </div>
    <div class="flex justify-end gap-2 border-t p-4">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">
        {{ $t(initial ? 'common.save' : 'realestate.form.publish') }}
      </Button>
    </div>
  </form>
</template>
