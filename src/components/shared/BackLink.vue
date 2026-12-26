<script setup lang="ts">
import { ArrowLeft } from 'lucide-vue-next'

/** Detaydan listeye dönüş. Listeden gelindiyse süzgeçli adresine, değilse sade listeye gider. */
const props = defineProps<{ to: string }>()
const router = useRouter()

const target = computed(() => {
  const list = router.resolve({ name: props.to }).path
  const previous = router.options.history.state.back
  return typeof previous === 'string' && previous.split('?')[0] === list ? previous : list
})
</script>

<template>
  <RouterLink
    :to="target"
    class="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
  >
    <ArrowLeft class="size-4" aria-hidden="true" />
    <slot />
  </RouterLink>
</template>
