<script setup lang="ts">
import { Check } from 'lucide-vue-next'

const STEPS = ['account', 'company', 'team', 'done']

const current = ref(1)
</script>

<template>
  <PanelCard :title="$t('uiKit.widgets.steps')" :subtitle="$t('uiKit.widgets.stepsDesc')">
    <ol class="flex flex-wrap gap-x-3 gap-y-4 sm:flex-nowrap">
      <li
        v-for="(step, i) in STEPS"
        :key="step"
        class="flex min-w-32 flex-1 flex-col gap-2"
        :aria-current="i === current ? 'step' : undefined"
      >
        <span
          class="h-1 rounded-full transition-colors duration-300"
          :class="i <= current ? 'bg-primary' : 'bg-muted'"
        />
        <span class="flex items-center gap-2 text-sm">
          <span
            class="flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors"
            :class="
              i < current
                ? 'bg-primary text-primary-foreground'
                : i === current
                  ? 'bg-primary/10 text-primary'
                  : 'bg-muted text-muted-foreground'
            "
          >
            <Check v-if="i < current" class="size-3.5" />
            <template v-else>{{ i + 1 }}</template>
          </span>
          <span :class="i <= current ? 'font-medium' : 'text-muted-foreground'">
            {{ $t(`uiKit.widgets.step.${step}`) }}
          </span>
        </span>
      </li>
    </ol>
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
