<script setup lang="ts">
import { getLocalTimeZone, parseDate, today, type DateValue } from '@internationalized/date'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import {
  CalendarCell,
  CalendarCellTrigger,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHead,
  CalendarGridRow,
  CalendarHeadCell,
  CalendarHeader,
  CalendarHeading,
  CalendarNext,
  CalendarPrev,
  CalendarRoot,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from 'reka-ui'
import { DAY_CLASS, NAV_BUTTON_CLASS, POPOVER_CLASS, WEEKDAY_CLASS } from '@/lib/calendar-styles'
import { formatDate } from '@/lib/format'

/** Tek gün seçici. Değer `YYYY-MM-DD`. */
const props = defineProps<{
  id?: string
  placeholder?: string
  /** Seçilebilir en erken ve en geç gün, `YYYY-MM-DD`. */
  min?: string
  max?: string
  disabled?: boolean
  invalid?: boolean
}>()
const model = defineModel<string | null>({ required: true })

const { locale } = useI18n()
const open = ref(false)

const toDate = (value?: string | null) => (value ? parseDate(value) : undefined)
const selected = computed(() => toDate(model.value))
const min = computed(() => toDate(props.min))
const max = computed(() => toDate(props.max))

function select(value: DateValue | undefined) {
  if (value) model.value = value.toString()
  open.value = false
}

function selectToday() {
  select(today(getLocalTimeZone()))
}

const todayDisabled = computed(() => {
  const now = today(getLocalTimeZone())
  return Boolean(
    (min.value && now.compare(min.value) < 0) || (max.value && now.compare(max.value) > 0),
  )
})
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger as-child>
      <Button
        :id="id"
        type="button"
        variant="outline"
        :disabled="disabled"
        :aria-invalid="invalid || undefined"
        class="w-full justify-start bg-transparent px-3 font-normal"
        :class="!model && 'text-muted-foreground'"
      >
        <CalendarDays class="text-muted-foreground" aria-hidden="true" />
        <span class="truncate">
          {{ model ? formatDate(model) : (placeholder ?? $t('picker.pickDate')) }}
        </span>
      </Button>
    </PopoverTrigger>
    <PopoverPortal>
      <PopoverContent
        align="start"
        :side-offset="4"
        :collision-padding="8"
        :aria-label="$t('picker.pickDate')"
        :class="POPOVER_CLASS"
        @open-auto-focus.prevent
      >
        <CalendarRoot
          v-slot="{ weekDays, grid }"
          class="p-3"
          :model-value="selected"
          :default-placeholder="selected"
          :min-value="min"
          :max-value="max"
          :week-starts-on="1"
          :locale="locale"
          :calendar-label="$t('picker.pickDate')"
          weekday-format="short"
          fixed-weeks
          initial-focus
          prevent-deselect
          @update:model-value="select"
        >
          <CalendarHeader class="flex items-center justify-between">
            <CalendarPrev :class="NAV_BUTTON_CLASS" :aria-label="$t('picker.previousMonth')">
              <ChevronLeft />
            </CalendarPrev>
            <CalendarHeading class="text-sm font-semibold" />
            <CalendarNext :class="NAV_BUTTON_CLASS" :aria-label="$t('picker.nextMonth')">
              <ChevronRight />
            </CalendarNext>
          </CalendarHeader>
          <CalendarGrid
            v-for="month in grid"
            :key="month.value.toString()"
            class="mt-2 border-collapse"
          >
            <CalendarGridHead>
              <CalendarGridRow>
                <CalendarHeadCell v-for="day in weekDays" :key="day" :class="WEEKDAY_CLASS">
                  {{ day }}
                </CalendarHeadCell>
              </CalendarGridRow>
            </CalendarGridHead>
            <CalendarGridBody>
              <CalendarGridRow v-for="week in month.rows" :key="week[0].toString()">
                <CalendarCell
                  v-for="date in week"
                  :key="date.toString()"
                  :date="date"
                  class="p-0 text-center"
                >
                  <CalendarCellTrigger
                    :day="date"
                    :month="month.value"
                    :class="[
                      DAY_CLASS,
                      'data-[selected]:bg-primary data-[selected]:text-primary-foreground rounded-md',
                    ]"
                  />
                </CalendarCell>
              </CalendarGridRow>
            </CalendarGridBody>
          </CalendarGrid>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            class="text-primary mt-1 w-full"
            :disabled="todayDisabled"
            @click="selectToday"
          >
            {{ $t('picker.preset.today') }}
          </Button>
        </CalendarRoot>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
