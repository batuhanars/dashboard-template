/** Aramada büyük/küçük harf ve Türkçe harf farkını kaldırır: "Şanlıurfa" → "sanliurfa". */
export function foldText(text: string): string {
  return text
    .toLocaleLowerCase('tr')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replaceAll('ı', 'i')
}
