import {
  Globe,
  Mail,
  Megaphone,
  Monitor,
  MousePointerClick,
  Search,
  Share2,
  Smartphone,
  Tablet,
  type LucideIcon,
} from 'lucide-vue-next'

export const CHANNELS = ['search', 'ads', 'social', 'direct', 'email', 'referral'] as const
export type Channel = (typeof CHANNELS)[number]
export const DEVICES = ['mobile', 'desktop', 'tablet'] as const
export type Device = (typeof DEVICES)[number]

/** Satın almaya giden yolun basamakları; her sayfa en çok birine denk gelir. */
export const STEPS = ['visit', 'product', 'cart', 'checkout', 'purchase'] as const
export type Step = (typeof STEPS)[number]

export interface Page {
  id: string
  path: string
  title: string
  step: Step
}

export interface Session {
  /** YYYY-MM-DD */
  day: string
  hour: number
  visitorId: number
  channel: Channel
  device: Device
  /** İl plaka kodu */
  province: number
  /** Gezilen sayfaların kimlikleri, sırayla */
  pages: string[]
  /** Her sayfada geçen saniye; `pages` ile aynı sırada */
  seconds: number[]
}

export const channelIcon: Record<Channel, LucideIcon> = {
  search: Search,
  ads: Megaphone,
  social: Share2,
  direct: MousePointerClick,
  email: Mail,
  referral: Globe,
}
export const deviceIcon: Record<Device, LucideIcon> = {
  mobile: Smartphone,
  desktop: Monitor,
  tablet: Tablet,
}
