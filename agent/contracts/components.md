# Contract: Reusable Component'lar (prop/emit imzaları)

**Bağlayıcı.** Aşağıdaki shared component'ların ve composable'ların public arayüzü sabittir. İç implementasyon serbest, imza değil. Hepsi `src/components/shared/` (component) veya `src/composables/` (composable) altında.

## DataTable — `components/shared/DataTable.vue`

`@tanstack/vue-table` üzerine shadcn-vue Table primitive'leriyle headless wrapper. Generic.

```ts
// Props
defineProps<{
  columns: ColumnDef<TData, TValue>[]   // @tanstack/vue-table ColumnDef
  data: TData[]
  loading?: boolean
  pageCount?: number                     // server/mock-side pagination için
  pageIndex?: number                     // verilirse sayfa parent'tan izlenir
  initialFilter?: string                 // arama kutusunun açılıştaki metni
  enableRowSelection?: boolean
}>()

// Emits
defineEmits<{
  'update:pagination': [{ pageIndex: number; pageSize: number }]
  'update:sorting': [SortingState]
  'update:globalFilter': [string]
  'rowSelectionChange': [selectedRows: TData[]]
}>()
```

**Sözleşme:** Sorting, pagination, global filter **server-side/manual** modda çalışır (mock `users.list` parametre alır). Yani DataTable state değiştiğinde emit eder, veriyi kendisi filtrelemez; parent vue-query ile yeniden çeker. Row selection bulk action'ları besler.

**Telefon (640 px altı):** satırlar `DataTableCards` ile karta dönüşür, ek kod gerekmez. İlk sütun kartın başlığı, `actions` kimlikli sütun sağ üst köşesi, kalanlar "ad: değer" satırları olur. Bu yüzden kaydı tanıtan sütunu başa koy, işlem sütununa `actions` adını ver, hücrelere sabit genişlik verme (`sm:min-w-…` kullan).

## ActiveIndicator — `components/shared/ActiveIndicator.vue`

Seçili sekmenin arkasında kayan zemin. `TabsList` (dolayısıyla `FolderTabs`) ve `SegmentedControl` içinde hazır gelir. Yeni bir seçicide `relative` kabın ilk çocuğu yap; öğeler `relative` olmalı ve `data-state="active"`, `data-state="checked"` ya da `aria-pressed="true"` taşımalı. Zemin rengi `class` ile değişir.

## Tema geçişi — `composables/useTheme.ts`

Tema düğmesine `@click="toggle"` bağla: yeni tema düğmeden başlayan bir daireyle açılır. Başka yerden `set(value, origin)` çağır. Temayı doğrudan store'dan değiştirme, geçiş çalışmaz. Hareketi azaltan kullanıcıda ve desteklemeyen tarayıcıda tema anında değişir.

## Çerçeve varyantları — `lib/layout-variants.ts`

`classic` · `dark` (koyu menü) · `floating` (yüzen panel). Seçim `useUiStore().layout` içindedir. Yalnızca `DashboardLayout`, `AppHeader` ve `AppSidebar` farklılaşır; sayfa kodu varyanta bakmaz.

- Projenin varsayılanı: `DEFAULT_LAYOUT`. Kullanıcı seçemesin istenirse `AppHeader` içindeki `LayoutMenu` ve `SettingsAppearance` içindeki çerçeve bölümü silinir.
- `floating:` sınıf öneki yalnızca masaüstünde ve yüzen panelde çalışır. Çerçeve renkleri `--shell` ve `.on-shell` ile `style.css` içindedir.
- Ekran boyuna göre yükseklik hesaplayan sayfa `var(--shell-inset)` değerini de düşer (bkz. `UiKitMessagesView`).
- Menüde seçili öğenin zemini `bg-sidebar-active`.

## FolderTabs — `components/shared/FolderTabs.vue`

Klasör görünümlü sekmeler: sekme şeridi alttaki kart veya tabloyla tek parça durur.

```ts
props: { items: readonly { value: T; label: string; count?: number }[] }
v-model: T   // seçili sekme
```

**Sözleşme:** Slot'un kökü tek bir kart olmalı (`DataTable`, `PanelCard`, `Card`). İçerik sekme değişince yeniden kurulmaz; veriyi parent değiştirir (bkz. `TablesTabbed`).

## SearchSelect · DatePicker · DateRangePicker — `components/shared/`

Aramalı seçim kutusu ve tarih seçiciler. Üçü de `id`, `placeholder`, `disabled`, `invalid` alır; doğrulamalı formda `useField` değerini `v-model`'e bağla.

```ts
// SearchSelect: uzun listeler. Türkçe harf yazmadan da bulur (lib/search.ts → foldText)
props: { items: readonly { value: T; label: string; hint?: string }[]; clearable?: boolean }
v-model: T | null

// DatePicker: tek gün
props: { min?: string; max?: string }     // YYYY-MM-DD
v-model: string | null                    // YYYY-MM-DD

// DateRangePicker: hazır aralıklar + takvim (lib/date-range.ts)
props: { clearable?: boolean; align?: 'start' | 'end' }
v-model: { from: string; to: string } | null   // iki uç da dahil
```

## StepProgress · RankedList · DetailList — `components/shared/`

```ts
// StepProgress: adım göstergesi; `current` sıradaki adım, hepsi bittiyse steps.length
props: { steps: { key: string; label: string; hint?: string }[]; current: number }

// RankedList: büyükten küçüğe sıralı, çubuklu liste kartı
props: { title: string; subtitle?: string; items: { id: T; name: string; value: number; rank?: number }[];
         format: (value: number) => string; selectable?: boolean }
v-model:selected: T | null

// DetailList: ikonlu bilgi satırları (iletişim, kayıt ayrıntıları)
props: { items: { key: string; icon: Component; label: string; text: string; href?: string }[] }
```

## BackLink — `components/shared/BackLink.vue`

Detaydan listeye dönüş. `to: string` liste route adıdır; listeden gelindiyse süzgeçli adresine döner. Metin slot'ta.

## useListQuery · useListRows — `composables/useListQuery.ts`

```ts
// Liste süzgeçleri adreste durur (q, page ve sayfanın kendi parametreleri)
useListQuery(): { param(name); patch(changes); filter(name); search: Ref<string>; range: Ref<DateRange | null>; pageIndex: Ref<number> }

// Bellekteki kayıtları sıralar ve sayfalar; karşılaştırıcı adı DataTable sütun kimliğidir
useListRows(items, comparators, pageIndex): { sorting, pageCount, rows }
```

`range` adresteki `from` ve `to` günleridir. Liste kısalıp açık sayfa boş kalırsa son sayfaya dönülür. Süzgeç değiştiren `patch` çağrısı `page: undefined` da göndermeli. `DataTable`'a `page-index` ve `initial-filter` ver.

## Gelen kutusu — `components/inbox/` + `composables/useInbox.ts`

```ts
// Talep tipi `Ticket`i (lib/tickets.ts) genişletir; sayfaya özgü alanlar korunur
useInbox(tickets: Ref<T[]>, { draftsKey: string, detailOf: (ticket: T) => string })
```

- `InboxList` (sekme, arama, satırlar) ve `InboxThread` (yazışma, yanıt) bu composable'ın döndürdükleriyle çalışır. Açık talep adreste `?ticket=<id>` olarak durur.
- `InboxThread` sağ sütunu slot'tan alır: müşteri, ilgili sipariş gibi kartlar.
- `draftsKey` her gelen kutusunda farklı olmalı. Örnek kullanım: `UiKitInboxView.vue`, `panels/ecommerce/SupportView.vue`.

## Collapse — `components/shared/Collapse.vue`

İçeriği yükseklik animasyonuyla açıp kapatır: `open: boolean`, içerik slot'ta. Kapalıyken içerik DOM'da kalır ama `inert` olur. Yan menünün alt menüleri kullanır; menüde aynı anda tek alt menü açık kalır.

## Takvim — `components/calendar/`

Veriden bağımsız çizim parçaları: `CalendarToolbar`, `CalendarMonth`, `CalendarTimeGrid` (hafta, gün), `CalendarAgenda` (dar ekran), `CalendarEventRow`. Sayfa kendi kaydını `CalendarItem`a (lib/calendar.ts) çevirir, `groupByDay` ile `itemsByDay` olarak verir; gezinme `useCalendarNavigation(today)` composable'ındadır.

- Olaylar kayıt kimliği taşır: `edit(id)`, `move(id, date, startMinute?, lane?)`, `create(date, startMinute?, lane?)`, `openDay(date)`.
- `CalendarTimeGrid`: `lanes` verilirse tek gün kişi ya da oda sütunlarına bölünür (`item.lane` eşleşir). `fromHour`, `toHour`, `hourHeight` ızgarayı, `isClosed(date, lane?)` kapalı sütunları belirler.
- `item.locked` kayıt sürüklenemez. Örnek kullanım: `UiKitCalendarView.vue`, `panels/booking/CalendarView.vue`.

## Kanban — `components/kanban/`

Karttan bağımsız pano parçaları. Kartların sırası dizideki sıradır; `moveCard(cards, id, changes, beforeId)` (lib/kanban.ts) taşır.

- `KanbanBoard`: sütunları dizer. `announcement` taşımayı ekran okuyucuya bildirir, `dense` beş ve üzeri sütunu geniş ekrana sığdırır.
- `KanbanColumn`: `column { id, label, dotClass }`, `cards` (`id` taşıyan herhangi bir tip), `hint` (toplam tutar gibi), `v-model:dragging-id` (bütün sütunlarda aynı ref); `move(id, column, beforeId)` yayar. Kart `#card="{ card, isFirst, isLast, shift }"`, alt kısım `#footer` slot'undan gelir.
- `KanbanCardMenu`: sürüklemenin klavye ve dokunmatik karşılığı; her kartta bulunmalı. Ek seçenekler slot'tan.
- `KanbanToolbar`: arama ve kişi süzgeci; `people { id, name }[]`.

Örnek kullanım: `UiKitKanbanView.vue`, `panels/crm/DealsView.vue`.

## Belge — `components/document/` + `composables/useDocumentLines.ts`

Kalemli belgelerin (teklif, fatura) ortak parçaları. Kalem tipi `DocumentLine<P>` ve toplam hesabı `documentTotals({ lines, discount })` `lib/documents.ts` içindedir; oranlar yüzde, KDV `VAT_RATE`.

- `DocumentPaper`: yazdırılabilir kağıt. `title`, `no`, `to { name, details[] }`, `dates { label, value }[]`, `lines` (`title` çevrilmiş kalem adı), `discount`, `note?`; toplamların altına ek satır `#totals` slot'undan.
- `DocumentTotals`: ara toplam, indirim, KDV ve genel toplam; `amounts { lines, discount }`.
- `useDocumentLines(initial, defaultProduct)`: formdaki kalemler ve indirim. Kaydetmeden önce `validate()`, sonra `values`.
- `LineItemsEditor` (`form`, `options { value, label }[]`) ve `DocumentSummary` (`form`; `cancel` yayar, Kaydet düğmesi formu gönderir) bu composable'ı alır, aynı `<form>` içinde durur.

Örnek kullanım: `panels/crm/components/QuoteForm.vue`, `panels/finance/components/InvoiceForm.vue`.

## Sayı ve telefon girişi

- `lib/decimal.ts`: `parseDecimal(text)` elle yazılan tutarı çevirir (`1.250,50`, `12,5`, `12.5`), anlaşılmazsa null; `decimalText(value)` kutuya geri yazar.
- `lib/phone.ts`: `isPhone(value)`, karşılaştırma için `phoneDigits(phone)`.

## Yazdırma

Yan menü, üst çubuk ve bildirimler kâğıda çıkmaz; koyu temada da açık renkler basılır. Sayfa kendi düğmelerini ve yan sütununu `print:hidden` ile gizler. Örnek: `panels/crm/QuoteView.vue`.

## lib/period.ts

Dönem hesapları: `periodOf`, `shiftPeriod`, `bucketsOf`, `sumByBucket`, `sumBy`, `changePct`. Panellerin özet sayfaları kullanır.

## PersonAvatar — `components/shared/PersonAvatar.vue`

Baş harfli yuvarlak: `name`, isteğe bağlı `online` (yeşil nokta).

## TextArea — `components/shared/TextArea.vue`

Çok satırlı metin alanı; `rows`, `placeholder`, `maxlength` gibi öznitelikler doğrudan geçer. `v-model: string`, `focus()` dışa açıktır.

## ConfirmDialog + useConfirm

shadcn-vue `AlertDialog` temelli, imperatif kullanım için composable.

```ts
// composables/useConfirm.ts
interface ConfirmOptions {
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'default' | 'destructive'
}
function useConfirm(): {
  confirm: (options: ConfirmOptions) => Promise<boolean>   // true = onaylandı
}
```

- `components/shared/ConfirmDialog.vue` App seviyesinde bir kez mount edilir (provider deseni veya global state).
- `confirm(...)` bir Promise döner; kullanıcı onaylarsa `true`, iptal/kapatırsa `false`.
- Danger Zone, bulk delete gibi yerlerde kullanılır.

## StatCard — `components/shared/StatCard.vue`

KPI kartı: Lucide ikon, 0'dan sayan değer, dönem karşılaştırması ve mini trend.

```ts
defineProps<{
  label: string            // i18n ile çözülmüş metin (parent çözer)
  value: number | string   // sayı → AnimatedNumber ile 0'dan sayar; metin → olduğu gibi
  format?: (value: number) => string  // sayı biçimi (Intl)
  deltaPct?: number        // pozitifse yeşil ↑, negatifse kırmızı ↓
  deltaLabel?: string      // örn. "geçen aya göre"
  lowerIsBetter?: boolean  // düşüşün iyi olduğu değerler (bekleme süresi): renkler ters döner
  icon?: Component         // lucide component
  trend?: number[]         // mini çizgi grafik
}>()
```

## ChartCard — `components/shared/ChartCard.vue`

vue-chartjs sarmalı (Line/Bar/Doughnut). `PanelCard` içinde başlık + grafik.

```ts
defineProps<{
  title: string
  type: 'line' | 'bar' | 'doughnut'
  // chart.js data/options — tip için chart.js tiplerini import et
  data: ChartData
  subtitle?: string
  config?: CartesianConfig // eksen/biçim/lejant kısayolları (useChartTheme)
  options?: ChartOptions   // üretilen seçeneklerin üst düzey alanlarını ezer
  height?: string
}>()
```

**Sözleşme:** Chart.js gerekli controller/element'leri **bir kez** register edilir (`lib/` içinde bir `chart-register.ts` veya ChartCard içinde modül-seviye). Dark mode'da grid/label renkleri theme'e uymalı (`[Serbest]` reaktif options).

**Animasyon:** Kart mount olunca oynar. Veri değişince baştan oynatmak için karta `:key` ver (bkz. `useDashboardSummary` → `viewKey`). Grafik kapsayıcısı `chart-frame` sınıfını kullanmalı; küsuratlı genişlik Chart.js'in açılış animasyonunu iptal eder.

## TurkeyMap — `components/shared/TurkeyMap.vue`

Türkiye il haritası (SVG, dış servis istemez). İl verisi: `lib/turkey-provinces.ts`.

```ts
props: {
  values: Record<number, number>       // plaka kodu → değer; eksik il "veri yok" renginde
  label: string                        // ekran okuyucu etiketi
  format?: (value: number) => string
  highlighted?: number[] | null        // verilirse diğer iller soluklaşır
}
v-model:selected: number | null        // seçili plaka
```

Renkler `--chart-1` tonlarıdır; iller değerlerine göre eşit kalabalıkta 5 gruba ayrılır. İller klavyeyle gezilmez, bu yüzden yanına bir seçim kutusu koy (bkz. `MapsDetail`).

---

## FormField — `components/shared/FormField.vue`

VeeValidate + shadcn input için ince sarmalı. Label + input + hata mesajı düzenini standartlaştırır.

```ts
defineProps<{
  name: string             // VeeValidate field adı
  label?: string
  type?: string            // 'text' | 'email' | 'password' | ...
  placeholder?: string
}>()
```

**Sözleşme:** Form schema'ları **her zaman** `toTypedSchema(zodSchema)` ile VeeValidate'e geçer (PROJECT.md gotcha 3). FormField, `useField(name)` ile değer + hata mesajını bağlar.

## useTheme — `composables/useTheme.ts`

`useUiStore` üstüne ince sarmalı (opsiyonel ama önerilir). `<html>` class senkronizasyonu **tek noktada** burada veya store watch'ında olur (ikisinde birden değil).

```ts
function useTheme(): { theme: Ref<Theme>; isDark: Ref<boolean>; toggle: () => void }
```

## useLocale — `composables/useLocale.ts`

`useUiStore.locale` ile vue-i18n `locale`'ini senkron tutar.

```ts
function useLocale(): { locale: Ref<Locale>; setLocale: (l: Locale) => void; available: Locale[] }
```

## Serbestlik

- `[Serbest]` İç markup, slot tasarımı, ek opsiyonel prop'lar. Yukarıdaki **zorunlu prop/emit adları** sabit.
- `[Serbest]` ConfirmDialog'un provider mı yoksa pinia/global state mi ile kurulacağı — Promise tabanlı `confirm()` API'si sabit kaldığı sürece.
