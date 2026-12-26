import { createI18n } from 'vue-i18n'
import tr from '@/locales/tr.json'
import en from '@/locales/en.json'
import { panelMessages } from '@/panels'

const savedLocale = (localStorage.getItem('dashboard-locale') ?? 'tr') as 'tr' | 'en'

export const i18n = createI18n({
  legacy: false,
  locale: savedLocale,
  fallbackLocale: 'tr',
  messages: { tr: { ...tr, ...panelMessages('tr') }, en: { ...en, ...panelMessages('en') } },
})
