<script setup lang="ts">
import { CircleHelp } from 'lucide-vue-next'
import DemoState from './DemoState.vue'

const id = useId()
const limit = ref<number | null>(100)
</script>

<template>
  <div class="grid gap-5 sm:grid-cols-2">
    <DemoState :label="$t('gallery.state.info')">
      <div class="flex items-center gap-1 text-sm font-medium">
        {{ $t('gallery.demo.vat') }}
        <PopoverCard :title="$t('gallery.demo.vat')" align="start">
          <template #trigger>
            <Button
              variant="ghost"
              size="icon-sm"
              class="text-muted-foreground"
              :aria-label="$t('gallery.demo.moreInfo')"
            >
              <CircleHelp />
            </Button>
          </template>
          <p class="text-muted-foreground">{{ $t('gallery.demo.vatDesc') }}</p>
        </PopoverCard>
      </div>
    </DemoState>
    <DemoState :label="$t('gallery.state.withForm')">
      <PopoverCard :title="$t('gallery.demo.limit')" align="start">
        <template #trigger>
          <Button variant="outline">{{ $t('gallery.demo.limit') }}: {{ limit ?? '–' }}</Button>
        </template>
        <template #default="{ close }">
          <Label :for="`${id}-limit`" class="sr-only">{{ $t('gallery.demo.limit') }}</Label>
          <NumberStepper :id="`${id}-limit`" v-model="limit" :min="0" :step="10" />
          <Button size="sm" class="mt-3 w-full" @click="close">{{ $t('common.apply') }}</Button>
        </template>
      </PopoverCard>
    </DemoState>
  </div>
</template>
