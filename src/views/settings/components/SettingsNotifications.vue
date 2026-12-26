<script setup lang="ts">
import SettingRow from './SettingRow.vue'
import { DIGESTS, TOPICS, useNotificationSettings } from './useNotificationSettings'

const CHANNELS = ['email', 'push', 'marketing'] as const

const { t } = useI18n()
const id = useId()
const { settings, today, update, toggleTopic, pauseState } = useNotificationSettings()

const topics = computed(() =>
  TOPICS.map((value) => ({ value, label: t(`settings.notifications.topic.${value}`) })),
)
</script>

<template>
  <PanelCard
    :title="$t('settings.notifications.title')"
    :subtitle="$t('settings.notifications.subtitle')"
    flush
    content-class="divide-y border-t"
  >
    <SettingRow
      v-for="channel in CHANNELS"
      :key="channel"
      :title="$t(`settings.notifications.${channel}`)"
      :description="$t(`settings.notifications.${channel}Desc`)"
      :label-for="`${id}-${channel}`"
    >
      <Switch
        :id="`${id}-${channel}`"
        :model-value="settings[channel]"
        @update:model-value="update({ [channel]: $event })"
      />
    </SettingRow>
    <SettingRow
      :title="$t('settings.notifications.digest')"
      :description="$t('settings.notifications.digestDesc')"
      :label-for="`${id}-digest`"
    >
      <Select v-model="settings.digest" :disabled="!settings.email">
        <SelectTrigger :id="`${id}-digest`" class="w-full sm:w-44"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem v-for="item in DIGESTS" :key="item" :value="item">
            {{ $t(`settings.notifications.digests.${item}`) }}
          </SelectItem>
        </SelectContent>
      </Select>
    </SettingRow>
    <SettingRow
      :title="$t('settings.notifications.topics')"
      :description="$t('settings.notifications.topicsDesc')"
    >
      <ChipToggle
        :items="topics"
        :selected="settings.topics"
        :label="$t('settings.notifications.topics')"
        @toggle="toggleTopic"
      />
    </SettingRow>
    <SettingRow
      :title="$t('settings.notifications.pause')"
      :description="$t('settings.notifications.pauseDesc')"
    >
      <template v-if="pauseState" #badge>
        <StatusBadge :tone="pauseState === 'paused' ? 'warning' : 'info'" class="ml-1.5">
          {{ $t(`settings.notifications.${pauseState}`) }}
        </StatusBadge>
      </template>
      <div class="w-full space-y-2 sm:w-80">
        <div class="grid grid-cols-2 gap-2">
          <div class="space-y-1.5">
            <Label :for="`${id}-from`">{{ $t('settings.notifications.pauseFrom') }}</Label>
            <DatePicker
              :id="`${id}-from`"
              v-model="settings.pauseFrom"
              class="w-full"
              :min="today"
              :max="settings.pauseTo ?? undefined"
            />
          </div>
          <div class="space-y-1.5">
            <Label :for="`${id}-to`">{{ $t('settings.notifications.pauseTo') }}</Label>
            <DatePicker
              :id="`${id}-to`"
              v-model="settings.pauseTo"
              class="w-full"
              :min="settings.pauseFrom ?? today"
            />
          </div>
        </div>
        <Button
          v-if="settings.pauseFrom || settings.pauseTo"
          variant="ghost"
          size="sm"
          class="-ml-2"
          @click="update({ pauseFrom: null, pauseTo: null })"
        >
          {{ $t('settings.notifications.pauseClear') }}
        </Button>
      </div>
    </SettingRow>
  </PanelCard>
</template>
