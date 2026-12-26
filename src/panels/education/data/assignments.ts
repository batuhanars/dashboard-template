import dayjs from 'dayjs'
import { createRandom, type Random } from '@/lib/mocks/random'
import { lessonsOf, type Course } from '../courses'
import type { Assignment, Submission } from '../assignments'
import type { Enrollment } from '../enrollments'

const SEED = 43
const SUBMIT_RATE = 0.85
/** Bu kadar günden yeni ödevlerin bir kısmı hâlâ değerlendirme bekler. */
const PENDING_DAYS = 9
const PENDING_RATE = 0.8
const RETURN_DAYS = 30
const RETURN_RATE = 0.12

interface Plan {
  courseId: string
  title: string
  instructions: string
  /** Ders planının hangi noktasında verildiği (0–1) */
  at: number
  answers: string[]
}

const PLANS: Plan[] = [
  {
    courseId: 'course-1',
    title: 'Tanıtım sayfası',
    instructions:
      'Kendinizi tanıtan tek sayfalık bir site hazırlayın ve yaptığınız seçimleri anlatın.',
    at: 0.5,
    answers: [
      'Üstte kısa bir tanıtım, altında üç projemin kartı var. Kartları Grid ile dizdim; telefonda alt alta geçiyorlar. En çok menüyü ortalarken zorlandım.',
      'Sayfayı tek sütun yaptım, çünkü içeriğim az. Renkleri iki tonla sınırladım. Fotoğrafı küçültünce açılış belirgin biçimde hızlandı.',
    ],
  },
  {
    courseId: 'course-1',
    title: 'Hava durumu kartı',
    instructions:
      'Bir servisten veri çekip ekranda gösterin. Yüklenme ve hata durumlarını da düşünün.',
    at: 0.8,
    answers: [
      'Şehir seçilince veriyi çekip dereceyi yazdırıyorum. Beklerken gri bir kutu, hata olursa yeniden dene düğmesi görünüyor.',
      'Veri geliyor ama bağlantı kopunca ne göstereceğimden emin olamadım, şimdilik kısa bir uyarı yazdım.',
    ],
  },
  {
    courseId: 'course-2',
    title: 'Satış raporu',
    instructions: 'Verilen satış tablosunu temizleyin, aylara göre özetleyin ve üç bulgu yazın.',
    at: 0.7,
    answers: [
      'Tarihi boş 14 satırı çıkardım. Satışların %40’ı iki üründen geliyor, hafta sonları düşüyor ve en iyi ay kasım.',
      'Eksik değerleri ortalamayla doldurdum. Aylık çizgi grafiğinde yaz aylarında belirgin bir düşüş var; nedenini stok tablosuna bağlıyorum.',
    ],
  },
  {
    courseId: 'course-3',
    title: 'Giriş ekranı',
    instructions: 'Bir uygulamanın giriş ekranını tasarlayın. Hatalı parola durumunu da çizin.',
    at: 0.6,
    answers: [
      'Tek ana düğme bıraktım, diğer seçenekleri metin bağlantısı yaptım. Hata mesajı alanın hemen altında ve ne yapılacağını söylüyor.',
      'İki sütunlu düzen denedim ama telefonda sıkıştı, tek sütuna döndüm. Hatalı alanı yalnızca renkle değil simgeyle de gösterdim.',
    ],
  },
  {
    courseId: 'course-4',
    title: 'Düğme belgesi',
    instructions:
      'Ekibin kullanacağı düğmenin çeşitlerini, durumlarını ve kullanım kurallarını yazın.',
    at: 0.8,
    answers: [
      'Üç çeşit tanımladım: ana, ikincil ve sade. Bir ekranda en fazla bir ana düğme olsun kuralını örnekle gösterdim.',
    ],
  },
  {
    courseId: 'course-5',
    title: 'Bir aylık içerik takvimi',
    instructions: 'Seçtiğiniz bir işletme için dört haftalık paylaşım planı çıkarın.',
    at: 0.5,
    answers: [
      'Mahalle fırını için haftada üç paylaşım planladım: pazartesi ürün, çarşamba mutfaktan kısa video, cuma müşteri fotoğrafı.',
      'Bir spor salonu seçtim. İçeriklerin yarısı kısa egzersiz videosu, kalanı üye hikâyeleri ve kampanya duyurusu.',
    ],
  },
  {
    courseId: 'course-6',
    title: 'Anahtar kelime listesi',
    instructions:
      'Bir site için on anahtar kelime seçin ve her birinin hangi sayfaya uyduğunu yazın.',
    at: 0.7,
    answers: [
      'On kelimenin altısını ürün sayfalarına, dördünü yazılara ayırdım. Çok genel olanları rakipler güçlü olduğu için eledim.',
    ],
  },
  {
    courseId: 'course-7',
    title: 'Proje planı',
    instructions:
      'Küçük bir iş için kapsam, takvim ve en az beş maddelik bir risk listesi hazırlayın.',
    at: 0.8,
    answers: [
      'Ofis taşınmasını seçtim. İşi 18 parçaya böldüm, en riskli kalem internet bağlantısının gecikmesi; yedek hat önerdim.',
      'Bir etkinlik planı yaptım. Takvimde mekân onayı gecikirse her şey kayıyor, onu en başa aldım.',
    ],
  },
  {
    courseId: 'course-8',
    title: 'Başabaş hesabı',
    instructions: 'Bir ürün için sabit ve değişken giderleri yazıp başabaş noktasını hesaplayın.',
    at: 0.8,
    answers: [
      'Aylık sabit giderim 42.000 lira, ürün başına kalan 140 lira. Başabaş için ayda 300 satış gerekiyor.',
    ],
  },
  {
    courseId: 'course-9',
    title: 'Gecikme e-postası',
    instructions: 'Bir müşteriye teslimatın gecikeceğini haber veren İngilizce bir e-posta yazın.',
    at: 0.4,
    answers: [
      'Dear Ms. Brown, I am writing to let you know that your order will arrive two days later than planned. We are sorry for the delay and will share a new tracking number tomorrow.',
      'Hello Tom, unfortunately the delivery is late because of the weather. New date is Friday. Please tell me if this is a problem for you.',
    ],
  },
  {
    courseId: 'course-9',
    title: 'Kısa sunum metni',
    instructions: 'Ekibinizi iki dakikada tanıtan bir sunum metni yazın.',
    at: 0.9,
    answers: [
      'Good morning everyone. Today I would like to introduce our team of five. We look after customer questions, and last month we answered most of them within one hour.',
    ],
  },
]

const FEEDBACK = {
  good: ['Çok temiz bir çalışma, eline sağlık.', 'Kararlarını iyi gerekçelendirmişsin.'],
  fair: [
    'Doğru yoldasın, örnekleri biraz daha açabilirsin.',
    'Temel fikir iyi, sonuç bölümü kısa kalmış.',
  ],
  poor: ['Yönergenin bir bölümü eksik kalmış, dersi tekrar izlemeni öneririm.'],
  returned: ['Yönergedeki son maddeyi de ekleyip yeniden gönderir misin?'],
}

export function createAssignments(courses: readonly Course[]): Assignment[] {
  return PLANS.flatMap(({ courseId, title, instructions, at }, i) => {
    const course = courses.find(({ id }) => id === courseId)
    if (!course) return []
    const afterLesson = Math.max(1, Math.round(lessonsOf(course).length * at))
    return [{ id: `assignment-${i}`, courseId, title, instructions, afterLesson }]
  })
}

function createReview(submittedAt: string, today: dayjs.Dayjs, random: Random) {
  const age = today.diff(submittedAt, 'day')
  const waiting = { state: 'pending', score: null, feedback: '', reviewedAt: null } as const
  if (age < 1 || (age <= PENDING_DAYS && random.next() < PENDING_RATE)) return waiting

  const reviewedAt = dayjs(submittedAt)
    .add(random.int(1, Math.min(3, age)), 'day')
    .format('YYYY-MM-DD')
  if (age <= RETURN_DAYS && random.next() < RETURN_RATE) {
    const feedback = random.pick(FEEDBACK.returned)
    return { state: 'returned', score: null, feedback, reviewedAt } as const
  }
  // İki zarın büyüğü: notlar yukarıda toplanır
  const score = Math.max(random.int(8, 20), random.int(8, 20)) * 5
  const level = score >= 85 ? 'good' : score >= 60 ? 'fair' : 'poor'
  return { state: 'graded', score, feedback: random.pick(FEEDBACK[level]), reviewedAt } as const
}

/** Ödevi açılacak kadar ilerleyen öğrencilerin teslimleri, yeniden eskiye. */
export function createSubmissions(
  assignments: readonly Assignment[],
  enrollments: readonly Enrollment[],
  now = new Date(),
): Submission[] {
  const random = createRandom(SEED)
  const today = dayjs(now).startOf('day')
  return assignments
    .flatMap((assignment, i) =>
      enrollments
        .filter(
          ({ courseId, lessonsDone }) =>
            courseId === assignment.courseId && lessonsDone >= assignment.afterLesson,
        )
        .filter(() => random.next() < SUBMIT_RATE)
        .map((enrollment) => {
          const { date, lastActive, lessonsDone, studentId } = enrollment
          const days = dayjs(lastActive).diff(date, 'day')
          const submittedAt = dayjs(date)
            .add(Math.round((days * assignment.afterLesson) / lessonsDone), 'day')
            .format('YYYY-MM-DD')
          return {
            id: `submission-${assignment.id}-${studentId}`,
            assignmentId: assignment.id,
            studentId,
            answer: random.pick(PLANS[i]?.answers ?? []),
            submittedAt,
            ...createReview(submittedAt, today, random),
          }
        }),
    )
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
}
