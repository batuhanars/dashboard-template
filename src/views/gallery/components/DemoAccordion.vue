<script setup lang="ts">
const QUESTIONS = ['shipping', 'returns', 'invoice'] as const

const { t } = useI18n()
const opened = ref<(typeof QUESTIONS)[number][]>(['shipping'])
const items = computed(() =>
  QUESTIONS.map((value) => ({ value, title: t(`gallery.demo.faq.${value}`) })),
)
</script>

<template>
  <AccordionList v-slot="{ item }" v-model="opened" :items="items">
    {{ $t(`gallery.demo.faq.${item.value}Answer`) }}
  </AccordionList>
</template>
