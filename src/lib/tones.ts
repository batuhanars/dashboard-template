export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

/** Yumuşak zemin + okunur metin: rozet, uyarı ve ikon kutularında ortak kullanılır. */
export const toneClass: Record<Tone, string> = {
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-destructive/10 text-destructive',
  info: 'bg-info/10 text-info',
  neutral: 'bg-muted text-muted-foreground',
}

export const toneBarClass: Record<Tone, string> = {
  success: 'bg-chart-success',
  warning: 'bg-chart-warning',
  danger: 'bg-chart-danger',
  info: 'bg-chart-1',
  neutral: 'bg-chart-muted',
}
