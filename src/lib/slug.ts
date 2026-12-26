import { foldText } from './search'

/** Başlıktan adres parçası: "Güz Koleksiyonu!" → "guz-koleksiyonu". */
export function toSlug(text: string): string {
  return foldText(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
