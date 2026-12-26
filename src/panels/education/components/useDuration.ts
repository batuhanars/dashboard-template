/** Dakikayı okunur süreye çevirir: "45 dk", "3 sa 20 dk". */
export function useDuration() {
  const { t } = useI18n()
  return (minutes: number): string => {
    const hours = Math.floor(minutes / 60)
    const rest = minutes % 60
    if (!hours) return t('education.minutes', { count: rest })
    return rest
      ? t('education.hoursMinutes', { hours, minutes: rest })
      : t('education.hours', { count: hours })
  }
}
