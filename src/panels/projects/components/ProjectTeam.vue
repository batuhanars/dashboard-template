<script setup lang="ts">
import { formatNumber } from '@/lib/format'
import { useProjectsStore } from '../store'
import { totalHours, type Task } from '../tasks'

/** Projede çalışanlar ve kalan işleri */
const props = defineProps<{ tasks: readonly Task[] }>()
const store = useProjectsStore()
const team = computed(() =>
  store.members
    .map((member) => {
      const own = props.tasks.filter(({ assigneeId }) => assigneeId === member.id)
      const open = own.filter(({ status }) => status !== 'done')
      return { ...member, count: own.length, hours: totalHours(open) }
    })
    .filter(({ count }) => count)
    .sort((a, b) => b.hours - a.hours),
)
</script>

<template>
  <PanelCard :title="$t('projects.nav.team')" :subtitle="$t('projects.detail.teamDesc')" flush>
    <ul v-if="team.length" class="divide-border/60 divide-y border-t">
      <li v-for="member in team" :key="member.id" class="flex items-center gap-3 px-5 py-2.5">
        <div class="min-w-0 flex-1">
          <RouterLink
            :to="{ name: 'projects-team', query: { member: member.id } }"
            class="text-sm font-medium hover:underline"
          >
            {{ member.name }}
          </RouterLink>
          <p class="text-muted-foreground text-xs">{{ $t(`projects.role.${member.role}`) }}</p>
        </div>
        <span class="text-sm tabular-nums" :class="!member.hours && 'text-muted-foreground'">
          {{ $t('projects.hours', { count: formatNumber(member.hours) }) }}
        </span>
      </li>
    </ul>
    <EmptyState v-else :title="$t('projects.detail.noTeam')" />
  </PanelCard>
</template>
