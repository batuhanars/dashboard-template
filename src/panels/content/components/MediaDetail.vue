<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'
import { formatDate } from '@/lib/format'
import { formatBytes, type Media } from '../media'
import type { MediaRow } from './useGalleryPage'

const props = defineProps<{ item: MediaRow }>()
defineEmits<{ save: [changes: Pick<Media, 'name' | 'alt'>]; remove: [] }>()

const id = useId()
const name = ref(props.item.name)
const alt = ref(props.item.alt)
const isChanged = computed(() => name.value !== props.item.name || alt.value !== props.item.alt)
</script>

<template>
  <form
    class="flex min-h-0 flex-1 flex-col"
    @submit.prevent="$emit('save', { name: name.trim(), alt: alt.trim() })"
  >
    <div class="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 pb-4">
      <img
        :src="item.src"
        :alt="item.alt"
        class="bg-muted max-h-72 w-full rounded-lg border object-contain"
      />
      <p class="text-muted-foreground text-xs">
        {{ item.width }} × {{ item.height }} · {{ formatBytes(item.bytes, $i18n.locale) }} ·
        {{ formatDate(item.createdAt) }}
      </p>
      <div class="space-y-1.5">
        <Label :for="`${id}-alt`">{{ $t('editor.image.alt') }}</Label>
        <TextArea
          :id="`${id}-alt`"
          v-model="alt"
          rows="2"
          :placeholder="$t('editor.image.altPlaceholder')"
        />
        <p class="text-muted-foreground text-xs">{{ $t('editor.image.altHint') }}</p>
      </div>
      <div class="space-y-1.5">
        <Label :for="`${id}-name`">{{ $t('content.media.name') }}</Label>
        <Input :id="`${id}-name`" v-model="name" spellcheck="false" />
      </div>
      <div>
        <h3 class="text-sm font-medium">{{ $t('content.media.uses') }}</h3>
        <ul v-if="item.uses.length" class="mt-2 divide-y rounded-lg border">
          <li v-for="use in item.uses" :key="use.id" class="px-3 py-2 text-sm">
            <RouterLink
              :to="{ name: `content-${use.kind}`, params: { id: use.id } }"
              class="hover:text-primary font-medium"
            >
              {{ use.title }}
            </RouterLink>
            <p class="text-muted-foreground text-xs">{{ $t(`content.media.kind.${use.kind}`) }}</p>
          </li>
        </ul>
        <p v-else class="text-muted-foreground mt-1 text-sm">{{ $t('content.media.notUsed') }}</p>
      </div>
    </div>
    <div class="space-y-3 border-t p-4">
      <p v-if="item.uses.length" class="text-muted-foreground text-xs">
        {{ $t('content.media.inUse') }}
      </p>
      <div class="flex justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          class="text-destructive"
          :disabled="!!item.uses.length"
          @click="$emit('remove')"
        >
          <Trash2 />{{ $t('common.delete') }}
        </Button>
        <Button type="submit" :disabled="!isChanged || !name.trim()">{{
          $t('common.save')
        }}</Button>
      </div>
    </div>
  </form>
</template>
