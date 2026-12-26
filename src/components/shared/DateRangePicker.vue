<script setup lang="ts">
import { getLocalTimeZone, parseDate, today, type DateValue } from '@internationalized/date'
import { CalendarRange, ChevronLeft, ChevronRight, X } from 'lucide-vue-next'
import {
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
  RangeCalendarCell,
  RangeCalendarCellTrigger,
  RangeCalendarGrid,
  RangeCalendarGridBody,
  RangeCalendarGridHead,
  RangeCalendarGridRow,
  RangeCalendarHeadCell,
  RangeCalendarHeader,
  RangeCalendarNext,
  RangeCalendarPrev,
  RangeCalendarRoot,
  type DateRange as CalendarRangeValue,
} from 'reka-ui'
import { DAY_CLASS, NAV_BUTTON_CLASS, POPOVER_CLASS, WEEKDAY_CLASS } from '@/lib/calendar-styles'
import {
  DATE_RANGE_PRESETS,
  presetOf,
  presetRange,
  type DateRange,
  type DateRangePreset,
} from '@/lib/date-range'
import { formatDate } from '@/lib/format'

/** Tarih aralığı: hazır aralıklar ve takvim tek pencerede. Yarım seçim uygulanmaz. */
defineProps<{
  id?: string
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  /** Aralığı kaldırma düğmesi çizilir. */
  clearable?: boolean
  /** Pencerenin hizası: kutu sayfanın sağındaysa `end`. */
  align?: 'start' | 'end'
}>()
const model = defineModel<DateRange | null>({ required: true })

const { t, locale } = useI18n()
const isWide = useMediaQuery('(min-width: 768px)')
const months = computed(() => (isWide.value ? 2 : 1))
const open = ref(false)
const draft = shallowRef<CalendarRangeValue>({ start: undefined, end: undefined })

const preset = computed(() => (model.value ? presetOf(model.value) : null))
const label = computed(() => {
  if (!model.value) return null
  const { from, to } = model.value
  return from === to ? formatDate(from) : `${formatDate(from)} – ${formatDate(to)}`
})

/** Son ay sağda durur: aralığın bittiği ay ve öncesi birlikte görünür. */
const firstMonth = computed<DateValue>(() => {
  const last = model.value ? parseDate(model.value.to) : today(getLocalTimeZone())
  return last.set({ day: 1 }).subtract({ months: months.value - 1 })
})

watch(open, (isOpen) => {
  if (!isOpen) return
  draft.value = {
    start: model.value ? parseDate(model.value.from) : undefined,
    end: model.value ? parseDate(model.value.to) : undefined,
  }
})

function apply(range: DateRange) {
  model.value = range
  open.value = false
}

function select(value: CalendarRangeValue) {
  draft.value = value
  if (value.start && value.end) apply({ from: value.start.toString(), to: value.end.toString() })
}

const selectPreset = (value: DateRangePreset) => apply(presetRange(value))

const monthTitle = (date: DateValue) =>
  new Intl.DateTimeFormat(locale.value, { month: 'long', year: 'numeric' }).format(
    date.toDate(getLocalTimeZone()),
  )
const hint = computed(() =>
  t(draft.value.start && !draft.value.end ? 'picker.pickEnd' : 'picker.pickStart'),
)
</script>

<template>
  <div class="relative">
    <PopoverRoot v-model:open="open">
      <PopoverTrigger as-child>
        <Button
          :id="id"
          type="button"
          variant="outline"
          :disabled="disabled"
          :aria-invalid="invalid || undefined"
          class="w-full justify-start bg-transparent px-3 font-normal"
          :class="[!label && 'text-muted-foreground', clearable && 'pr-9']"
        >
          <CalendarRange class="text-muted-foreground" aria-hidden="true" />
          <span class="truncate">{{ label ?? placeholder ?? $t('picker.pickRange') }}</span>
        </Button>
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverContent
          :align="align ?? 'start'"
          :side-offset="4"
          :collision-padding="8"
          :aria-label="$t('picker.pickRange')"
          :class="[POPOVER_CLASS, 'md:flex']"
          @open-auto-focus.prevent
        >
          <div
            class="flex max-w-72 flex-wrap gap-1 border-b p-3 md:w-36 md:shrink-0 md:flex-col md:flex-nowrap md:border-r md:border-b-0"
            role="group"
            :aria-label="$t('picker.presets')"
          >
            <Button
              v-for="value in DATE_RANGE_PRESETS"
              :key="value"
              type="button"
              size="sm"
              variant="ghost"
              :aria-pressed="preset === value"
              class="aria-pressed:bg-primary/10 aria-pressed:text-primary md:justify-start"
              @click="selectPreset(value)"
            >
              {{ $t(`picker.preset.${value}`) }}
            </Button>
          </div>
          <RangeCalendarRoot
            v-slot="{ weekDays, grid }"
            class="p-3"
            :model-value="draft"
            :default-placeholder="firstMonth"
            :number-of-months="months"
            :week-starts-on="1"
            :locale="locale"
            :calendar-label="$t('picker.pickRange')"
            weekday-format="short"
            fixed-weeks
            initial-focus
            @update:model-value="select"
          >
            <RangeCalendarHeader class="flex items-center justify-between">
              <RangeCalendarPrev :class="NAV_BUTTON_CLASS" :aria-label="$t('picker.previousMonth')">
                <ChevronLeft />
              </RangeCalendarPrev>
              <p class="text-muted-foreground text-xs" aria-live="polite">{{ hint }}</p>
              <RangeCalendarNext :class="NAV_BUTTON_CLASS" :aria-label="$t('picker.nextMonth')">
                <ChevronRight />
              </RangeCalendarNext>
            </RangeCalendarHeader>
            <div class="mt-1 flex justify-center gap-6">
              <div v-for="month in grid" :key="month.value.toString()">
                <p class="mb-1 text-center text-sm font-semibold" aria-hidden="true">
                  {{ monthTitle(month.value) }}
                </p>
                <RangeCalendarGrid class="border-collapse">
                  <RangeCalendarGridHead>
                    <RangeCalendarGridRow>
                      <RangeCalendarHeadCell
                        v-for="day in weekDays"
                        :key="day"
                        :class="WEEKDAY_CLASS"
                      >
                        {{ day }}
                      </RangeCalendarHeadCell>
                    </RangeCalendarGridRow>
                  </RangeCalendarGridHead>
                  <RangeCalendarGridBody>
                    <RangeCalendarGridRow v-for="week in month.rows" :key="week[0].toString()">
                      <RangeCalendarCell
                        v-for="date in week"
                        :key="date.toString()"
                        :date="date"
                        class="p-0 py-0.5 text-center"
                      >
                        <RangeCalendarCellTrigger
                          :day="date"
                          :month="month.value"
                          :class="[
                            DAY_CLASS,
                            'data-[highlighted]:bg-primary/10 data-[selected]:bg-primary/10 data-[selection-end]:bg-primary data-[selection-end]:text-primary-foreground data-[selection-start]:bg-primary data-[selection-start]:text-primary-foreground data-[selection-end]:rounded-r-md data-[selection-start]:rounded-l-md',
                          ]"
                        />
                      </RangeCalendarCell>
                    </RangeCalendarGridRow>
                  </RangeCalendarGridBody>
                </RangeCalendarGrid>
              </div>
            </div>
          </RangeCalendarRoot>
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
    <button
      v-if="clearable && model && !disabled"
      type="button"
      class="text-muted-foreground hover:text-foreground absolute inset-y-0 right-0 flex w-9 items-center justify-center"
      :aria-label="$t('picker.clear')"
      @click="model = null"
    >
      <X class="size-3.5" />
    </button>
  </div>
</template>
