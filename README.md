# Dashboard Template

Vitrin kalitesinde, "Use this template" ile çoğaltılmaya hazır Vue 3 admin panel şablonu. Mock data ile sıfır backend bağımlılığı, dark mode ve TR/EN i18n baştan kurulu.

![Gösterge Paneli (dark)](docs/dashboard-dark.webp)

[Hızlı başlangıç](#hızlı-başlangıç) · [Klasör yapısı](#klasör-yapısı) · [Özelleştirme](#özelleştirme) · [Komutlar](#komutlar) · [Ekran görüntüleri](#ekran-görüntüleri)

## Özellikler

- **Mock API** — `VITE_USE_MOCKS=true` ile hiçbir backend olmadan tam çalışan demo
- **Dark mode** — ilk render'da flicker yok (inline script, localStorage tabanlı)
- **Üç çerçeve** — klasik, koyu menü ve yüzen panel; üst çubuktan ya da Ayarlar > Görünüm'den değişir. Projenin varsayılanı `src/lib/layout-variants.ts` içindeki `DEFAULT_LAYOUT`
- **TR/EN i18n** — `vue-i18n` ile her metin çevrilebilir, hard-coded string yok
- **Auth akışı** — login → korumalı sayfa → logout → redirect (mock dahil)
- **Showcase sayfaları** — Dashboard KPI + Chart, Users CRUD + Bulk actions, Settings, User Detail
- **13 panel** — açılışta gelen klasik yönetim paneli (gösterge paneli, kullanıcılar, ayarlar) ve 12 örnek iş paneli: içerik yönetimi, e-ticaret, randevu, sağlık, satış takibi, finans, eğitim, restoran, kargo, emlak, proje yönetimi, analitik
- **Bileşenler** — `/components` altında en küçük parçalar: buton, şifre ve sayı kutusu, doğrulama kodu, resim yükleme, kaydırmalı aralık, pencere, sağ tık menüsü, akordeon… Her birinin yanında kodda aranacak adı yazar
- **UI Kit** — `/ui-kit` altında bileşenlerden kurulan hazır bölümler: grafik, süreç ve akış (Gantt, dönüşüm hunisi, doluluk tablosu), tablo, form, içerik editörü, hazır kart, takvim, Türkiye il haritası, mesajlaşma, gelen kutusu ve Kanban panosu
- **İpucu** — herhangi bir öğeye `data-tip="Metin"` yazmak yeter; yönü `data-tip-side` ile seçilir
- **Animasyonlu veriler** — sayılar ve grafikler açılışta ve filtre değişiminde baştan oynar (`prefers-reduced-motion` desteklenir)
- **Telefonda kart görünümü** — `DataTable` küçük ekranda her satırı karta çevirir; sıralama ve seçim orada da çalışır
- **Type-safe** — TypeScript strict, Zod şemaları, VeeValidate form validasyonu

## Stack

| Katman       | Paket                                                      |
| ------------ | ---------------------------------------------------------- |
| Core         | Vue 3, TypeScript, Vite 8                                  |
| Routing      | Vue Router 5                                               |
| State        | Pinia 3 (setup-store)                                      |
| Server state | @tanstack/vue-query v5                                     |
| UI           | Tailwind v4 + shadcn-vue (new-york/zinc) + lucide-vue-next |
| Form         | VeeValidate 4 + Zod                                        |
| Editör       | Tiptap 3                                                   |
| Tablolar     | @tanstack/vue-table                                        |
| Grafikler    | Chart.js + vue-chartjs                                     |
| Utility      | @vueuse/core, dayjs, axios                                 |
| i18n         | vue-i18n v11                                               |

## Gereksinimler

- Node.js **20+**
- npm **10+**

## Hızlı Başlangıç

### 1. Template'i kullanın

GitHub'da **"Use this template"** butonuna tıklayın ve yeni repo'nuzu oluşturun. Ardından:

```bash
git clone https://github.com/<kullanici>/<proje>.git
cd <proje>
```

### 2. Bağımlılıkları yükleyin

```bash
npm install
```

### 3. Ortam değişkenlerini ayarlayın

```bash
cp .env.example .env
```

`.env` dosyasını açın ve değerleri düzenleyin (ayrıntılar için aşağıya bakın).

### 4. Geliştirme sunucusunu başlatın

```bash
npm run dev
```

`http://localhost:5173` adresine gidin. Giriş ekranında demo hesap bilgileri görüntülenir.

**Demo hesap:** `demo@example.com` / `demo123`

## Ortam Değişkenleri

| Değişken            | Açıklama                                               | Varsayılan  |
| ------------------- | ------------------------------------------------------ | ----------- |
| `VITE_USE_MOCKS`    | `true` → mock handler'lar aktif; `false` → gerçek API  | `true`      |
| `VITE_API_BASE_URL` | Gerçek API'nin base URL'i (mock kapalıyken kullanılır) | _(boş)_     |
| `VITE_APP_NAME`     | Sidebar başlığı ve sekme adı                           | `Dashboard` |

> **Not:** Tüm değişkenler `VITE_` öneki taşımalıdır; aksi hâlde Vite bunları runtime'da gizler.

## Mock → Gerçek API Geçişi

Şablon, her API çağrısını tek bir yerden yönlendirir: `src/lib/api.ts`.

```ts
// src/lib/api.ts
export const api = {
  auth:      USE_MOCKS ? { login: mock.authLogin, ... }      : realAuth,
  dashboard: USE_MOCKS ? { summary: mock.mockDashboardSummary } : realDashboard,
  users:     USE_MOCKS ? { list: mock.mockUsersList, ... }    : realUsers,
}
```

Gerçek API'ye geçmek için:

1. `.env` dosyasında `VITE_USE_MOCKS=false` ve `VITE_API_BASE_URL=https://api.example.com` yapın.
2. `src/lib/api.ts` içindeki `realAuth`, `realDashboard`, `realUsers` nesnelerini doldurun — iskelet fonksiyonlar zaten mevcut.
3. Mock handler'lar (`src/lib/mocks/handlers.ts`) geliştirme için kalabilir; production build'e dahil olmaz.

## Klasör Yapısı

```
src/
├── assets/                    # Yalnızca gerçekten kullanılan statik dosyalar
├── components/
│   ├── ui/                    # shadcn-vue primitifleri (otomatik çözümlenir)
│   ├── layout/                # AppSidebar · AppHeader · AppBreadcrumb · TipHost
│   ├── editor/                # RichTextEditor (Tiptap): zengin metin
│   ├── controls/              # PasswordInput · NumberStepper · CodeInput · RangeSlider · MultiSelect …
│   └── shared/                # DataTable · StatCard · ChartCard · DonutCard · AlertBanner · EmptyState …
├── composables/               # useConfirm · useTheme · useLocale · useCountUp · useChartTheme …
├── layouts/                   # AuthLayout · DashboardLayout
├── lib/
│   ├── api.ts                 # Mock/gerçek API switch
│   ├── auth-storage.ts        # Token storage soyutlaması
│   ├── format.ts              # Tarih · para birimi · sayı formatlayıcılar
│   ├── chart-register.ts      # Chart.js singleton kayıt
│   ├── mocks/                 # handlers.ts + data/ (seed verisi)
│   └── query-client.ts        # @tanstack/vue-query QueryClient yapılandırması
├── locales/                   # tr.json · en.json
├── router/                    # index.ts · guards.ts
├── stores/                    # auth.ts · ui.ts · calendar.ts
├── types/                     # api.ts (Zod'dan infer) · router.d.ts
└── views/
    ├── auth/                  # LoginView · ForgotPasswordView
    ├── dashboard/             # DashboardView
    ├── users/                 # UsersListView · UserDetailView
    ├── settings/              # SettingsView
    ├── gallery/               # Bileşenler (5 sayfa)
    └── ui-kit/                # Bileşenlerden kurulan bölümler
```

## Özelleştirme

### Renk paleti

Tailwind v4 CSS değişkenlerini `src/style.css` içinde bulacaksınız. `--primary`, `--background`, `--foreground` vb. değerleri değiştirerek marka renginizi uygulayın. Grafikler `--chart-*` değerlerini kullanır; bunlar hex olmalıdır.

### Yeni dil eklemek

1. `src/locales/` altında `<kod>.json` oluşturun (örn. `de.json`).
2. `src/stores/ui.ts` içindeki `Locale` tipine yeni kodu ekleyin.
3. `src/composables/useLocale.ts` içindeki `available` dizisine ekleyin.
4. `src/main.ts`'de `createI18n` çağrısına mesajları dahil edin.

### Yeni sayfa eklemek

1. `src/views/<alan>/MyView.vue` oluşturun.
2. `src/router/index.ts`'e route ekleyin (`meta: { requiresAuth: true, titleKey: 'nav.myPage' }`).
3. `src/locales/tr.json` ve `en.json`'a `nav.myPage` anahtarını ekleyin.
4. `src/lib/nav.ts` içindeki `navGroups` dizisine menü girişini ekleyin.

### Zengin metin editörü

```vue
<RichTextEditor v-model="html" label="Açıklama" :upload-image="yukle" />
<RichTextEditor :model-value="html" label="Açıklama" readonly />
```

`upload-image` resmi sunucuya yükleyip adresini dönen işlevdir; verilmezse resim metnin içine gömülür ve kayıt büyür. Kayıtlı metin `readonly` ile gösterilir; başka bir sitede ham HTML olarak basılacaksa sunucuda ayrıca temizlenmelidir.

### Vitrin panelleri

Menüdeki **Paneller** grubu örnek iş panellerini gösterir. Her biri `src/panels/<ad>/` altında menüsü, adresleri, metinleri ve örnek verisiyle birlikte durur. İstemediğin paneli kaldırmak için `src/panels/index.ts` içindeki satırını ve import'unu, ardından klasörünü sil. Ayrıntı: `agent/contracts/panels.md`.

## Komutlar

```bash
npm run dev           # Geliştirme sunucusu (hot-reload)
npm run build         # TypeScript kontrolü + production build
npm run preview       # Production build'i yerel olarak önizle
npm run check:pages   # Bütün sayfaları açıp bozuk olanı bildirir
```

`check:pages` bilgisayardaki Chrome ya da Edge ile her sayfayı örnek verilerle açar; boş kalan ya da konsola hata yazan sayfayı adıyla listeler. Yeni eklenen sayfaları kendisi bulur. Tarayıcı başka bir yerdeyse yolu `CHROME_PATH` ile verilir. Bu komut Node.js 22+ ister.

## Deploy

Uygulama tamamen istemci taraflı bir SPA'dır.

### Apache / Plesk

`public/.htaccess` dosyası tüm rotaları `index.html`'e yönlendirir — ek yapılandırma gerekmez.

### Nginx

```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

### Vercel / Netlify

`vercel.json` veya `netlify.toml` ile SPA fallback yapılandırın ya da platforma ait sıfır-config seçeneğini kullanın.

## Lisans

MIT

İl sınırları [Natural Earth](https://www.naturalearthdata.com/) verisinden alınmıştır (kamu malı).

## Ekran Görüntüleri

Görmek istediğiniz grubu açın.

<details>
<summary><b>Genel sayfalar</b> (6)</summary>

**Gösterge Paneli**

| Dark | Light |
|------|-------|
| ![Gösterge Paneli (dark)](docs/dashboard-dark.webp) | ![Gösterge Paneli (light)](docs/dashboard-light.webp) |

**Kullanıcılar**

| Dark | Light |
|------|-------|
| ![Kullanıcılar (dark)](docs/users-dark.webp) | ![Kullanıcılar (light)](docs/users-light.webp) |

**Kullanıcı Detayı**

| Dark | Light |
|------|-------|
| ![Kullanıcı Detayı (dark)](docs/user-detail-dark.webp) | ![Kullanıcı Detayı (light)](docs/user-detail-light.webp) |

**Ayarlar**

| Dark | Light |
|------|-------|
| ![Ayarlar (dark)](docs/settings-dark.webp) | ![Ayarlar (light)](docs/settings-light.webp) |

**Giriş**

| Dark | Light |
|------|-------|
| ![Giriş (dark)](docs/login-dark.webp) | ![Giriş (light)](docs/login-light.webp) |

**Şifremi Unuttum**

| Dark | Light |
|------|-------|
| ![Şifremi Unuttum (dark)](docs/forgot-password-dark.webp) | ![Şifremi Unuttum (light)](docs/forgot-password-light.webp) |

</details>

<details>
<summary><b>Paneller</b> (12)</summary>

**İçerik Yönetimi**

| Dark | Light |
|------|-------|
| ![İçerik özeti (dark)](docs/panel-content-dark.webp) | ![İçerik özeti (light)](docs/panel-content-light.webp) |
| ![Yazılar (dark)](docs/panel-content-posts-dark.webp) | ![Yazılar (light)](docs/panel-content-posts-light.webp) |
| ![Yazı düzenleme (dark)](docs/panel-content-post-dark.webp) | ![Yazı düzenleme (light)](docs/panel-content-post-light.webp) |
| ![Sayfalar (dark)](docs/panel-content-pages-dark.webp) | ![Sayfalar (light)](docs/panel-content-pages-light.webp) |
| ![Galeri (dark)](docs/panel-content-gallery-dark.webp) | ![Galeri (light)](docs/panel-content-gallery-light.webp) |

**E-ticaret**

| Dark | Light |
|------|-------|
| ![E-ticaret paneli (dark)](docs/panel-ecommerce-dark.webp) | ![E-ticaret paneli (light)](docs/panel-ecommerce-light.webp) |

**Randevu**

| Dark | Light |
|------|-------|
| ![Randevu özeti (dark)](docs/panel-booking-dark.webp) | ![Randevu özeti (light)](docs/panel-booking-light.webp) |
| ![Randevu takvimi (dark)](docs/panel-booking-calendar-dark.webp) | ![Randevu takvimi (light)](docs/panel-booking-calendar-light.webp) |

**Sağlık**

| Dark | Light |
|------|-------|
| ![Poliklinik özeti (dark)](docs/panel-health-dark.webp) | ![Poliklinik özeti (light)](docs/panel-health-light.webp) |
| ![Hasta akışı (dark)](docs/panel-health-flow-dark.webp) | ![Hasta akışı (light)](docs/panel-health-flow-light.webp) |
| ![Hasta dosyası (dark)](docs/panel-health-patient-dark.webp) | ![Hasta dosyası (light)](docs/panel-health-patient-light.webp) |
| ![Tahlil sonucu (dark)](docs/panel-health-lab-dark.webp) | ![Tahlil sonucu (light)](docs/panel-health-lab-light.webp) |

**Satış Takibi**

| Dark | Light |
|------|-------|
| ![Satış özeti (dark)](docs/panel-crm-dark.webp) | ![Satış özeti (light)](docs/panel-crm-light.webp) |
| ![Fırsat panosu (dark)](docs/panel-crm-deals-dark.webp) | ![Fırsat panosu (light)](docs/panel-crm-deals-light.webp) |
| ![Teklif (dark)](docs/panel-crm-quote-dark.webp) | ![Teklif (light)](docs/panel-crm-quote-light.webp) |

**Finans**

| Dark | Light |
|------|-------|
| ![Finans özeti (dark)](docs/panel-finance-dark.webp) | ![Finans özeti (light)](docs/panel-finance-light.webp) |
| ![Fatura (dark)](docs/panel-finance-invoice-dark.webp) | ![Fatura (light)](docs/panel-finance-invoice-light.webp) |
| ![Giderler (dark)](docs/panel-finance-expenses-dark.webp) | ![Giderler (light)](docs/panel-finance-expenses-light.webp) |
| ![Cari hesap (dark)](docs/panel-finance-account-dark.webp) | ![Cari hesap (light)](docs/panel-finance-account-light.webp) |

**Eğitim**

| Dark | Light |
|------|-------|
| ![Eğitim özeti (dark)](docs/panel-education-dark.webp) | ![Eğitim özeti (light)](docs/panel-education-light.webp) |
| ![Kurslar (dark)](docs/panel-education-courses-dark.webp) | ![Kurslar (light)](docs/panel-education-courses-light.webp) |
| ![Kurs detayı (dark)](docs/panel-education-course-dark.webp) | ![Kurs detayı (light)](docs/panel-education-course-light.webp) |
| ![Öğrenciler (dark)](docs/panel-education-students-dark.webp) | ![Öğrenciler (light)](docs/panel-education-students-light.webp) |
| ![Ödev değerlendirme (dark)](docs/panel-education-assignments-dark.webp) | ![Ödev değerlendirme (light)](docs/panel-education-assignments-light.webp) |

**Restoran**

| Dark | Light |
|------|-------|
| ![Restoran özeti (dark)](docs/panel-restaurant-dark.webp) | ![Restoran özeti (light)](docs/panel-restaurant-light.webp) |
| ![Siparişler (dark)](docs/panel-restaurant-orders-dark.webp) | ![Siparişler (light)](docs/panel-restaurant-orders-light.webp) |
| ![Masalar (dark)](docs/panel-restaurant-tables-dark.webp) | ![Masalar (light)](docs/panel-restaurant-tables-light.webp) |
| ![Menü (dark)](docs/panel-restaurant-menu-dark.webp) | ![Menü (light)](docs/panel-restaurant-menu-light.webp) |

**Kargo**

| Dark | Light |
|------|-------|
| ![Kargo özeti (dark)](docs/panel-cargo-dark.webp) | ![Kargo özeti (light)](docs/panel-cargo-light.webp) |
| ![Gönderiler (dark)](docs/panel-cargo-shipments-dark.webp) | ![Gönderiler (light)](docs/panel-cargo-shipments-light.webp) |
| ![Gönderi ayrıntısı (dark)](docs/panel-cargo-shipment-dark.webp) | ![Gönderi ayrıntısı (light)](docs/panel-cargo-shipment-light.webp) |
| ![Kuryeler (dark)](docs/panel-cargo-couriers-dark.webp) | ![Kuryeler (light)](docs/panel-cargo-couriers-light.webp) |
| ![Şubeler (dark)](docs/panel-cargo-branches-dark.webp) | ![Şubeler (light)](docs/panel-cargo-branches-light.webp) |

**Emlak**

| Dark | Light |
|------|-------|
| ![Emlak özeti (dark)](docs/panel-realestate-dark.webp) | ![Emlak özeti (light)](docs/panel-realestate-light.webp) |
| ![İlanlar (dark)](docs/panel-realestate-listings-dark.webp) | ![İlanlar (light)](docs/panel-realestate-listings-light.webp) |
| ![İlan ayrıntısı (dark)](docs/panel-realestate-listing-dark.webp) | ![İlan ayrıntısı (light)](docs/panel-realestate-listing-light.webp) |
| ![Talepler (dark)](docs/panel-realestate-requests-dark.webp) | ![Talepler (light)](docs/panel-realestate-requests-light.webp) |
| ![Gösterimler (dark)](docs/panel-realestate-viewings-dark.webp) | ![Gösterimler (light)](docs/panel-realestate-viewings-light.webp) |

**Proje Yönetimi**

| Dark | Light |
|------|-------|
| ![Proje özeti (dark)](docs/panel-projects-dark.webp) | ![Proje özeti (light)](docs/panel-projects-light.webp) |
| ![Projeler (dark)](docs/panel-projects-list-dark.webp) | ![Projeler (light)](docs/panel-projects-list-light.webp) |
| ![Zaman çizelgesi (dark)](docs/panel-projects-timeline-dark.webp) | ![Zaman çizelgesi (light)](docs/panel-projects-timeline-light.webp) |
| ![Proje ayrıntısı (dark)](docs/panel-projects-project-dark.webp) | ![Proje ayrıntısı (light)](docs/panel-projects-project-light.webp) |
| ![Görevler (dark)](docs/panel-projects-tasks-dark.webp) | ![Görevler (light)](docs/panel-projects-tasks-light.webp) |
| ![Ekip (dark)](docs/panel-projects-team-dark.webp) | ![Ekip (light)](docs/panel-projects-team-light.webp) |

**Analitik**

| Dark | Light |
|------|-------|
| ![Site özeti (dark)](docs/panel-analytics-dark.webp) | ![Site özeti (light)](docs/panel-analytics-light.webp) |
| ![Canlı (dark)](docs/panel-analytics-live-dark.webp) | ![Canlı (light)](docs/panel-analytics-live-light.webp) |
| ![Sayfalar (dark)](docs/panel-analytics-pages-dark.webp) | ![Sayfalar (light)](docs/panel-analytics-pages-light.webp) |
| ![Sayfa ayrıntısı (dark)](docs/panel-analytics-page-dark.webp) | ![Sayfa ayrıntısı (light)](docs/panel-analytics-page-light.webp) |
| ![Dönüşümler (dark)](docs/panel-analytics-conversions-dark.webp) | ![Dönüşümler (light)](docs/panel-analytics-conversions-light.webp) |

</details>

<details>
<summary><b>UI Kit</b> (11)</summary>

**Grafik ve İstatistik**

| Dark | Light |
|------|-------|
| ![UI Kit: Grafik ve İstatistik (dark)](docs/ui-kit-charts-dark.webp) | ![UI Kit: Grafik ve İstatistik (light)](docs/ui-kit-charts-light.webp) |

**Süreç ve Akış**

| Dark | Light |
|------|-------|
| ![UI Kit: Süreç ve Akış (dark)](docs/ui-kit-process-dark.webp) | ![UI Kit: Süreç ve Akış (light)](docs/ui-kit-process-light.webp) |

**Tablolar**

| Dark | Light |
|------|-------|
| ![UI Kit: Tablolar (dark)](docs/ui-kit-tables-dark.webp) | ![UI Kit: Tablolar (light)](docs/ui-kit-tables-light.webp) |

**Formlar**

| Dark | Light |
|------|-------|
| ![UI Kit: Formlar (dark)](docs/ui-kit-forms-dark.webp) | ![UI Kit: Formlar (light)](docs/ui-kit-forms-light.webp) |

**İçerik Editörü**

| Dark | Light |
|------|-------|
| ![UI Kit: İçerik Editörü (dark)](docs/ui-kit-editor-dark.webp) | ![UI Kit: İçerik Editörü (light)](docs/ui-kit-editor-light.webp) |

**Hazır Kartlar**

| Dark | Light |
|------|-------|
| ![UI Kit: Hazır Kartlar (dark)](docs/ui-kit-widgets-dark.webp) | ![UI Kit: Hazır Kartlar (light)](docs/ui-kit-widgets-light.webp) |

**Takvim**

| Dark | Light |
|------|-------|
| ![UI Kit: Takvim (dark)](docs/ui-kit-calendar-dark.webp) | ![UI Kit: Takvim (light)](docs/ui-kit-calendar-light.webp) |

**Harita**

| Dark | Light |
|------|-------|
| ![UI Kit: Harita (dark)](docs/ui-kit-maps-dark.webp) | ![UI Kit: Harita (light)](docs/ui-kit-maps-light.webp) |

**Mesajlar**

| Dark | Light |
|------|-------|
| ![UI Kit: Mesajlar (dark)](docs/ui-kit-messages-dark.webp) | ![UI Kit: Mesajlar (light)](docs/ui-kit-messages-light.webp) |

**Gelen Kutusu**

| Dark | Light |
|------|-------|
| ![UI Kit: Gelen Kutusu (dark)](docs/ui-kit-inbox-dark.webp) | ![UI Kit: Gelen Kutusu (light)](docs/ui-kit-inbox-light.webp) |

**Kanban**

| Dark | Light |
|------|-------|
| ![UI Kit: Kanban (dark)](docs/ui-kit-kanban-dark.webp) | ![UI Kit: Kanban (light)](docs/ui-kit-kanban-light.webp) |

</details>

<details>
<summary><b>Bileşenler</b> (5)</summary>

**Buton ve Rozet**

| Dark | Light |
|------|-------|
| ![Bileşenler: Buton ve Rozet (dark)](docs/gallery-buttons-dark.webp) | ![Bileşenler: Buton ve Rozet (light)](docs/gallery-buttons-light.webp) |

**Form Girişleri**

| Dark | Light |
|------|-------|
| ![Bileşenler: Form Girişleri (dark)](docs/gallery-inputs-dark.webp) | ![Bileşenler: Form Girişleri (light)](docs/gallery-inputs-light.webp) |

**Seçim**

| Dark | Light |
|------|-------|
| ![Bileşenler: Seçim (dark)](docs/gallery-selection-dark.webp) | ![Bileşenler: Seçim (light)](docs/gallery-selection-light.webp) |

**Açılır Pencereler**

| Dark | Light |
|------|-------|
| ![Bileşenler: Açılır Pencereler (dark)](docs/gallery-overlays-dark.webp) | ![Bileşenler: Açılır Pencereler (light)](docs/gallery-overlays-light.webp) |

**Gezinme ve İçerik**

| Dark | Light |
|------|-------|
| ![Bileşenler: Gezinme ve İçerik (dark)](docs/gallery-content-dark.webp) | ![Bileşenler: Gezinme ve İçerik (light)](docs/gallery-content-light.webp) |

</details>
