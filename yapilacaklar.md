# CraftMatch Projesi - Geliştirme ve Özellik Raporu

Bu belge, CraftMatch (Hizmet Veren / Alan Eşleştirme Platformu) projesinin mevcut kod yapısı (Next.js App Router, Supabase, Tailwind, vb.) incelenerek, ödeme ve cüzdan sistemleri haricinde platformun kalitesini, kullanıcı deneyimini ve operasyonel verimliliğini artırmak amacıyla hazırlanmış geliştirme planıdır.

---

## 1. Gerçek Zamanlı Mesajlaşma Sistemi (In-App Chat)

Şu anda platformda `proposals` (teklifler) yapısı bulunmakta ancak kullanıcıların teklif öncesi veya sonrası detayları konuşabilmesi için bir iletişim arayüzü eksiktir.

*   **Problem:** Kullanıcılar iş detaylarını, fiyat pazarlığını veya ekstra talepleri iletememekte.
*   **Gereksinimler:**
    *   Teklif onaylandığında (veya teklif aşamasında müşterinin izniyle) taraflar arasında özel bir sohbet (chat) odasının açılması.
    *   Mesajların anlık olarak düşmesi (Supabase Realtime).
    *   İnşaat / tadilat / onarım gibi işler için kritik olan **dosya ve fotoğraf yükleme** (Supabase Storage) desteği.
    *   "Mesaj görüldü" (Okundu bilgisi) ve çevrimiçi durumu göstergeleri.
*   **Teknik Plan:** `(shared)/messages/[chatId]` route'u oluşturulacak, `chats` ve `messages` tabloları Supabase tarafına eklenecek.

## 2. Kapsamlı Bildirim Sistemi (Notifications)

Mevcut projede e-posta bildirimleri (Resend & react-email) ve bazı genel cron işleri (weekly-digest) var, ancak aktif kullanım sırasında kullanıcıyı içeride tutacak bir bildirim merkezi yok.

*   **Problem:** Kullanıcı yeni bir teklif geldiğini, işin onaylandığını veya mesaj aldığını sayfayı yenilemeden veya mailini kontrol etmeden göremiyor.
*   **Gereksinimler:**
    *   Header bölümünde anlık güncellenen (Supabase Realtime Subscription) bir "Bildirim Zili" (🔔).
    *   Tıklanan bildirimin kullanıcıyı ilgili route'a veya aksiyona yönlendirmesi.
    *   Okunmuş/Okunmamış durumlarının yönetimi.
*   **Teknik Plan:** Supabase üzerinde `notifications` tablosu eklenecek ve global bir Zustand veya React Context store'u ile bildirim state'leri yönetilecek.

## 3. Konum ve Harita Entegrasyonu (Geolocation & Spatial Search)

Hizmet eşleştirme platformlarında lokasyon, işin yapılıp yapılamayacağını belirleyen en önemli faktördür.

*   **Problem:** Aramalar şu an lokasyon bazlı mesafelere göre dinamik şekilde daraltılamıyor.
*   **Gereksinimler:**
    *   Adresleri enlem/boylam (latitude/longitude) formatına çevirme (Geocoding).
    *   İş arayan ustalar (fee) için "Bana x km yakındaki işleri göster" filtresi.
    *   Müşteriler (search) için "Semtimdeki puanı en yüksek ustalar" sıralaması.
    *   Harita görünümü (Map View - interaktif olarak usta/iş pinlerini gösterme).
*   **Teknik Plan:** PostgreSQL'in **PostGIS** extension'ı aktif edilip, tablo şemalarına `location (geometry)` tipi eklenecek. Konum filtrelemesi için `ST_DWithin` fonksiyonları kullanılacak. Mapbox veya Google Maps API üzerinden harita render edilecek.

## 4. Randevu ve Takvim Yönetimi (Scheduling & Availability)

Hizmetlerin sadece 'ne' olduğu değil, 'ne zaman' yapılacağı da kritik bir sözleşme parçasıdır.

*   **Problem:** İlanlarda işin ne zaman yapılacağı sadece metin açıklamasıyla belirlenebiliyor, bu da belirsizlik yaratıyor.
*   **Gereksinimler:**
    *   **Müşteri İçin:** İş oluştururken spesifik tarih seçimi veya esnek aralıklar ("Bu hafta içi öğleden sonraları") belirleyebilme.
    *   **Usta İçin:** Profilinde "Takvimim" bölümü. Dolu olduğu günleri bloke etme (Unavailable days) opsiyonu.
*   **Teknik Plan:** `react-day-picker` (Zaten Shadcn UI içinde mevcut ve entegre edilebilir) kullanılarak takvim bileşenleri oluşturulacak. `jobs` ve `user_availability` tablolarında tarih (timestamp range) tutulacak. 

## 5. Güvenlik, Onay ve Rozet Sistemi (Trust & Verification)

Hizmet sektöründe (özellikle eve usta çağrıldığında) kullanıcı güveni dönüşüm oranlarını (conversion rate) doğrudan etkiler.

*   **Problem:** Profillerin güvenilirliği sadece yorumlar üzerinden ölçülüyor.
*   **Gereksinimler:**
    *   **Telefon (SMS) Doğrulaması (OTP):** Tüm kullanıcılar (özellikle müşteriler) için.
    *   **Kimlik ve Şirket / Belge Doğrulaması:** Ustaların sisteme yükleyeceği vergi levhası veya mesleki yeterlilik belgelerinin Admin tarafından onaylanması süreci.
    *   Admin panelde onaydan geçenlere profillerinde **"Doğrulanmış Profil"** (Verified Professional) rozeti gösterilmesi.
*   **Teknik Plan:** Supabase Auth SMS provider entegrasyonu. Admin paneli detay sayfalarına (professionals/[id]) belge onay/red butonları eklenecek.

## 6. İleri Düzey SEO ve Dinamik Açılış Sayfaları (Marketing SEO)

Platformun organik trafik büyümesi için platformun public sayfalarının Arama Motoru Optimizasyonuna (SEO) ihtiyacı vardır.

*   **Problem:** Potansiyel müşteriler Google'da "Brüksel Boya Ustası" yazdığında platformumuza ulaşamıyor.
*   **Gereksinimler:**
    *   Otomatik oluşturulan (Dynamic) sitemap.xml ve robots.txt dosyaları.
    *   Şehir + Kategori (Örn: `/search/bruksel/boya-badana`) kombinasyonları için SEO uyumlu SEO başlıkları, meta açıklamaları ve Schema.org veri etiketlemeleri.
    *   Next.js SSR özellikleri tam kullanılarak bu linklerin Google botlarına her zaman hazır renderlanmış sunulması.
*   **Teknik Plan:** Next.js `generateMetadata` fonksiyonları kullanılacak. Kategori veya lokasyon bazlı statik landing page'ler projenin public alanında (`[locale]/[seo-slug]`) yapılandırılacak.

## 7. Anlaşmazlık Yönetimi ve Destek Merkezi (Dispute & Support)

Hizmet pazar yerlerinde sorun yaşanması kaçınılmazdır. Müşteri memnuniyetini sağlamak için resmi bir ihtilaf çözüm süreci olmalıdır.

*   **Problem:** İş tamamlanmadığında veya para / hizmet kalitesi sorunu çıktığında bunu raporlamak için uygulama içi bir yöntem yok.
*   **Gereksinimler:**
    *   Bir iş için (Job) "Sorun Bildir / İptal Et / Anlaşmazlık Başlat" butonu.
    *   Bu butona tıklandığında nedenin (fotoğraflarla) belirtilip direkt olarak platform Adminlerine bildirilmesi (Ticket creation).
    *   Admin panelinde "Destek Talepleri / İhtilaflar" sekmeleri.
*   **Teknik Plan:** `support_tickets` tablosu kurulacak. `(admin)/admin/disputes` sayfası eklenecek ve iş modelindeki durumlara (status enum) `disputed` durumu yansıtılacak.

## 8. UX Akıcılığı ve Next.js Optimizasyonları (Best Practices)

Kullanıcının sitede geçirdiği süreyi pürüzsüz hale getirecek temel framework yapılandırmaları.

*   **Problem:** Sayfa geçişlerinde, veri yüklenirken (API fetch) ekranlarda yaşanan beklenmeyen beyaz ekranlar veya sert geçişler.
*   **Gereksinimler:**
    *   Geciken veri çekme işlemleri için arayüzde Placeholder/Skeleton yapıları (`loading.tsx`).
    *   Beklenmedik hataların uygulamanın tamamını çökertmemesi, bozuk komponenti yakalaması (`error.tsx`).
    *   Geçersiz URL'ler için özel tasarımlı 404 sayfaları (`not-found.tsx`).
*   **Teknik Plan:** App Router hiyerarşisine uygun olarak global ve layout spesifik loading ve error dosyaları eklenecek (Örn: `(customer)/loading.tsx`, `search/loading.tsx`).

---

**Geliştirme Öncelik Önerisi (Fazlandırılmış Harita):**

*   **Faz 1 (Yüksek Öncelik - Çekirdek Deneyim):** Gerçek Zamanlı Mesajlaşma (#1) ve UX Optimizasyonları (#8).
*   **Faz 2 (Orta Öncelik - Aktif Kullanım):** Kapsamlı Bildirim Sistemi (#2) ve Güven/Belge Doğrulama (#5).
*   **Faz 3 (Büyüme - Ölçekleme):** Konum Entegrasyonları (PostGIS) (#3), Takvim Yönetimi (#4) ve SEO Dinamik sayfaları (#6).
