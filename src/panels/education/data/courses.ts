import dayjs from 'dayjs'
import { personAt } from '@/lib/mocks/people'
import { createRandom, type Random } from '@/lib/mocks/random'
import type {
  Category,
  Course,
  CourseStatus,
  Instructor,
  LessonType,
  Level,
  Section,
} from '../courses'

const SEED = 19
const FIRST_INSTRUCTOR = 300
const INSTRUCTOR_COUNT = 5
const READING_RATE = 0.2

const MINUTES: Record<LessonType, [min: number, max: number]> = {
  video: [6, 24],
  reading: [4, 10],
  quiz: [10, 20],
}

interface Plan {
  title: string
  description: string
  category: Category
  level: Level
  /** Eğitmenin sırası */
  instructor: number
  price: number
  status: CourseStatus
  /** Kaç gün önce açıldığı */
  age: number
  /** Bölümler; her bölümün son dersi sınavdır */
  sections: Record<string, string[]>
}

const PLANS: Plan[] = [
  {
    title: 'Sıfırdan Web Geliştirme',
    description:
      'İlk sayfanızdan yayına kadar: HTML, CSS ve JavaScript ile çalışan bir site kurarsınız. Önceden bilgi gerekmez.',
    category: 'software',
    level: 'beginner',
    instructor: 0,
    price: 1490,
    status: 'published',
    age: 430,
    sections: {
      Başlangıç: ['Web nasıl çalışır?', 'Araçların kurulumu', 'İlk sayfanız', 'Bölüm sınavı'],
      'Sayfa düzeni': ['Kutu modeli', 'Flexbox', 'Grid', 'Telefona uyum', 'Bölüm sınavı'],
      JavaScript: [
        'Değişkenler',
        'Fonksiyonlar',
        'Sayfayla etkileşim',
        'Veri çekmek',
        'Bölüm sınavı',
      ],
      'Yayına alma': ['Alan adı ve sunucu', 'Siteyi yayınlamak', 'Bitirme projesi'],
    },
  },
  {
    title: 'Python ile Veri Analizi',
    description:
      'Dağınık bir tablodan anlamlı bir rapora giden yol: veriyi temizler, özetler ve grafiğe dökersiniz.',
    category: 'software',
    level: 'intermediate',
    instructor: 0,
    price: 1890,
    status: 'published',
    age: 320,
    sections: {
      'Python tekrarı': ['Listeler ve sözlükler', 'Dosya okumak', 'Bölüm sınavı'],
      'Tablolarla çalışmak': [
        'Veriyi yüklemek',
        'Süzmek ve sıralamak',
        'Eksik değerler',
        'Gruplamak',
        'Bölüm sınavı',
      ],
      Görselleştirme: [
        'Doğru grafiği seçmek',
        'Çizgi ve çubuk grafik',
        'Rapor hazırlamak',
        'Bölüm sınavı',
      ],
    },
  },
  {
    title: 'Kullanıcı Arayüzü Tasarımı',
    description:
      'Renk, yazı ve boşluk kararlarını gerekçesiyle vermeyi öğrenir, bir mobil uygulamayı baştan sona tasarlarsınız.',
    category: 'design',
    level: 'beginner',
    instructor: 1,
    price: 1290,
    status: 'published',
    age: 400,
    sections: {
      Temeller: ['Görsel hiyerarşi', 'Renk seçimi', 'Yazı tipi seçimi', 'Bölüm sınavı'],
      Bileşenler: [
        'Düğmeler ve formlar',
        'Kartlar ve listeler',
        'Boş ve hatalı durumlar',
        'Bölüm sınavı',
      ],
      Uygulama: [
        'Akışı çıkarmak',
        'Ekranları çizmek',
        'Tıklanabilir taslak',
        'Geri bildirim almak',
      ],
    },
  },
  {
    title: 'Tasarım Sistemi Kurmak',
    description:
      'Büyüyen bir üründe tutarlılığı korumak için ortak bileşen ve kuralları nasıl kuracağınızı anlatır.',
    category: 'design',
    level: 'advanced',
    instructor: 1,
    price: 2190,
    status: 'published',
    age: 150,
    sections: {
      Hazırlık: ['Mevcut ekranların dökümü', 'Ekiple hedef belirlemek', 'Bölüm sınavı'],
      'Temel değerler': ['Renk ve yazı değerleri', 'Boşluk ölçeği', 'Koyu tema', 'Bölüm sınavı'],
      'Bileşen kitaplığı': [
        'Adlandırma',
        'Durumlar ve seçenekler',
        'Belgeleme',
        'Sürüm yönetimi',
        'Bölüm sınavı',
      ],
    },
  },
  {
    title: 'Sosyal Medya Pazarlaması',
    description:
      'Küçük bütçeyle doğru kitleye ulaşmak: içerik takvimi, reklam ayarları ve sonuçları okumak.',
    category: 'marketing',
    level: 'beginner',
    instructor: 2,
    price: 990,
    status: 'published',
    age: 380,
    sections: {
      Strateji: ['Hedef kitle', 'Hangi kanalda olmalı?', 'Bölüm sınavı'],
      İçerik: ['İçerik takvimi', 'Kısa video çekmek', 'Metin yazmak', 'Bölüm sınavı'],
      Reklam: ['İlk reklamınız', 'Bütçe ayarı', 'Sonuçları okumak', 'Bölüm sınavı'],
    },
  },
  {
    title: 'Arama Motoru Uyumu',
    description:
      'Sitenizin aramalarda bulunması için teknik ayarlar, içerik planı ve düzenli ölçüm.',
    category: 'marketing',
    level: 'intermediate',
    instructor: 2,
    price: 1190,
    status: 'published',
    age: 260,
    sections: {
      Teknik: ['Site haritası', 'Sayfa hızı', 'Bölüm sınavı'],
      İçerik: [
        'Anahtar kelime bulmak',
        'Başlık ve açıklama',
        'Site içi bağlantılar',
        'Bölüm sınavı',
      ],
      Ölçüm: ['Arama raporları', 'Aylık kontrol listesi'],
    },
  },
  {
    title: 'Proje Yönetimine Giriş',
    description:
      'Bir işi zamanında ve bütçesinde bitirmek için plan, takip ve ekip iletişiminin temel araçları.',
    category: 'business',
    level: 'beginner',
    instructor: 3,
    price: 890,
    status: 'published',
    age: 300,
    sections: {
      Planlama: ['Kapsamı yazmak', 'İşi parçalara bölmek', 'Takvim çıkarmak', 'Bölüm sınavı'],
      Yürütme: ['Haftalık takip', 'Risk listesi', 'Değişiklik istekleri', 'Bölüm sınavı'],
      Kapanış: ['Teslim', 'Alınan dersler'],
    },
  },
  {
    title: 'Girişimciler için Finans',
    description:
      'Muhasebeci olmadan bilmeniz gerekenler: nakit akışı, fiyat belirlemek ve başabaş noktası.',
    category: 'business',
    level: 'intermediate',
    instructor: 3,
    price: 1390,
    status: 'published',
    age: 120,
    sections: {
      'Rakamları okumak': ['Gelir tablosu', 'Nakit akışı', 'Bölüm sınavı'],
      'Karar vermek': [
        'Fiyat belirlemek',
        'Başabaş noktası',
        'Yatırım mı, kredi mi?',
        'Bölüm sınavı',
      ],
    },
  },
  {
    title: 'İş İngilizcesi',
    description:
      'Toplantı, e-posta ve sunumlarda rahat konuşmak için kalıplar ve bol dinleme alıştırması.',
    category: 'language',
    level: 'intermediate',
    instructor: 4,
    price: 1090,
    status: 'published',
    age: 410,
    sections: {
      'E-posta': ['Açılış ve kapanış', 'Nazikçe istemek', 'Hatırlatma yazmak', 'Bölüm sınavı'],
      Toplantı: ['Söz almak', 'Fikre katılmamak', 'Özetlemek', 'Bölüm sınavı'],
      Sunum: ['Giriş yapmak', 'Grafiği anlatmak', 'Soruları yanıtlamak', 'Bölüm sınavı'],
    },
  },
  {
    title: 'Verimli Çalışma Alışkanlıkları',
    description:
      'Dikkati dağıtmadan çalışmak için bir haftada uygulanabilecek kısa ve ücretsiz bir kurs.',
    category: 'business',
    level: 'beginner',
    instructor: 3,
    price: 0,
    status: 'published',
    age: 200,
    sections: {
      'Bir haftalık plan': [
        'Günü planlamak',
        'Bildirimleri susturmak',
        'Molalar',
        'Haftayı değerlendirmek',
      ],
    },
  },
  {
    title: 'Mobil Uygulama Geliştirme',
    description: 'Tek kodla iki platformda çalışan bir uygulama yazıp mağazaya gönderirsiniz.',
    category: 'software',
    level: 'advanced',
    instructor: 0,
    price: 2490,
    status: 'draft',
    age: 12,
    sections: {
      Hazırlık: ['Kurulum', 'İlk ekran', 'Bölüm sınavı'],
      Uygulama: ['Gezinme', 'Verileri saklamak', 'Kamera ve konum'],
    },
  },
  {
    title: 'Almanca A1',
    description: 'Günlük konuşmaya başlamak için temel kelimeler ve cümle yapısı.',
    category: 'language',
    level: 'beginner',
    instructor: 4,
    price: 990,
    status: 'draft',
    age: 5,
    sections: { Tanışma: ['Selamlaşmak', 'Kendini tanıtmak', 'Sayılar'] },
  },
  {
    title: 'E-posta Pazarlaması',
    description: 'Liste oluşturmaktan gönderim zamanına kadar e-posta kampanyalarının temelleri.',
    category: 'marketing',
    level: 'beginner',
    instructor: 2,
    price: 690,
    status: 'archived',
    age: 420,
    sections: {
      Liste: ['İzinli liste', 'Kayıt formu', 'Bölüm sınavı'],
      Gönderim: ['Konu satırı', 'Gönderim zamanı', 'Sonuçlar', 'Bölüm sınavı'],
    },
  },
]

const isQuiz = (title: string) => title === 'Bölüm sınavı'

function createSections(courseId: string, plan: Plan, random: Random): Section[] {
  return Object.entries(plan.sections).map(([title, lessons], s) => ({
    id: `${courseId}-${s}`,
    title,
    lessons: lessons.map((lesson, i) => {
      const isReading = random.next() < READING_RATE
      const type: LessonType = isQuiz(lesson) ? 'quiz' : isReading ? 'reading' : 'video'
      return {
        id: `${courseId}-${s}-${i}`,
        title: lesson,
        type,
        minutes: random.int(...MINUTES[type]),
      }
    }),
  }))
}

export const createInstructors = (): Instructor[] =>
  Array.from({ length: INSTRUCTOR_COUNT }, (_, i) => {
    const { name, email } = personAt(FIRST_INSTRUCTOR + i)
    return { id: `instructor-${i}`, name, email }
  })

export function createCourses(now = new Date()): Course[] {
  const random = createRandom(SEED)
  return PLANS.map((plan, i) => {
    const { instructor, age, sections: _sections, ...rest } = plan
    const id = `course-${i + 1}`
    return {
      ...rest,
      id,
      instructorId: `instructor-${instructor}`,
      createdAt: dayjs(now).subtract(age, 'day').format('YYYY-MM-DD'),
      sections: createSections(id, plan, random),
    }
  })
}
