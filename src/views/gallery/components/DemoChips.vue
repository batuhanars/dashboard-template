<script setup lang="ts">
const FEATURES = ['parking', 'elevator', 'balcony', 'garden', 'pool'] as const
type Feature = (typeof FEATURES)[number]

const { t } = useI18n()
const features = ref<Feature[]>(['parking', 'balcony'])
const items = computed(() =>
  FEATURES.map((value) => ({ value, label: t(`gallery.forms.feature.${value}`) })),
)
function toggle(value: Feature) {
  features.value = features.value.includes(value)
    ? features.value.filter((item) => item !== value)
    : [...features.value, value]
}
</script>

<template>
  <ChipToggle
    :items="items"
    :selected="features"
    :label="$t('gallery.forms.features')"
    @toggle="toggle"
  />
</template>
