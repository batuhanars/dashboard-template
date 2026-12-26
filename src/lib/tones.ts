export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

/** Yumuşak zemin + okunur metin: rozet, uyarı ve ikon kutularında ortak kullanılır. */
export const toneClass: Record<Tone, string> = {
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-destructive/10 text-destructive',
  info: 'bg-info/10 text-info',
  neutral: 'bg-muted text-muted-foreground',
}

/** Yumuşak zeminli blokların belirgin kenarı. */
export const toneBorderClass: Record<Tone, string> = {
  success: 'border-success/50',
  warning: 'border-warning/50',
  danger: 'border-destructive/50',
  info: 'border-info/50',
  neutral: 'border-muted-foreground/40',
}

export const toneBarClass: Record<Tone, string> = {
  success: 'bg-chart-success',
  warning: 'bg-chart-warning',
  danger: 'bg-chart-danger',
  info: 'bg-chart-1',
  neutral: 'bg-chart-muted',
}
