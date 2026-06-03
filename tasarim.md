# Tasarım Geliştirme Planı — craftmatch.be

## 1. Mevcut Durum Analizi

### Güçlü Yönler
- Tailwind CSS v4 + CSS variables ile modern bir temel
- OKLCH renk uzayı kullanımı (HDR uyumlu)
- Dark/light mode altyapısı hazır
- shadcn/ui ile Base UI entegrasyonu
- Framer Motion kurulu (ancak aktif kullanılmıyor)
- Glassmorphism panel utility'i mevcut
- Tutarlı radius ölçeklendirmesi

### Zayıf Yönler
- **Marka kimliği yok:** Renk paleti gri/ağırlıklı, ayırt edici değil
- **Tipik görünüm:** Sıradan shadcn/ui görünümü, özgünlük yok
- **Padding/spacing dengesiz:** Landing sayfası içerik yoğun, nefes alma alanı az
- **Dashboard deneyimi zayıf:** Sadece sidebar + içerik, kullanıcıyı yönlendiren onboarding yok
- **Animasyon eksik:** Sayfa geçişleri, yükleme durumları, mikro-etkileşimler yok
- **Boş/hata durumları yetersiz:** Sadece metin gösteriliyor, görsel hiyerarşi zayıf
- **Form tasarımları sade:** Multi-step signup akışı görsel olarak zenginleştirilebilir
- **Tutarsız UI component seti:** Sadece 8 temel komponent var, eksik çok şey var
- **Duyarlılık (responsive):** Mobilde bazı alanlar taşma yapıyor veya okunabilirlik sorunlu

---

## 2. Marka Kimliği & Görsel Dil

### 2.1 Renk Sistemi

Mevcut sistem nötr + mavi. Bunun yerine Belçika pazarına hitap eden, akılda kalıcı bir palet önerisi:

```css
/* Önerilen Marka Paleti */
:root {
  /* Brand - Sıcak mavi + turkuaz (güven + enerji) */
  --brand-50:  oklch(0.97 0.02 220);
  --brand-100: oklch(0.92 0.04 230);
  --brand-200: oklch(0.85 0.08 235);
  --brand-300: oklch(0.75 0.12 240);
  --brand-400: oklch(0.65 0.15 245);
  --brand-500: oklch(0.55 0.18 250);  /* Primary */
  --brand-600: oklch(0.45 0.16 255);
  --brand-700: oklch(0.38 0.14 260);
  --brand-800: oklch(0.30 0.11 265);
  --brand-900: oklch(0.22 0.08 270);

  /* Accent - Canlı turuncu (aksiyon, CTA) */
  --accent-50:  oklch(0.97 0.03 60);
  --accent-500: oklch(0.70 0.18 55);
  /* ... */

  /* Surface - Sıcak nötr */
  --surface-50:  oklch(0.99 0.005 80);
  --surface-100: oklch(0.97 0.01 80);
  /* ... */
}
```

- **Primary:** Koyu gökyüzü mavisi (`oklch(0.55 0.18 250)`) — güven ve profesyonellik
- **Accent:** Canlı mercan/turuncu — CTA butonları, öne çıkan elemanlar
- **Surface:** Hafif sıcak tonlu gri — Belçika'nın "warm" tarafını yansıtmak için soğuk gri yerine
- Arka planlarda gradient geçişlerinde brand-500 -> accent-500 arası geçişler

### 2.2 Tipografi

Mevcut Inter fontu iyi, ancak şunlar eklenmeli:

```css
/* Font sistemi */
--font-heading: "Inter", sans-serif;  /* Başlıklar (700-900 weight) */
--font-body: "Inter", sans-serif;     /* Gövde metni (400-500 weight) */
--font-mono: "JetBrains Mono", monospace; /* Kod/fiyat/teknik veri */
```

**Tipografik skala:**
- `display`: 4xl (3.5rem) — Hero başlıkları
- `h1`: 3xl (2.5rem) — Sayfa başlıkları
- `h2`: 2xl (1.75rem) — Bölüm başlıkları
- `h3`: xl (1.25rem) — Kart başlıkları
- `body`: base (1rem) — Varsayılan metin
- `body-sm`: sm (0.875rem) — Alt metin
- `caption`: xs (0.75rem) — Etiketler

### 2.3 Logo & İkonografi

- Logodaki gradient mavi -> cyan yerine brand -> accent geçişi
- Craftmatch.be yazısında "craft" kelimesi daha belirgin (zanaatkarlık vurgusu)
- İkonlarda lucide-react iyi, ancak outline değil "filled" varyantları belirli durumlarda kullanılabilir

---

## 3. Component Kataloğu Genişletme

### 3.1 Eksik UI Komponentleri

```
src/components/ui/                          # Mevcut: 8 komponent
├── alert.tsx                               # YENİ: Alert/notification bileşeni
├── avatar.tsx                              # YENİ: Profil fotoğrafı + badge
├── breadcrumb.tsx                          # YENİ: Sayfa bağlantı yolu
├── checkbox.tsx                            # YENİ: Checkbox input
├── command.tsx                             # YENİ: KBD komut paleti
├── data-table.tsx                          # YENİ: Tablo (admin/listeler)
├── dropdown-menu.tsx                       # YENİ: Açılır menü
├── empty-state.tsx                         # YENİ: Boş durum bileşeni
├── form.tsx                                # YENİ: Form wrapper + validation
├── input-otp.tsx                           # YENİ: Tek seferlik kod input
├── pagination.tsx                          # YENİ: Sayfalama
├── popover.tsx                             # YENİ: Popover/tooltip
├── progress.tsx                            # YENİ: Progress bar
├── radio-group.tsx                         # YENİ: Radio buton grubu
├── scroll-area.tsx                         # YENİ: Scrollable alan
├── separator.tsx                           # YENİ: Ayırıcı çizgi
├── skeleton.tsx                            # YENİ: Loading skeleton
├── slider.tsx                              # YENİ: Range slider
├── switch.tsx                              # YENİ: Toggle switch
├── tabs.tsx                                # YENİ: Tab navigasyonu
├── toast.tsx                               # YENİ: Bildirim toast
├── tooltip.tsx                             # YENİ: Araç ipucu
└── typography.tsx                          # YENİ: Tipografi wrapper
```

### 3.2 Domain-spesifik Komponentler

```
src/components/
├── jobs/
│   ├── JobCard.tsx                         # İş ilanı kartı
│   ├── JobSearchBar.tsx                    # Gelişmiş arama çubuğu
│   ├── JobFilters.tsx                      # Filtre paneli
│   └── JobTimeline.tsx                     # İş durum takibi
├── professionals/
│   ├── ProCard.tsx                         # Usta profili kartı
│   ├── ProRating.tsx                       # Yıldız/değerlendirme
│   ├── ProBadge.tsx                        # Onay/badge sistemi
│   └── ProGallery.tsx                      # Portfolyo galerisi
├── wallet/
│   ├── TokenBalance.tsx                    # Token bakiyesi animasyonlu
│   ├── TokenPackageCard.tsx                # Paket kartı
│   └── TransactionList.tsx                 # İşlem listesi
├── landing/
│   ├── HeroSection.tsx                     # Hero bölümü
│   ├── CategoryGrid.tsx                    # Kategori grid
│   ├── HowItWorks.tsx                      # Nasıl çalışır
│   ├── ValueProps.tsx                      # Değer önerileri
│   ├── CTABanner.tsx                       # Call-to-action banner
│   └── Footer.tsx                          # Footer
└── shared/
    ├── PageHeader.tsx                      # Sayfa başlık bileşeni
    ├── StatsCard.tsx                       # İstatistik kartı
    ├── StatusBadge.tsx                     # Durum badge'i
    └── LoadingState.tsx                    # Yükleme durumu
```

---

## 4. Animasyon & Mikro-etkileşim Stratejisi

Framer Motion kurulu ancak kullanılmıyor. Tüm projede tutarlı bir animasyon dili oluşturulmalı.

```tsx
// lib/animation.ts — Merkezi animasyon varyantları
export const fadeIn = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] } },
}

export const stagger = {
  animate: { transition: { staggerChildren: 0.06 } },
}

export const scaleIn = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1 },
}
```

### Animasyon Kategorileri

| Tip | Kullanım | Süre | Easing |
|---|---|---|---|
| **Page transition** | Sayfa geçişleri, layout shift | 300-400ms | `cubic-bezier(0.25, 0.1, 0.25, 1)` |
| **Stagger** | Liste elemanları, grid kartları | 60ms gecikmeli | ease-out |
| **Hover** | Kartlar, butonlar, linkler | 200ms | ease |
| **Enter/Exit** | Modal, drawer, dropdown | 200ms | ease |
| **Micro-interaction** | Beğenme, token harcama, bildirim | 150ms | spring |
| **Loading** | Skeleton shimmer | 1.5s | linear (loop) |

### Spesifik Animasyon Noktaları

1. **Hero bölümü:** Sayfa yüklenirken badge -> başlık -> alt yazı -> arama çubuğu sıralı giriş
2. **Kategori kartları:** Scroll into view'da scale + fade, hover'da hafif yükselme
3. **Token bakiyesi:** Değişimde sayı animasyonu (count-up)
4. **İşlem listesi:** Yeni işlem eklendiğinde slide-in
5. **Sidebar:** Mobilde slide-out/slide-in, masaüstünde daraltılabilir
6. **Bildirim:** Sağ üstten slide-in toast, otomatik kaybolma
7. **Butonlar:** Click'te hafif scale + ripple efekti
8. **Form geçişleri:** Multi-step formda step değişiminde slide

---

## 5. Sayfa Bazında Tasarım İyileştirmeleri

### 5.1 Landing Page (Anasayfa)

```
┌─────────────────────────────────────────────────────┐
│  🟦 NAVBAR (fixed, blur glass, scroll-aware)        │
├─────────────────────────────────────────────────────┤
│  🎯 HERO                                             │
│  - Full-screen, parallax background                  │
│  - Badge: "Belçika'nın 1 Numaralı Usta Platformu"   │
│  - Başlık: "Evinizdeki İşi Ustaya Sorun"             │
│  - Alt yazı + gradient vurgu                         │
│  - Arama: geniş, gölgeli, ikonlu, auto-suggest       │
│  - Stats bar: "1.200+ Usta · 5.000+ İş · 4.9★"      │
├─────────────────────────────────────────────────────┤
│  🔥 TREND SERVICELER                                 │
│  - Horizontal scrollable (mobile)                    │
│  - Grid (desktop)                                    │
│  - Her kart: icon, name, rating, "X kişi talep etti" │
├─────────────────────────────────────────────────────┤
│  ✅ VALUE PROPS (3 sütun)                            │
│  - hover: icon rengi değişimi + scale                │
│  - "Ücretsiz İlan", "Özel Teklifler", "Garantili İş" │
├─────────────────────────────────────────────────────┤
│  ❓ HOW IT WORKS (3 adım)                            │
│  - Timeline: dikey mobil, yatay desktop              │
│  - Her adımda: numara, başlık, açıklama, ikon        │
├─────────────────────────────────────────────────────┤
│  🖼️ CTA BANNERS (Join Pro + Simplify Life)           │
│  - Full-bleed görsel, overlay metin, gradient        │
│  - Diyagonal ayırıcı (section divider)               │
├─────────────────────────────────────────────────────┤
│  🛡️ GUARANTEE + CITIES + APP                        │
│  - Compact, bilgilendirici                            │
├─────────────────────────────────────────────────────┤
│  🟦 FOOTER (dark)                                    │
└─────────────────────────────────────────────────────┘
```

**İyileştirmeler:**
- Navbar scroll-aware: aşağı inince daha kompakt, yukarı çıkınca geniş
- Hero'da canlı istatistik barı (gerçek veri ile)
- Kategorilerde "X kişi bu hafta talep etti" etiketi
- How It Works bölümünde connecting çizgiler
- Section'lar arası diyagonal/dalgalı ayırıcılar (`clip-path`)
- Footer'da newsletter/email abonelik alanı

### 5.2 Dashboard (Müşteri & Usta)

Mevcut: Sabit sidebar + içerik alanı. Sıkıcı, kişiselleştirme yok.

**Önerilen layout:**
```
┌──────────────┬──────────────────────────────────────┐
│              │  📊 HEADER (user avatar, bildirimler, │
│  SIDEBAR     │     arama, hızlı aksiyon)            │
│  (daralt-    ├──────────────────────────────────────┤
│  malabilir)  │                                      │
│              │  📌 ONBOARDING BANNER                 │
│  - Logo      │  (yeni kullanıcılar için adım adım)  │
│  - Profil    │                                      │
│  - Menu      │  📋 ANA İÇERİK                       │
│  - Token     │  - İstatistik kartları (KPI)         │
│    (usta)    │  - İş listesi / Feed                  │
│  - Logout    │  - Tab'lı içerik (Tümü/Aktif/Bekleyen)│
│              │                                      │
└──────────────┴──────────────────────────────────────┘
```

**İyileştirmeler:**
- Sidebar daraltılabilir (collapsed: sadece ikonlar, geniş: ikon+metin)
- Header'da "Hoşgeldin, {isim}" + bildirim sayısı rozeti
- Quick actions: "Yeni İş Ekle", "Token Satın Al", "Profil Düzenle"
- Dashboard ana sayfasında kullanıcıya özel widgets
- Son aktivite timeline'ı

### 5.3 Professional Feed (İş Akışı)

- Kartlarda hover'da önizleme genişlemesi
- **Filter bar:** Kategori, şehir, aciliyet, token maliyeti filtreleri (chip-style)
- Empty state'te "Bildirim ayarla" CTA'sı (yeni iş çıkınca e-posta)
- Sayfalama yerine infinite scroll
- Her kartta lock ikonu renkli (kilitli/açık durumu)

### 5.4 Wallet / Token

- **Bakiye kartı:** Canlı daire grafiği (kullanılan/kalan token)
- **Paketler:** "En Popüler" etiketi animasyonlu, karşılaştırma tablosu
- **Satın alım:** Stripe Checkout'a geçişte loading skeleton
- İşlem geçmişinde aylık gruplama

### 5.5 Admin Panel

- **Header'da canlı veri:** "Bugün X yeni usta, Y iş talebi"
- **İstatistik kartları:** Sparkline grafikler (mini chart)
- **Onay kuyruğu:** Klavye kısayolları (1: onayla, 2: reddet)
- **Tablo:** Data table komponenti (sıralama, filtreleme, arama)

### 5.6 Auth (Login/Signup)

- **Split screen:** Sol görsel, sağ form (Belçika ev/iş görselleri)
- **Multi-step progress:** Yatay adım göstergesi, her adımda slide animasyonu
- **Social login:** Google, Apple, Facebook butonları
- **Password strength:** Görsel gösterge
- Hata durumlarında inline validation, shake animasyonu

---

## 6. Duyarlı Tasarım (Responsive) Stratejisi

| Breakpoint | Hedef | Yaklaşım |
|---|---|---|
| `< 640px` | Mobil | Tek sütun, bottom navigation (dashboard), hamburger menü |
| `640-1023px` | Tablet | 2 sütun, sidebar ikon seviyesinde |
| `1024-1279px` | Küçük desktop | 2-3 sütun, tam sidebar |
| `1280+` | Geniş desktop | 3-4 sütun, maksimum genişlik sınırı |

**Özel dikkat:**
- Dashboard'da mobil için **bottom tab bar** (sidebar yerine)
- Tablolar mobilde **card view**'e dönüşmeli
- Filter'lar mobilde **drawer** olarak açılmalı
- Dokunmatik için minimum hedef boyutu: 44x44px

---

## 7. Erişilebilirlik (A11y)

- Tüm ikonlarda `aria-hidden` veya `aria-label` kontrolü
- Form alanlarında `htmlFor` / `id` bağlantısı
- Renk kontrastı: AA standardı (4.5:1 normal metin, 3:1 büyük metin)
- Klavye navigasyonu: focus visible, tab order, skip link
- reduced motion media query desteği:
  ```css
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
    }
  }
  ```

---

## 8. Uygulama Sıralaması & Önceliklendirme

### Faz 1 — Temel Marka Dönüşümü (Hızlı Kazanımlar)

| # | Görev | Süre | Etki |
|---|---|---|---|
| 1 | Renk paleti güncelleme (CSS variables) | 2 saat | Yüksek |
| 2 | Tipografi sistemi ekleme | 1 saat | Orta |
| 3 | Logo/branding iyileştirme | 3 saat | Yüksek |
| 4 | Buton hover/active animasyonları | 1 saat | Orta |
| 5 | Yükleme skeleton komponenti | 2 saat | Orta |

### Faz 2 — Component Kataloğu

| # | Görev | Süre | Etki |
|---|---|---|---|
| 6 | Eksik shadcn/ui bileşenlerini ekleme | 4 saat | Yüksek |
| 7 | Empty-state komponenti | 1 saat | Yüksek |
| 8 | Toast/notification sistemi | 2 saat | Yüksek |
| 9 | Avatar + badge komponenti | 1 saat | Orta |
| 10 | Data table (admin için) | 3 saat | Yüksek |

### Faz 3 — Dashboard & Deneyim

| # | Görev | Süre | Etki |
|---|---|---|---|
| 11 | Dashboard sidebar mobil bottom nav | 3 saat | Yüksek |
| 12 | Dashboard onboarding banner | 2 saat | Orta |
| 13 | Admin KPI sparkline grafikler | 4 saat | Orta |
| 14 | Bildirim toast sistemi | 2 saat | Yüksek |
| 15 | Sayfa geçiş animasyonları | 3 saat | Düşük |

### Faz 4 — Landing Sayfası İyileştirme

| # | Görev | Süre | Etki |
|---|---|---|---|
| 16 | Hero animasyonlu giriş | 3 saat | Yüksek |
| 17 | Canlı istatistik barı | 2 saat | Orta |
| 18 | Section divider'lar | 2 saat | Düşük |
| 19 | Auto-suggest arama | 4 saat | Yüksek |
| 20 | Mobil kategoriler horizontal scroll | 2 saat | Orta |

### Faz 5 — Form & Etkileşim

| # | Görev | Süre | Etki |
|---|---|---|---|
| 21 | Auth split-screen layout | 3 saat | Yüksek |
| 22 | Multi-step form animasyonları | 3 saat | Orta |
| 23 | Token bakiye animasyonu | 2 saat | Düşük |
| 24 | Feed filtreleme sistemi | 4 saat | Yüksek |
| 25 | Erişilebilirlik denetimi | 3 saat | Yüksek |

---

## 9. Teknik Altyapı

### Yeni Bağımlılıklar Gerekebilir

```
# Grafik/görselleştirme (admin dashboard)
recharts veya nivo   # sparkline KPI grafikleri için

# Auto-suggest arama
@base-ui/react/autocomplete   # veya custom

# Toast bildirimleri
sonner   # hafif, popüler, framer-motion uyumlu

# Form validation
zod + @base-ui/react/form
```

### Klasör Yapısı Güncellemesi

```
src/
├── components/
│   ├── ui/           # Mevcut + yeni shadcn/ui bileşenleri
│   ├── layout/       # Layout bileşenleri (navbar, sidebar, footer)
│   ├── landing/      # Landing sayfası bileşenleri
│   ├── jobs/         # İş ilanı bileşenleri
│   ├── professionals/ # Usta profili bileşenleri
│   ├── wallet/       # Token/cüzdan bileşenleri
│   └── shared/       # Paylaşılan domain bileşenleri
├── lib/
│   ├── animation.ts  # Merkezi animasyon varyantları
│   ├── colors.ts     # Renk paleti utility
│   └── constants.ts  # Tasarım token sabitleri
├── hooks/
│   ├── use-scroll.ts           # Scroll pozisyonu
│   ├── use-intersection.ts     # Intersection observer
│   ├── use-count-up.ts         # Sayı animasyonu
│   └── use-media-query.ts      # Responsive kontrol
└── styles/
    ├── animations.css  # @keyframes tanımları
    └── shadcn-variants.ts  # CVA varyant şablonları
```

---

## 10. Tasarım Prensipleri

1. **Her boşluk bir fırsattır:** Empty state'ler asla sadece "Veri yok" yazmasın
2. **Her etkileşimin bir tepkisi olsun:** Butona tıklanınca, hover'da, focus'ta görsel geri bildirim
3. **Tutarlılık kazanır:** Aynı tip içerik aynı komponentle, aynı spacing ile sunulsun
4. **Mobil önce (mobile-first):** Her komponent önce mobilde test edilsin
5. **Belçika'ya özgü ol:** Renkler, görseller, dil seçenekleri Belçika pazarını yansıtsın
6. **Hız tasarımın bir parçasıdır:** Animasyonlar pürüzsüz, yüklemeler hızlı hissettirmeli
7. **Karanlık mod birinci sınıf olsun:** Dark mode sadece renk ters çevirme değil, ayrı bir deneyim
