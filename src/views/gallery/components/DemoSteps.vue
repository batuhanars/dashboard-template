<script setup lang="ts">
const STEPS = ['account', 'company', 'team', 'done']

const { t } = useI18n()
const current = ref(1)
const steps = computed(() => STEPS.map((key) => ({ key, label: t(`gallery.widgets.step.${key}`) })))
</script>

<template>
  <div>
    <StepProgress :steps="steps" :current="current" />
    <div class="mt-5 flex gap-2">
      <Button size="sm" variant="outline" :disabled="current === 0" @click="current--">
        {{ $t('common.back') }}
      </Button>
      <Button size="sm" :disabled="current === STEPS.length - 1" @click="current++">
        {{ $t('gallery.widgets.next') }}
      </Button>
    </div>
  </div>
</template>
