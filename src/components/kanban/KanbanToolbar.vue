<script setup lang="ts">
import { Search } from 'lucide-vue-next'
import { initials } from '@/lib/format'

defineProps<{ people: readonly { id: string; name: string }[] }>()
const search = defineModel<string>('search', { required: true })
const assignee = defineModel<string | null>('assignee', { required: true })
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <div class="relative w-full sm:w-64">
      <Search
        class="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
        aria-hidden="true"
      />
      <Input
        v-model="search"
        type="search"
        class="bg-card pl-9"
        :placeholder="$t('kanban.search')"
        :aria-label="$t('kanban.search')"
      />
    </div>
    <div class="flex items-center gap-1.5" role="group" :aria-label="$t('kanban.filter')">
      <button
        v-for="person in people"
        :key="person.id"
        type="button"
        class="bg-primary/10 text-primary focus-visible:ring-ring/50 aria-pressed:bg-primary aria-pressed:text-primary-foreground flex size-8 items-center justify-center rounded-full text-xs font-semibold transition-colors outline-none focus-visible:ring-3"
        :aria-label="person.name"
        :data-tip="person.name"
        :aria-pressed="assignee === person.id"
        @click="assignee = assignee === person.id ? null : person.id"
      >
        {{ initials(person.name) }}
      </button>
      <Button v-if="assignee" variant="ghost" size="sm" @click="assignee = null">
        {{ $t('kanban.clearFilter') }}
      </Button>
    </div>
  </div>
</template>
