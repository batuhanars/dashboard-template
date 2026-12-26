import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** DatePicker ve DateRangePicker'ın ortak görünümü. */
export const POPOVER_CLASS =
  'bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 z-50 max-h-(--reka-popover-content-available-height) overflow-y-auto rounded-xl border shadow-lg motion-reduce:animate-none'

export const NAV_BUTTON_CLASS = cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'size-8')

export const WEEKDAY_CLASS = 'text-muted-foreground h-8 w-9 text-xs font-medium'

export const DAY_CLASS =
  'hover:bg-accent focus-visible:ring-ring/50 data-[today]:not-data-[selected]:text-primary flex size-9 cursor-pointer items-center justify-center text-sm tabular-nums outline-none select-none focus-visible:ring-3 data-[outside-view]:invisible data-[today]:font-bold data-[disabled]:pointer-events-none data-[disabled]:opacity-40'
