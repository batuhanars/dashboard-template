import dayjs from 'dayjs'
import { personAt } from '@/lib/mocks/people'
import { createRandom } from '@/lib/mocks/random'
import { toSlug } from '@/lib/slug'
import type { Media } from '../media'
import { PUBLISH_HOUR, type Author, type Category, type Post, type PostState } from '../posts'

const SEED = 47
const FIRST_PERSON = 171
const AUTHOR_COUNT = 4
/** İki ay: son 30 gün önceki 30 günle karşılaştırılır. */
const VIEW_DAYS = 60
const WEEKEND_LIFT = 1.25

interface Spec {
  title: string
  summary: string
  category: Category
  tags: string[]
  media: number
  /** Bugüne göre yayın günü; artı ise zamanlanmış */
  day?: number
  state?: PostState
  /** Günlük okunma düzeyi */
  reach?: number
}

// prettier-ignore
const SPECS: Spec[] = [
  { title: 'Yılbaşı sofrası için yemek odası fikirleri', summary: 'Kalabalık bir akşam için masa düzeni, ışık ve oturma önerileri.', category: 'decor', tags: ['yemek odası', 'yılbaşı'], media: 5, day: 3 },
  { title: 'Ocak kampanyası: yatak odasında net fiyatlar', summary: 'Ocak boyunca geçerli yatak odası fiyatları ve teslim tarihleri.', category: 'campaign', tags: ['kampanya', 'yatak odası'], media: 8, day: 6 },
  { title: 'Yeni yılda evinizi yenilemenin beş kolay yolu', summary: 'Büyük masraf yapmadan evin havasını değiştiren küçük dokunuşlar.', category: 'guide', tags: ['yenileme'], media: 13, day: 9 },
  { title: 'Kadife koltuk nasıl temizlenir?', summary: 'Leke türüne göre doğru temizlik ve günlük bakım.', category: 'guide', tags: ['bakım', 'koltuk'], media: 4, state: 'review' },
  { title: 'Bursa mağazamız açılıyor', summary: 'Nilüfer’deki yeni mağazanın açılış günü ve ilk hafta etkinlikleri.', category: 'news', tags: ['mağaza'], media: 12, state: 'review' },
  { title: 'Çocuk odasında güvenli mobilya seçimi', summary: 'Köşe, malzeme ve sabitleme için dikkat edilecekler.', category: 'guide', tags: ['çocuk odası', 'güvenlik'], media: 11, state: 'draft' },
  { title: 'Balkon mevsimi hazırlıkları', summary: '', category: 'decor', tags: ['balkon'], media: 6, state: 'draft' },
  { title: 'Üretim atölyemizden kareler', summary: '', category: 'news', tags: [], media: 0, state: 'draft' },
  { title: 'Küçük salonlar için mobilya seçme rehberi', summary: 'Dar bir salonu ferah gösteren ölçüler, renkler ve yerleşim önerileri.', category: 'guide', tags: ['salon', 'rehber'], media: 1, day: -4, reach: 130 },
  { title: 'Doğru yatak nasıl seçilir?', summary: 'Sertlik, ölçü ve malzemeye göre size uygun yatağı bulun.', category: 'guide', tags: ['yatak odası', 'rehber'], media: 7, day: -9, reach: 110 },
  { title: 'Kış ışığında salon düzeni', summary: 'Kısa günlerde evi sıcak gösteren lamba ve perde seçimi.', category: 'decor', tags: ['aydınlatma', 'salon'], media: 9, day: -13, reach: 96 },
  { title: 'Aralık kampanyası başladı', summary: 'Seçili koltuk takımlarında yıl sonu fiyatları.', category: 'campaign', tags: ['kampanya', 'koltuk'], media: 2, day: -18, reach: 95 },
  { title: 'Evde çalışma köşesi kurmak', summary: 'İki metrekarede rahat çalışılan bir köşe.', category: 'guide', tags: ['çalışma odası'], media: 11, day: -22, reach: 85 },
  { title: 'Berjer nereye konur?', summary: 'Pencere önü, köşe ya da koltuk karşısı: üç yerleşim, üç sonuç.', category: 'decor', tags: ['berjer', 'salon'], media: 3, day: -27, reach: 74 },
  { title: 'Geri dönüştürülmüş ahşap serimiz mağazalarda', summary: 'Eski kirişlerden üretilen masalar ve hikâyesi.', category: 'news', tags: ['ahşap', 'masa'], media: 5, day: -31, reach: 52 },
  { title: 'Perde boyu nasıl ölçülür?', summary: 'Korniş, pile payı ve etek boşluğu hesabı.', category: 'guide', tags: ['perde', 'ölçü'], media: 14, day: -36, reach: 190 },
  { title: 'Salon bitkileri: az ışıkta yaşayan türler', summary: 'Kuzeye bakan evlerde bile canlı kalan bitkiler.', category: 'decor', tags: ['bitki', 'salon'], media: 13, day: -42, reach: 88 },
  { title: 'Kasım indirimlerinde en çok satanlar', summary: 'Müşterilerimizin seçtiği on ürün.', category: 'campaign', tags: ['kampanya'], media: 10, day: -47, reach: 30 },
  { title: 'Kitaplık düzenlemenin püf noktaları', summary: 'Kitap, obje ve boşluk dengesini kurmak.', category: 'decor', tags: ['kitaplık'], media: 11, day: -53, reach: 120 },
  { title: 'Yemek masası kaç kişilik olmalı?', summary: 'Kişi sayısına ve odaya göre masa ölçüleri.', category: 'guide', tags: ['yemek odası', 'ölçü'], media: 5, day: -61, reach: 210 },
  { title: 'Teslimat ağımıza on yeni il eklendi', summary: 'Yeni iller ve teslim süreleri.', category: 'news', tags: ['teslimat'], media: 12, day: -70, reach: 21 },
  { title: 'Sonbahar renkleri evinizde', summary: 'Kiremit, hardal ve zeytin yeşilini bir araya getirmek.', category: 'decor', tags: ['renk'], media: 2, day: -84, reach: 45 },
  { title: 'Ahşap masanın bakımı', summary: 'Yağlama, çizik giderme ve sıcak tabak izleri.', category: 'guide', tags: ['bakım', 'masa'], media: 5, day: -96, reach: 140 },
]

const SECTIONS = [
  '<h2>Önce ölçü alın</h2><p>Duvarı, kapının açıldığı yönü ve yürüme yolunu yazın. Eşyanın çevresinde <strong>en az 70 cm</strong> boşluk kalmalı.</p><ul><li><p>Ölçüyü iki kez alın</p></li><li><p>Yerini kâğıt bantla zemine çizin</p></li></ul>',
  '<h2>Malzemeye dokunun</h2><p>Fotoğrafta güzel duran kumaş elde sert gelebilir. Numuneyi evinizde, <em>gündüz ve akşam ışığında</em> görün.</p><blockquote><p>Mağazalarımızdan ücretsiz kumaş numunesi isteyebilirsiniz.</p></blockquote>',
  '<h2>Renkte üç kuralı</h2><p>Bir ana renk, bir yardımcı renk ve az miktarda vurgu yeterlidir.</p><ol><li><p>Duvar ve büyük eşya</p></li><li><p>Halı ve perde</p></li><li><p>Yastık, vazo, lamba</p></li></ol>',
  '<h2>Sık sorulanlar</h2><h3>Teslim ne kadar sürer?</h3><p>Stoktaki ürünler 3–5 günde, özel üretim 4 haftada gelir.</p><h3>Montaj dahil mi?</h3><p>Evet, bütün illerde ücretsizdir.</p>',
]

export const createAuthors = (): Author[] =>
  Array.from({ length: AUTHOR_COUNT }, (_, i) => ({
    id: `author-${i + 1}`,
    name: personAt(FIRST_PERSON + i).name,
  }))

export function createPosts(
  authors: readonly Author[],
  media: readonly Media[],
  now: string,
): Post[] {
  const random = createRandom(SEED)
  const mediaOf = (index: number) => media.find(({ id }) => id === `media-${index}`)

  return SPECS.map((spec, i) => {
    const { title, summary, category, tags, day, reach = 0 } = spec
    const publishAt =
      day === undefined
        ? null
        : dayjs(now).add(day, 'day').hour(PUBLISH_HOUR).startOf('hour').toISOString()
    const picture = i % 3 === 0 ? mediaOf(((i * 5) % 12) + 1) : undefined
    return {
      id: `post-${i + 1}`,
      title,
      slug: toSlug(title),
      summary,
      category,
      tags,
      html: [
        `<p>${summary || 'Bu yazı hazırlanıyor.'}</p>`,
        summary && SECTIONS[i % SECTIONS.length],
        summary && picture && `<img src="${picture.src}" alt="${picture.alt}">`,
        summary && SECTIONS[(i + 1) % SECTIONS.length],
      ]
        .filter(Boolean)
        .join(''),
      authorId: random.pick(authors).id,
      coverId: mediaOf(spec.media)?.id ?? null,
      state: spec.state ?? 'published',
      publishAt,
      updatedAt:
        publishAt && publishAt < now
          ? publishAt
          : dayjs(now).subtract(random.int(3, 90), 'hour').toISOString(),
      views: Array.from({ length: VIEW_DAYS }, (_, ago) => {
        const age = -(day ?? 0) - ago
        if (age < 0 || !reach) return 0
        const weekday = dayjs(now).subtract(ago, 'day').day()
        // Yazı ilk günlerde paylaşımla parlar, sonra aramadan gelen okura oturur
        const launch = 1 + 1.6 * Math.exp(-age / 3)
        const lift = weekday === 0 || weekday === 6 ? WEEKEND_LIFT : 1
        return Math.round(reach * launch * lift * (0.8 + random.next() * 0.4))
      }),
    }
  })
}
