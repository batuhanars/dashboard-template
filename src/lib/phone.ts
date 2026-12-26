/** Alan kodu dahil, ülke kodu isteğe bağlı. */
const PHONE = /^[+\d][\d\s()-]*$/
const PHONE_DIGITS = 10

/** Karşılaştırma için: ülke kodu ve ayırıcılar olmadan son on hane. */
export const phoneDigits = (phone: string) => phone.replace(/\D/g, '').slice(-PHONE_DIGITS)

export const isPhone = (value: string) =>
  PHONE.test(value) && phoneDigits(value).length === PHONE_DIGITS
