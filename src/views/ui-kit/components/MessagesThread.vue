<script setup lang="ts">
import dayjs from 'dayjs'
import { ArrowDown, ArrowLeft, Check, CheckCheck } from 'lucide-vue-next'
import { groupMessages, type ChatMessage, type Conversation } from '@/lib/messages'
import { formatDate } from '@/lib/format'
import MessagesAvatar from './MessagesAvatar.vue'

const props = defineProps<{
  conversation: Conversation
  typing: boolean
  textOf: (message: ChatMessage) => string
}>()
const emit = defineEmits<{ back: [] }>()

const { t } = useI18n()

const NEAR_BOTTOM_PX = 80
const area = useTemplateRef<HTMLElement>('area')
const hasNewBelow = ref(false)

const days = computed(() => groupMessages(props.conversation.messages))

function dayLabel(day: string): string {
  if (dayjs(day).isSame(dayjs(), 'day')) return t('uiKit.messages.today')
  if (dayjs(day).isSame(dayjs().subtract(1, 'day'), 'day')) return t('common.yesterday')
  return formatDate(day)
}

const timeOf = (message?: ChatMessage) => (message ? dayjs(message.sentAt).format('HH:mm') : '')

function isNearBottom(): boolean {
  const el = area.value
  return !el || el.scrollHeight - el.clientHeight - el.scrollTop < NEAR_BOTTOM_PX
}

function scrollToEnd() {
  area.value?.scrollTo({ top: area.value.scrollHeight })
  hasNewBelow.value = false
}

onMounted(scrollToEnd)

// Eskileri okurken gelen mesaj ekranı kaydırmaz, yalnızca düğmeyle haber verir
watch(
  () => [props.conversation.messages.length, props.typing] as const,
  async ([count], [previousCount]) => {
    const isOwn = props.conversation.messages.at(-1)?.author === 'me'
    const follow = isNearBottom() || (count > previousCount && isOwn)
    await nextTick()
    if (follow) scrollToEnd()
    else if (count > previousCount) hasNewBelow.value = true
  },
)

function onScroll() {
  if (hasNewBelow.value && isNearBottom()) hasNewBelow.value = false
}
</script>

<template>
  <div class="relative flex min-h-0 flex-1 flex-col">
    <header class="flex items-center gap-3 border-b px-4 py-3">
      <Button
        variant="ghost"
        size="icon"
        class="-ml-2 lg:hidden"
        :aria-label="$t('common.back')"
        @click="emit('back')"
      >
        <ArrowLeft />
      </Button>
      <MessagesAvatar :name="conversation.name" :online="conversation.online" />
      <div class="min-w-0">
        <h2 class="truncate text-sm font-semibold">{{ conversation.name }}</h2>
        <p class="text-muted-foreground text-xs">
          {{ $t(conversation.online ? 'uiKit.messages.online' : 'uiKit.messages.offline') }}
        </p>
      </div>
    </header>

    <div
      ref="area"
      role="log"
      tabindex="0"
      :aria-label="$t('uiKit.messages.thread', { name: conversation.name })"
      class="focus-visible:ring-ring/50 min-h-0 flex-1 space-y-4 overflow-y-auto p-4 outline-none focus-visible:ring-3 focus-visible:ring-inset sm:px-6"
      @scroll.passive="onScroll"
    >
      <section v-for="day in days" :key="day.day" class="space-y-4">
        <p class="text-muted-foreground flex items-center gap-3 text-xs">
          <span class="bg-border h-px flex-1" />
          {{ dayLabel(day.day) }}
          <span class="bg-border h-px flex-1" />
        </p>
        <div
          v-for="group in day.groups"
          :key="group.id"
          class="flex flex-col gap-1"
          :class="group.author === 'me' ? 'items-end' : 'items-start'"
        >
          <span class="sr-only">
            {{ group.author === 'me' ? $t('uiKit.messages.you') : conversation.name }}
          </span>
          <p
            v-for="message in group.messages"
            :key="message.id"
            class="animate-in fade-in-0 slide-in-from-bottom-1 max-w-[85%] rounded-2xl px-3.5 py-2 text-sm wrap-anywhere whitespace-pre-wrap motion-reduce:animate-none sm:max-w-[70%]"
            :class="
              group.author === 'me'
                ? 'bg-primary text-primary-foreground last-of-type:rounded-br-sm'
                : 'bg-muted last-of-type:rounded-bl-sm'
            "
            v-text="textOf(message)"
          />
          <span class="text-muted-foreground flex items-center gap-1 text-xs tabular-nums">
            {{ timeOf(group.messages.at(-1)) }}
            <template v-if="group.author === 'me'">
              <CheckCheck
                v-if="group.messages.at(-1)?.seen"
                class="text-primary size-3.5"
                aria-hidden="true"
              />
              <Check v-else class="size-3.5" aria-hidden="true" />
              <span class="sr-only">
                {{
                  $t(group.messages.at(-1)?.seen ? 'uiKit.messages.seen' : 'uiKit.messages.sent')
                }}
              </span>
            </template>
          </span>
        </div>
      </section>
      <div v-if="typing" class="bg-muted flex w-fit gap-1 rounded-2xl rounded-bl-sm px-4 py-3">
        <span class="sr-only">{{ $t('uiKit.messages.typing') }}</span>
        <span
          v-for="dot in 3"
          :key="dot"
          class="bg-muted-foreground size-1.5 animate-bounce rounded-full motion-reduce:animate-none"
          :style="{ animationDelay: `${dot * 120}ms` }"
        />
      </div>
    </div>

    <Button
      v-if="hasNewBelow"
      size="sm"
      class="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full shadow-lg"
      @click="scrollToEnd"
    >
      <ArrowDown />
      {{ $t('uiKit.messages.newBelow') }}
    </Button>
  </div>
</template>
