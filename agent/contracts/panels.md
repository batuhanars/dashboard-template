# Contract: Vitrin Panelleri

Yan menüdeki **Paneller** grubu, UI Kit parçalarından gerçek bir işin nasıl çıktığını gösterir. Her panel `src/panels/<ad>/` altında kendi başına durur:

```
src/panels/
├── index.ts            # panels listesi: menü sırası buradan gelir
├── types.ts            # Panel arayüzü
└── ecommerce/
    ├── index.ts        # menü, adresler, metinler (export const ecommercePanel: Panel)
    ├── *View.vue       # sayfalar; yalnızca compose eder
    ├── components/     # sayfa parçaları ve composable'lar (elle import edilir)
    ├── store.ts        # panelin ortak verisi (Pinia)
    ├── data/           # örnek veri; tarihler sayfanın açıldığı güne göre üretilir
    └── locales/        # tr.json, en.json; tek kök anahtar: panel adı
```

- **Kaldırmak:** `panels` listesindeki satırı ve import'u, sonra klasörü sil. Menü, adres ve metinler birlikte gider.
- **Eklemek:** klasörü oluştur, `Panel` nesnesini listeye ekle. Adresler `panels/<ad>/...`, route adları `<ad>-...` ile başlar.
- **Bağımlılık yönü:** panel ortak bileşenleri kullanır; ortak kod, UI Kit ve diğer paneller bir panelin içinden import etmez.
- Detay sayfası `meta.parent` ile listesine bağlanır (menüde liste seçili kalır, sayfa yolu buna göre çizilir).
- Örnek veri bellekte tutulur, sayfa yenilenince başa döner. Gerçek projede store'un yerini `lib/api.ts` ve vue-query alır.
