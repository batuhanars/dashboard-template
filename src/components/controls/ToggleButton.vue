<script setup lang="ts">
import { buttonVariants, type ButtonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** Basılı kalan düğme: kalın yazı, sessize alma gibi açık/kapalı durumlar için. */
defineProps<{ size?: ButtonVariants['size'] }>()
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <button
    type="button"
    :aria-pressed="model"
    :class="
      cn(
        buttonVariants({ variant: 'outline', size }),
        model &&
          'border-primary bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary dark:border-primary dark:bg-primary/15 dark:hover:bg-primary/20 z-1',
      )
    "
    @click="model = !model"
  >
    <slot />
  </button>
</template>
