import dayjs from 'dayjs'
import type { SitePage } from '../pages'

interface Spec {
  id: string
  title: string
  slug: string
  parentId?: string
  isInMenu?: boolean
  isPublished?: boolean
  summary: string
  html: string
}

// prettier-ignore
const SPECS: Spec[] = [
  { id: 'home', title: 'Ana sayfa', slug: '', summary: 'Mobilya, ev dekorasyonu ve ücretsiz montaj.', html: '<h2>Eviniz için iyi tasarlanmış mobilyalar</h2><p>Yüzlerce modeli inceleyin, ücretsiz numune isteyin, montajı bize bırakın.</p>' },
  { id: 'about', title: 'Kurumsal', slug: 'kurumsal', summary: '1987’den beri mobilya üretiyoruz.', html: '<p>1987’den beri aynı atölyede, aynı özenle üretiyoruz.</p>' },
  { id: 'story', title: 'Hikâyemiz', slug: 'hikayemiz', parentId: 'about', summary: 'Küçük bir atölyeden kırk mağazaya.', html: '<h2>Küçük bir atölyeden kırk mağazaya</h2><p>İlk masamızı 1987’de yaptık. Bugün kırk mağazada, aynı ustalıkla çalışıyoruz.</p>' },
  { id: 'stores', title: 'Mağazalarımız', slug: 'magazalarimiz', parentId: 'about', summary: 'Size en yakın mağazayı bulun.', html: '<p>Mağazalarımız haftanın her günü 10.00–21.00 arasında açıktır.</p>' },
  { id: 'careers', title: 'Kariyer', slug: 'kariyer', parentId: 'about', isPublished: false, summary: 'Açık pozisyonlar.', html: '<p>Ekibimize katılmak için özgeçmişinizi gönderin.</p>' },
  { id: 'help', title: 'Yardım', slug: 'yardim', summary: 'Sipariş, teslimat ve iade hakkında.', html: '<p>Aradığınızı bulamazsanız bize yazın.</p>' },
  { id: 'delivery', title: 'Teslimat ve montaj', slug: 'teslimat-ve-montaj', parentId: 'help', summary: 'Teslim süreleri ve ücretsiz montaj.', html: '<p>Stoktaki ürünler 3–5 günde teslim edilir. Montaj ücretsizdir.</p>' },
  { id: 'returns', title: 'İade ve değişim', slug: 'iade-ve-degisim', parentId: 'help', summary: '14 gün içinde koşulsuz iade.', html: '<p>Ürünü 14 gün içinde iade edebilirsiniz. Alım için ücret istenmez.</p>' },
  { id: 'faq', title: 'Sık sorulan sorular', slug: 'sik-sorulan-sorular', parentId: 'help', summary: 'En çok sorulanlar.', html: '<h3>Kumaş numunesi alabilir miyim?</h3><p>Evet, üç numuneye kadar ücretsiz.</p>' },
  { id: 'contact', title: 'İletişim', slug: 'iletisim', summary: 'Telefon, e-posta ve adres.', html: '<p>Bize 0850 000 00 00 numarasından ulaşabilirsiniz.</p>' },
  { id: 'privacy', title: 'Gizlilik politikası', slug: 'gizlilik-politikasi', isInMenu: false, summary: 'Kişisel verilerin korunması.', html: '<p>Bilgileriniz yalnızca siparişiniz için kullanılır.</p>' },
  { id: 'cookies', title: 'Çerez politikası', slug: 'cerez-politikasi', isInMenu: false, summary: 'Sitedeki çerezler.', html: '<p>Zorunlu çerezler dışındakiler onayınızla çalışır.</p>' },
]

export const createPages = (now: string): SitePage[] =>
  SPECS.map(({ parentId = null, isInMenu = true, isPublished = true, ...page }, i) => ({
    ...page,
    parentId,
    isInMenu,
    isPublished,
    ...(page.id === 'home' && { isHome: true }),
    updatedAt: dayjs(now)
      .subtract(2 + i * 9, 'day')
      .toISOString(),
  }))
