export interface Media {
  id: string
  name: string
  src: string
  /** Resmi göremeyenlere okunan açıklama */
  alt: string
  width: number
  height: number
  bytes: number
  createdAt: string
}

const KB = 1024
export function formatBytes(bytes: number, locale: string): string {
  const isMb = bytes >= KB * KB
  const value = bytes / (isMb ? KB * KB : KB)
  const text = new Intl.NumberFormat(locale, { maximumFractionDigits: isMb ? 1 : 0 }).format(value)
  return `${text} ${isMb ? 'MB' : 'KB'}`
}
