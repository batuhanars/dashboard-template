<script setup lang="ts">
const TASKS = ['design', 'review', 'tests', 'release']

const id = useId()
const completed = ref<string[]>(['design'])

const progress = computed(() => Math.round((completed.value.length / TASKS.length) * 100))

function setCompleted(task: string, done: boolean) {
  const others = completed.value.filter((item) => item !== task)
  completed.value = done ? [...others, task] : others
}
</script>

<template>
  <PanelCard :title="$t('uiKit.widgets.tasks')">
    <template #actions>
      <span class="text-muted-foreground text-xs tabular-nums">
        {{ completed.length }}/{{ TASKS.length }}
      </span>
    </template>
    <ProgressBar :value="progress" :label="$t('uiKit.widgets.tasks')" />
    <ul class="mt-4 space-y-3">
      <li v-for="task in TASKS" :key="task" class="flex items-center gap-3">
        <Checkbox
          :id="`${id}-${task}`"
          :model-value="completed.includes(task)"
          @update:model-value="setCompleted(task, $event === true)"
        />
        <Label
          :for="`${id}-${task}`"
          class="font-normal"
          :class="completed.includes(task) && 'text-muted-foreground line-through'"
        >
          {{ $t(`uiKit.widgets.task.${task}`) }}
        </Label>
      </li>
    </ul>
  </PanelCard>
</template>
