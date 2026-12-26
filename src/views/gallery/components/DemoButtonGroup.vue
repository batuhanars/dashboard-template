<script setup lang="ts">
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import DemoState from './DemoState.vue'
</script>

<template>
  <div class="grid gap-5 sm:grid-cols-2">
    <DemoState :label="$t('gallery.state.joined')">
      <ButtonGroup :label="$t('gallery.demo.period')">
        <Button variant="outline" size="icon" :aria-label="$t('common.back')">
          <ChevronLeft />
        </Button>
        <Button variant="outline">{{ $t('common.today') }}</Button>
        <Button variant="outline" size="icon" :aria-label="$t('gallery.widgets.next')">
          <ChevronRight />
        </Button>
      </ButtonGroup>
    </DemoState>
    <DemoState :label="$t('gallery.state.withMenu')">
      <ButtonGroup :label="$t('common.save')">
        <Button @click="toast.success($t('gallery.feedback.toast.success'))">
          {{ $t('common.save') }}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button
              size="icon"
              class="border-l-primary-foreground/30 border-l"
              :aria-label="$t('common.actions')"
            >
              <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>{{ $t('gallery.demo.saveDraft') }}</DropdownMenuItem>
            <DropdownMenuItem>{{ $t('gallery.demo.saveCopy') }}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>
    </DemoState>
  </div>
</template>
