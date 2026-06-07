# 🔄 ReRoute — E-Ticaret İade Yönetim Sistemi

**ReRoute**, FulFra fulfillment platformundan ayrıştırılmış, **bağımsız çalışabilen** bir İade Yönetimi (Returns / *Retouren*) modülüdür. Müşterilerin sihirbaz (wizard) tabanlı bir akışla iade talebi oluşturmasını, yöneticilerin (admin) iadeleri inceleyip durum geçişlerini yönetmesini ve kural tabanlı bir AI servisi ile iade sınıflandırması yapılmasını sağlar.

> Bu proje, ana `Fulfra` monorepo'sundan **yalnızca kopyalama** yoluyla çıkarılmıştır. Orijinal proje hiçbir şekilde değiştirilmemiştir. Standalone sürüm, MongoDB bağımlılığından arındırılmış olup **yalnızca Supabase (PostgreSQL)** kullanır.

---

## 📋 İçindekiler

- [Özellikler](#-özellikler)
- [Teknoloji Yığını](#-teknoloji-yığını)
- [Proje Yapısı](#-proje-yapısı)
- [Ön Gereksinimler](#-ön-gereksinimler)
- [Kurulum](#-kurulum)
  - [1. Supabase Kurulumu](#1-supabase-kurulumu)
  - [2. Backend Kurulumu](#2-backend-kurulumu)
  - [3. Frontend Kurulumu](#3-frontend-kurulumu)
  - [4. Docker ile Çalıştırma](#4-docker-ile-çalıştırma-alternatif)
- [Çalıştırma Komutları](#-çalıştırma-komutları)
- [API Endpoint'leri](#-api-endpointleri)
- [İade Durum Makinesi](#-iade-durum-makinesi-state-machine)
- [Ortam Değişkenleri](#-ortam-değişkenleri)
- [Bilinen Sınırlamalar](#-bilinen-sınırlamalar)

---

## ✨ Özellikler

- **Sihirbaz tabanlı iade oluşturma** — 4 adımlı akış (sipariş seçimi → ürün seçimi → iade detayları → onay).
- **Müşteri paneli** — kendi iade taleplerini görüntüleme, takip ve iptal.
- **Admin paneli** — tüm iadeleri yönetme, durum güncelleme, KPI gösterge paneli.
- **AI sınıflandırma** — iade durumu/derecesine göre kural tabanlı öneri (Claude/LLM entegrasyonuna hazır).
- **Durum makinesi** — geçerli iade durum geçişlerinin sunucu tarafında doğrulanması.
- **Supabase Auth + JWT** — e-posta, Google ve GitHub OAuth ile kimlik doğrulama; offline JWT doğrulama.
- **Güvenlik** — rate limiting, güvenlik başlıkları (security headers), girdi sanitizasyonu (bleach).
- **`RR-YYYY-XXXXXX`** formatında benzersiz iade numaraları.

> Arayüz metinleri Almanca'dır (orijinal üründen olduğu gibi korunmuştur).

---

## 🛠 Teknoloji Yığını

### Backend
- **FastAPI** 0.110 — REST API
- **Supabase (PostgreSQL)** — veritabanı (httpx üzerinden REST)
- **Supabase Auth + PyJWT** — kimlik doğrulama (offline JWT validation)
- **Pydantic v2** — veri doğrulama
- **Bleach** — girdi sanitizasyonu
- **Uvicorn** — ASGI sunucu

### Frontend
- **React** 18.3 + **Vite** 5
- **react-router-dom** 6 — yönlendirme
- **@tanstack/react-query** 5 — sunucu durumu yönetimi
- **Tailwind CSS** 3 — stil
- **@supabase/supabase-js** 2 — Supabase istemcisi
- **axios**, **lucide-react**, **react-hot-toast**

---

## 📁 Proje Yapısı

```
fulfra_reroute_standalone/
├── backend/                      # FastAPI uygulaması
│   ├── server.py                 # Ana uygulama (yalnızca returns + ai router)
│   ├── config.py                 # Ortam değişkenleri / Supabase config
│   ├── auth.py                   # JWT doğrulama (verify_user / verify_admin)
│   ├── helpers.py                # Girdi sanitizasyonu / UUID doğrulama
│   ├── middleware.py             # Rate limit + güvenlik başlıkları
│   ├── requirements.txt          # Python bağımlılıkları (sadeleştirilmiş)
│   ├── Dockerfile
│   ├── .env.example
│   ├── models/
│   │   └── returns.py            # Pydantic modelleri + ReturnStatus enum
│   ├── routes/
│   │   ├── returns.py            # İade CRUD + admin endpoint'leri
│   │   └── ai_classify.py        # AI sınıflandırma endpoint'leri
│   └── services/
│       ├── return_service.py     # Durum makinesi + iş mantığı
│       └── ai_service.py         # Kural tabanlı sınıflandırma
│
├── frontend/                     # React + Vite SPA
│   ├── src/
│   │   ├── App.jsx               # Route tanımları (returns odaklı)
│   │   ├── main.jsx
│   │   ├── components/
│   │   │   ├── returns/          # ReturnWizard + adımlar + AISuggestionBox
│   │   │   ├── admin/            # AdminReturnDetailModal, KPIDashboard
│   │   │   ├── auth/             # PrivateRoute, AdminRoute
│   │   │   ├── layout/           # DashboardLayout, Header, Sidebar
│   │   │   └── common/           # Logo, LoadingSpinner
│   │   ├── pages/
│   │   │   ├── auth/             # Login, Register, ForgotPassword, AuthCallback
│   │   │   └── dashboard/        # DashboardHome, ReturnsPage, AdminReturnsPage,
│   │   │                         #   ProfilePage, SubscriptionPage, MarketplacePage
│   │   ├── contexts/AuthContext.jsx
│   │   ├── services/             # api, supabase, authService, returnService, aiService
│   │   ├── hooks/useApi.js
│   │   ├── data/                 # returnReasons, dummyOrders, marketplaces, subscriptionPlans
│   │   └── styles/index.css
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── Dockerfile / nginx.conf / docker-entrypoint.sh
│   └── .env.example
│
├── database/
│   └── migrations/
│       └── 20260214_returns_module.sql   # Supabase şeması (tablolar, RLS, storage)
│
├── docs/
│   ├── API_REFERENCE.md          # ReRoute API referansı
│   ├── REROUTE_ANALIZ_RAPORU.md  # Modül analiz raporu
│   └── TEST_REPORT.md
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## 🔑 Ön Gereksinimler

- **Python** 3.11+
- **Node.js** 20+ ve npm
- **Supabase** projesi (ücretsiz katman yeterli)
- (Opsiyonel) **Docker** + **Docker Compose**

---

## 🚀 Kurulum

### 1. Supabase Kurulumu

1. [supabase.com](https://supabase.com) üzerinde yeni bir proje oluşturun.
2. **SQL Editor**'ı açın ve `database/migrations/20260214_returns_module.sql` dosyasının içeriğini çalıştırın. Bu, gerekli tabloları, RLS politikalarını ve storage bucket'ını oluşturur.
3. **Settings → API** bölümünden şu değerleri not edin:
   - `Project URL` → `SUPABASE_URL` / `VITE_SUPABASE_URL`
   - `anon public` key → `VITE_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_KEY`
   - `JWT Secret` → `SUPABASE_JWT_SECRET`

### 2. Backend Kurulumu

```bash
cd backend

# Sanal ortam (önerilir)
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Bağımlılıkları kur
pip install -r requirements.txt

# Ortam değişkenleri
cp .env.example .env
# .env dosyasını Supabase değerlerinizle doldurun

# Sunucuyu başlat
uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

Backend `http://localhost:8000` adresinde çalışır. Sağlık kontrolü: `http://localhost:8000/api/health`

### 3. Frontend Kurulumu

```bash
cd frontend

# Bağımlılıkları kur
npm install

# Ortam değişkenleri
cp .env.example .env
# .env dosyasını Supabase değerlerinizle doldurun

# Geliştirme sunucusunu başlat
npm run dev
```

Frontend `http://localhost:3000` adresinde çalışır. (Vite, `/api` isteklerini `http://localhost:8000`'e proxy'ler.)

### 4. Docker ile Çalıştırma (Alternatif)

```bash
# Kök dizinde
cp .env.example .env
# .env dosyasını doldurun

docker compose up --build
```

- Frontend → `http://localhost:3000`
- Backend → `http://localhost:8000`

---

## ▶️ Çalıştırma Komutları

| Bileşen | Komut | Açıklama |
|---------|-------|----------|
| Backend (dev) | `uvicorn server:app --reload --port 8000` | Hot-reload ile geliştirme |
| Backend (prod) | `uvicorn server:app --host 0.0.0.0 --port 8000 --workers 2` | Üretim |
| Frontend (dev) | `npm run dev` | Vite geliştirme sunucusu |
| Frontend (build) | `npm run build` | Üretim derlemesi (`dist/`) |
| Frontend (preview) | `npm run preview` | Derlemeyi önizle |
| Docker | `docker compose up --build` | Tüm yığın |

---

## 📡 API Endpoint'leri

| Metot | Yol | Yetki | Açıklama |
|-------|-----|-------|----------|
| GET | `/api/health` | Genel | Sağlık kontrolü |
| GET | `/api/status` | Genel | Servis durumu |
| POST | `/api/returns` | Kullanıcı | Yeni iade oluştur |
| GET | `/api/returns` | Kullanıcı | İadeleri listele |
| GET | `/api/returns/{id}` | Kullanıcı | İade detayı |
| POST | `/api/returns/{id}/cancel` | Kullanıcı | İadeyi iptal et |
| GET | `/api/admin/returns` | Admin | Tüm iadeler |
| GET | `/api/admin/returns/{id}` | Admin | İade detayı (admin) |
| PATCH | `/api/admin/returns/{id}` | Admin | İade durumu güncelle |
| GET | `/api/admin/returns/stats` | Admin | KPI istatistikleri |
| POST | `/api/ai/classify` | Kullanıcı | Tek iade sınıflandır |
| POST | `/api/ai/classify/batch` | Kullanıcı | Toplu sınıflandırma |

> Ayrıntılar için `docs/API_REFERENCE.md` dosyasına bakın.

---

## 🔁 İade Durum Makinesi (State Machine)

```
pending → approved → label_generated → in_transit → received → inspecting → completed
   │          │
   ├─ rejected (pending/inspecting'ten)
   └─ cancelled (pending/approved/label_generated/in_transit'ten)

Terminal durumlar: completed, rejected, cancelled
```

Geçerli geçişler `backend/services/return_service.py` → `STATE_TRANSITIONS` içinde tanımlıdır ve PATCH endpoint'inde sunucu tarafında doğrulanır.

---

## 🔐 Ortam Değişkenleri

### Backend (`backend/.env`)
| Değişken | Açıklama |
|----------|----------|
| `SUPABASE_URL` | Supabase proje URL'i |
| `SUPABASE_SERVICE_KEY` | service_role anahtarı (yalnızca sunucu) |
| `SUPABASE_JWT_SECRET` | Offline JWT doğrulaması için JWT secret |
| `CORS_ORIGINS` | İzin verilen origin'ler (virgülle) |
| `ENV` | `development` / `production` |

### Frontend (`frontend/.env`)
| Değişken | Açıklama |
|----------|----------|
| `VITE_SUPABASE_URL` | Supabase proje URL'i |
| `VITE_SUPABASE_ANON_KEY` | anon public anahtarı |
| `VITE_API_BASE_URL` | Backend URL'i (örn. `http://localhost:8000`) |

---

## ⚠️ Bilinen Sınırlamalar

Bu proje orijinal koddan **sadık bir kopya** olarak çıkarılmıştır. Orijinalden taşınan bazı bilinen tutarsızlıklar:

1. **Tablo adı uyumsuzluğu** — Backend `return_requests` / `return_timeline` / `return_attachments` tablolarına yazar; migration ise `returns` / `return_events` tablolarını oluşturur. Üretim öncesi şemayı koda göre hizalamanız önerilir.
2. **Durum enum'u uyumsuzluğu** — Migration `requested/inspected/resolved` kullanırken kod `pending/inspecting/completed` kullanır.
3. **Storage bucket uyumsuzluğu** — Migration `return-attachments` oluşturur; `returnService.js` ise `return-photos` kullanır.
4. **Dummy veri** — `ReturnsPage` ve `AdminReturnsPage` şu anda örnek (dummy) veriyle çalışır; canlı backend'e bağlamak için `returnService.js` ile eşleştirme gerekir.

Bu noktalar `docs/REROUTE_ANALIZ_RAPORU.md` içinde ayrıntılı açıklanmıştır.

---

## 📄 Lisans

Bu, FulFra platformundan çıkarılmış dahili bir modüldür. Kullanım hakları orijinal proje sahibine aittir.
