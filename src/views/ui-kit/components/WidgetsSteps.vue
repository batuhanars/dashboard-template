<script setup lang="ts">
const { t } = useI18n()

const STEPS = ['account', 'company', 'team', 'done']

const current = ref(1)
const steps = computed(() => STEPS.map((key) => ({ key, label: t(`uiKit.widgets.step.${key}`) })))
</script>

<template>
  <PanelCard :title="$t('uiKit.widgets.steps')" :subtitle="$t('uiKit.widgets.stepsDesc')">
    <StepProgress :steps="steps" :current="current" />
    <div class="mt-5 flex gap-2">
      <Button size="sm" variant="outline" :disabled="current === 0" @click="current--">
        {{ $t('common.back') }}
      </Button>
      <Button size="sm" :disabled="current === STEPS.length - 1" @click="current++">
        {{ $t('uiKit.widgets.next') }}
      </Button>
    </div>
  </PanelCard>
</template>
