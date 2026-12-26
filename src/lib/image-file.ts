export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const BYTES_PER_MB = 1024 * 1024

/** Resim kabul edilmiyorsa nedeni; `common.image` altındaki metnin adıdır. */
export function imageProblem(file: File, maxMb: number): 'wrongType' | 'tooBig' | null {
  if (!IMAGE_TYPES.includes(file.type)) return 'wrongType'
  return file.size > maxMb * BYTES_PER_MB ? 'tooBig' : null
}

/** Resmi metnin içine gömülebilen adrese çevirir. */
export function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error('Dosya okunamadı'))
    reader.readAsDataURL(file)
  })
}
