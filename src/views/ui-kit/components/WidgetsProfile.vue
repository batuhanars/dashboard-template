<script setup lang="ts">
import { Ellipsis, Mail } from 'lucide-vue-next'
import { initials } from '@/lib/format'

const NAME = 'Zeynep Kaya'
const TEAM = ['Ali Demir', 'Can Özdemir', 'Selin Doğan', 'Kerem Çelik']

const stats = [
  { key: 'projects', value: 24 },
  { key: 'followers', value: 1280 },
  { key: 'reviews', value: 312 },
]
</script>

<template>
  <PanelCard :title="$t('uiKit.widgets.profile')">
    <template #actions>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button variant="ghost" size="icon-sm" :aria-label="$t('common.actions')">
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>{{ $t('users.actions.view') }}</DropdownMenuItem>
          <DropdownMenuItem>{{ $t('uiKit.widgets.message') }}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </template>

    <div class="flex items-center gap-3">
      <Avatar class="size-12">
        <AvatarFallback class="bg-primary/10 text-primary font-bold">
          {{ initials(NAME) }}
        </AvatarFallback>
      </Avatar>
      <div class="min-w-0">
        <p class="truncate font-semibold">{{ NAME }}</p>
        <p class="text-muted-foreground text-sm">{{ $t('uiKit.widgets.role') }}</p>
      </div>
    </div>

    <dl class="mt-5 grid grid-cols-3 gap-2 text-center">
      <div v-for="stat in stats" :key="stat.key" class="flex flex-col-reverse">
        <dt class="text-muted-foreground text-xs">{{ $t(`uiKit.widgets.stat.${stat.key}`) }}</dt>
        <dd class="font-bold tabular-nums"><AnimatedNumber :value="stat.value" /></dd>
      </div>
    </dl>

    <div class="mt-5 flex items-center justify-between gap-3">
      <TooltipProvider :delay-duration="150">
        <div class="flex -space-x-1">
          <Tooltip v-for="member in TEAM" :key="member">
            <TooltipTrigger as-child>
              <Avatar class="ring-card size-8 ring-2">
                <AvatarFallback class="text-[10px] font-semibold">{{ initials(member) }}</AvatarFallback>
              </Avatar>
            </TooltipTrigger>
            <TooltipContent>{{ member }}</TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
      <Button size="sm" variant="outline"><Mail />{{ $t('uiKit.widgets.message') }}</Button>
    </div>
  </PanelCard>
</template>
