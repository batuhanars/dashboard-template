<script setup lang="ts">
const CITIES = ['istanbul', 'ankara', 'izmir', 'bursa', 'antalya']

const id = useId()
const city = ref('istanbul')
const notify = ref(true)
const terms = ref<boolean | 'indeterminate'>(true)
const plan = ref('monthly')
</script>

<template>
  <PanelCard
    :title="$t('uiKit.forms.controls')"
    :subtitle="$t('uiKit.forms.controlsDesc')"
    content-class="space-y-5"
  >
    <div class="grid gap-4 sm:grid-cols-2">
      <div class="space-y-2">
        <Label :for="`${id}-name`">{{ $t('users.columns.name') }}</Label>
        <Input :id="`${id}-name`" :placeholder="$t('uiKit.forms.namePlaceholder')" />
      </div>
      <div class="space-y-2">
        <Label :for="`${id}-city`">{{ $t('uiKit.forms.city') }}</Label>
        <Select v-model="city">
          <SelectTrigger :id="`${id}-city`" class="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem v-for="item in CITIES" :key="item" :value="item">
              {{ $t(`uiKit.city.${item}`) }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div class="space-y-2">
        <Label :for="`${id}-disabled`">{{ $t('uiKit.forms.disabled') }}</Label>
        <Input :id="`${id}-disabled`" disabled model-value="PRJ-2026-001" />
      </div>
      <div class="space-y-2">
        <Label>{{ $t('uiKit.forms.billing') }}</Label>
        <Tabs v-model="plan">
          <TabsList class="w-full">
            <TabsTrigger value="monthly">{{ $t('uiKit.forms.monthly') }}</TabsTrigger>
            <TabsTrigger value="yearly">{{ $t('uiKit.forms.yearly') }}</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </div>
    <Separator />
    <div class="flex items-center justify-between gap-4">
      <Label :for="`${id}-notify`">{{ $t('uiKit.forms.notify') }}</Label>
      <Switch :id="`${id}-notify`" v-model="notify" />
    </div>
    <div class="flex items-center gap-2">
      <Checkbox :id="`${id}-terms`" v-model="terms" />
      <Label :for="`${id}-terms`">{{ $t('uiKit.forms.terms') }}</Label>
    </div>
  </PanelCard>
</template>
