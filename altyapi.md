# CraftMatch Altyapı ve Veritabanı Geliştirme Raporu (altyapi.md)

Bu rapor; CraftMatch platformunun mevcut veritabanı şeması (Supabase), sunucu eylemleri (actions/admin.ts, proposals.ts, vb.) ve dosya yapısı üzerinden **Müşteri**, **Usta** ve **Admin** panellerinin teknik altyapısını güçlendirmek amacıyla hazırlanmıştır. Ödeme sistemleri kapsam dışı tutulmuştur.

---

## 1. Müşteri Paneli Altyapı İhtiyaçları (Customer Panel)

Müşteri paneli temel olarak iş ilanı oluşturma (`job_requests`), teklifleri inceleme (`proposals`) ve usta değerlendirme (`reviews`) süreçlerini yönetmektedir.

### A. Sohbet ve Canlı İletişim Altyapısı (In-App Chat Engine)
* **Mevcut Durum:** Teklif kabul edildiğinde (`acceptProposal`), usta ve müşterinin e-posta bilgileri birbirine mail yoluyla iletiliyor. Platform içi anlık iletişim bulunmuyor.
* **Gerekli Altyapı:**
  * **Veritabanı Tabloları:**
    * `chat_rooms`: `id (UUID)`, `job_request_id (FK)`, `customer_id (FK -> profiles)`, `professional_id (FK -> professionals)`, `created_at`.
    * `chat_messages`: `id (UUID)`, `room_id (FK -> chat_rooms)`, `sender_id (FK -> profiles)`, `message_text (text)`, `attachments (text[])`, `is_read (boolean)`, `created_at`.
  * **Supabase Realtime Tetikleyicileri:** `chat_messages` üzerinde INSERT yapıldığında istemciye (client) anlık push gönderen Realtime Policy yapılandırması.
  * **Amacı:** Bilgi gizliliğini korumak, ilan dışı anlaşmaları (disintermediation) azaltmak ve anlaşmazlık durumunda yöneticiye kanıt sunabilmek.

### B. Gelişmiş Medya ve Supabase Storage Yönetimi
* **Mevcut Durum:** `job_requests` tablosunda `photos` alanı `TEXT[]` formatındadır. Ancak bu resimlerin optimizasyonu, silinmesi ve güvenliği henüz altyapısal olarak tam kurgulanmamıştır.
* **Gerekli Altyapı:**
  * **Supabase Storage Bucket:** `job-attachments` adında public/private ayrımı iyi yapılmış bir kova.
  * **Storage RLS Policies:** Sadece ilanı oluşturan müşterinin fotoğraf ekleyebilmesini/silebilmesini sağlayan kurallar. Teklif veren ustaların bu fotoğrafları okuyabilmesi için `job_requests` tablosuna bağımlı okuma politikası.
  * **Görüntü Sıkıştırma (Resizing/Optimization Edges):** Resimlerin yüklenirken Supabase Image Transformation API (veya entegre edge function) ile optimize edilerek hem disk alanından tasarruf edilmesi hem de yüklenme hızının artırılması.

### C. İş Revizyonu ve Durum Geçişleri (State Machine)
* **Mevcut Durum:** İş durumları `OPEN`, `IN_PROGRESS`, `COMPLETED`, `EXPIRED`, `CANCELLED` olarak tanımlı ancak durumlar arası geçişler kontrolsüzdür.
* **Gerekli Altyapı:**
  * Durum değişikliklerinde eski tekliflerin akıbetini tayin eden PostgreSQL trigger kuralları. Örneğin; iş `CANCELLED` durumuna çekildiğinde, ilişkili tekliflerin durumunun otomatik olarak `WITHDRAWN` yapılması ve bildirim tetiklenmesi.

---

## 2. Usta Paneli Altyapı İhtiyaçları (Professional Panel)

Usta paneli; profillerin yönetimi (`professionals`), iş akışları (`feed`) ve tekliflerin yönetilmesi süreçlerini yürütür.

### A. Belge Yükleme ve Doğrulama Deposu (Verification Vault)
* **Mevcut Durum:** `professionals` tablosunda `kbo_verified`, `btw_verified`, `id_verified`, `insurance_verified` gibi boolean alanlar var. Ancak bu belgelerin fiziki olarak nereye yükleneceği ve nasıl saklanacağı belirsizdir.
* **Gerekli Altyapı:**
  * **Veritabanı Tablosu:** `professional_documents` tablosu:
    ```sql
    CREATE TABLE professional_documents (
      id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      professional_id UUID REFERENCES professionals(id) ON DELETE CASCADE,
      document_type   TEXT NOT NULL, -- 'KBO', 'BTW', 'ID', 'INSURANCE'
      file_url        TEXT NOT NULL,
      status          TEXT DEFAULT 'PENDING', -- 'PENDING', 'APPROVED', 'REJECTED'
      rejection_reason TEXT,
      created_at      TIMESTAMPTZ DEFAULT NOW(),
      updated_at      TIMESTAMPTZ DEFAULT NOW()
    );
    ```
  * **Supabase Private Storage Bucket:** `professional-verifications` kovası oluşturulmalıdır. Bu kova tamamen **private** (dışarıya kapalı) olmalı, dosyalara yalnızca ilgili usta kendi belgesiyse veya rolü `ADMIN` olan kullanıcılar erişebilmelidir.

### B. Coğrafi ve Akıllı Akış Arama Motoru (PostGIS / Location-Based Feed)
* **Mevcut Durum:** Ustalar işleri kategorilerine göre listeliyor ama mesafe/konum bazlı bir filtreleme altyapısı bulunmuyor.
* **Gerekli Altyapı:**
  * **PostGIS Entegrasyonu:** `professionals` ve `job_requests` tablolarındaki `city` ve `postal_code` metin alanlarının yanına koordinat bilgisi için `geom GEOMETRY(Point, 4326)` kolonu eklenmelidir.
  * Ustaların profilinde belirlediği hizmet yarıçapı (örneğin "Brüksel merkezli 30km yarıçap") ile işlerin yapıldığı konumları veritabanı seviyesinde `ST_DWithin` fonksiyonu kullanarak eşleştirecek bir Postgres RPC fonksiyon altyapısı.
  * **Dinamik Coğrafi İndeksleme (GIST):** Koordinat aramalarının milisaniyeler bazında yanıt vermesi için `INDEX` oluşturulması.

### C. Usta Portfolyo ve Referans Altyapısı
* **Mevcut Durum:** Basit bir bio ve ortalama puanlama var, ancak ustanın önceki işlerinin görselleri (öncesi/sonrası resimleri) altyapı olarak sistemli tutulmuyor.
* **Gerekli Altyapı:**
  * `professional_portfolio` tablosu: `id`, `professional_id`, `title`, `description`, `images (text[])`, `completed_date`, `created_at`.
  * Bu görsellerin yüklenmesi için `portfolio-images` adında public bir storage bucket.

---

## 3. Admin Paneli Altyapı İhtiyaçları (Admin Panel)

Admin paneli; onaylama süreçleri (`approve/rejectProfessional`), kategori CRUD işlemleri ve kullanıcı yönetimi işlemlerini yürütmektedir.

### A. Denetim Günlüğü ve Sistem Logları (Audit Logging & Activity Feed)
* **Mevcut Durum:** Adminlerin yaptığı işlemler (örn: onaylama, askıya alma, kategori ekleme) veritabanında loglanmamaktadır.
* **Gerekli Altyapı:**
  * `audit_logs` tablosu:
    ```sql
    CREATE TABLE audit_logs (
      id          SERIAL PRIMARY KEY,
      admin_id    UUID REFERENCES profiles(id),
      action      TEXT NOT NULL, -- 'APPROVE_PROFESSIONAL', 'REJECT_PROFESSIONAL', 'BAN_USER'
      target_id   UUID,          -- Etkilenen kayıt ID'si (Usta ID veya Müşteri ID)
      details     JSONB,         -- Yapılan değişikliğin eski ve yeni halleri
      created_at  TIMESTAMPTZ DEFAULT NOW()
    );
    ```
  * Sistem şeffaflığı ve güvenlik denetimleri için kritik önem taşır.

### B. Kategori ve Hizmet Paketi Dinamik Yönetimi
* **Mevcut Durum:** Kategoriler statik migration dosyaları (`004_seed_categories.sql`) vasıtasıyla eklenmiş.
* **Gerekli Altyapı:**
  * Admin panelinden yeni kategori ekleme, var olan kategorinin ikonunu güncelleme ve `token_cost` (teklif maliyeti) ayarını dinamik olarak yapabilmek için admin filtreli server eylemleri.
  * Kategori silinirken veya pasife alınırken, o kategorideki aktif iş ve usta ilişkilerini bozmayacak `ON DELETE RESTRICT` ya da `soft delete` (`is_active: false`) alt yapısı.

### C. Anlaşmazlık (Dispute) Çözüm ve Ticket Altyapısı
* **Mevcut Durum:** Müşteri ile usta arasında bir sorun çıktığında adminlerin sürece dahil olabileceği bir mekanizma yok.
* **Gerekli Altyapı:**
  * `job_disputes` tablosu:
    ```sql
    CREATE TABLE job_disputes (
      id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      job_request_id  UUID REFERENCES job_requests(id) ON DELETE CASCADE,
      reporter_id     UUID REFERENCES profiles(id), -- Şikayetçi taraf
      reason          TEXT NOT NULL,
      description     TEXT,
      evidence_urls   TEXT[],                       -- Kanıt fotoğrafları (örneğin eksik yapılan iş)
      status          TEXT DEFAULT 'OPEN',          -- 'OPEN', 'UNDER_INVESTIGATION', 'RESOLVED'
      admin_notes     TEXT,                         -- İlgilenen adminin notları
      resolved_at     TIMESTAMPTZ,
      created_at      TIMESTAMPTZ DEFAULT NOW(),
      updated_at      TIMESTAMPTZ DEFAULT NOW()
    );
    ```
  * Adminlerin bu anlaşmazlıkları listeyebileceği, tarafların chat geçmişini okuyabileceği ve karar verebileceği arka plan servisleri.

---

## 4. Genel ve Ortak Altyapı İhtiyaçları

### A. Uygulama İçi Global Bildirim Merkezi (Push-Notification Engine)
* **Gereksinim:** Yeni teklif geldiğinde (müşteri için), yeni iş ilanı açıldığında (usta için), sohbet mesajı geldiğinde veya admin onay verdiğinde anlık bildirim gitmesi.
* **Gerekli Veritabanı Tablosu (`notifications`):**
  ```sql
  CREATE TABLE notifications (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID REFERENCES profiles(id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    body        TEXT NOT NULL,
    link        TEXT,  -- Tıklandığında gideceği yönlendirme adresi (/feed/jobId vb.)
    is_read     BOOLEAN DEFAULT FALSE,
    created_at  TIMESTAMPTZ DEFAULT NOW()
  );
  ```
* **Gerçek Zamanlı Tetikleyici:** Supabase Realtime aracılığıyla kullanıcı ara yüzündeki zil 🔔 ikonunun otomatik güncelleşmesi.

### B. Yumuşak Hata Yönetimi ve Log Toplama (Error Tracking & Sentry)
* Tüm API/Server action hatalarını veritabanında toplamak veya dışarıya (Sentry, Logsnag vb.) akıtmak için global bir hata yönetim middleware'i (`lib/error-logger.ts`).

---

## 5. Öncelikli Yol Haritası ve Fazlandırma

* **1. Öncelik (Kritik Altyapı):** 
  * Private Storage Buckets ve `professional_documents` tablosunun entegre edilmesi (Admin onay mekanizmasının belgeli çalışması için zorunlu).
  * Uygulama içi `notifications` tablosu ve Realtime zil sistemi.
* **2. Öncelik (Süreç Yönetimi):**
  * `chat_rooms` ve `chat_messages` ile entegre platform içi mesajlaşma.
* **3. Öncelik (Kalite ve Ölçekleme):**
  * PostGIS ile konum bazlı usta/iş eşleştirme akışı.
  * Admin denetim günlüğü (`audit_logs`) ve `job_disputes` şeması.
