<script setup lang="ts">
import { demoAvatars } from '@/lib/demo-avatars'
import { initials } from '@/lib/format'
import DemoState from './DemoState.vue'

const PHOTO_TEAM = [
  { name: 'Emre Arslan', src: demoAvatars.emre },
  { name: 'Ayşe Yıldız', src: demoAvatars.ayse },
  { name: 'Mert Aydın', src: demoAvatars.mert },
  { name: 'Deniz Koç', src: demoAvatars.deniz },
]
const LETTER_TEAM = ['Ali Demir', 'Can Özdemir', 'Selin Doğan', 'Kerem Çelik'].map((name) => ({
  name,
  src: undefined,
}))
const MORE = 5
/** Üst sıra resimli, alt sıra resmi olmayan kişiler. */
const ROWS = [
  {
    label: 'withPicture',
    person: 'Zeynep Kaya',
    src: demoAvatars.zeynep,
    online: { name: 'Mert Aydın', src: demoAvatars.mert },
    team: PHOTO_TEAM,
  },
  {
    label: 'withInitials',
    person: 'Zeynep Kaya',
    src: undefined,
    online: { name: 'Büşra Şahin', src: undefined },
    team: LETTER_TEAM,
  },
]
</script>

<template>
  <div class="grid gap-5 sm:grid-cols-3">
    <template v-for="row in ROWS" :key="row.label">
      <DemoState :label="$t(`gallery.state.${row.label}`)">
        <div class="flex items-center gap-3">
          <PersonAvatar :name="row.person" :src="row.src" />
          <div>
            <p class="text-sm font-medium">{{ row.person }}</p>
            <p class="text-muted-foreground text-xs">{{ $t('uiKit.widgets.role') }}</p>
          </div>
        </div>
      </DemoState>
      <DemoState :label="$t('common.online')">
        <PersonAvatar :name="row.online.name" :src="row.online.src" online />
      </DemoState>
      <DemoState :label="$t('gallery.state.group')">
        <div class="flex -space-x-2">
          <Avatar
            v-for="member in row.team"
            :key="member.name"
            class="ring-card size-9 ring-2"
            :data-tip="member.name"
          >
            <AvatarImage v-if="member.src" :src="member.src" :alt="member.name" />
            <AvatarFallback class="text-xs font-semibold">
              {{ initials(member.name) }}
            </AvatarFallback>
          </Avatar>
          <Avatar class="ring-card size-9 ring-2">
            <AvatarFallback class="bg-primary text-primary-foreground text-xs font-semibold">
              +{{ MORE }}
            </AvatarFallback>
          </Avatar>
        </div>
      </DemoState>
    </template>
  </div>
</template>
