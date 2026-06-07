# FulFra ReRoute — Detaylı Proje Analiz Raporu

> Hazırlayan: Abacus AI Agent · Tarih: 7 Haziran 2026
> Repo: https://github.com/TuncayDurgut/Fulfra (`main` dalı, commit `1b6fe0b`)

---

## 1. Özet (TL;DR)

**ReRoute**, ayrı bir repository değildir — **FulFra** e-ticaret fulfillment/lojistik platformunun içindeki **İade Yönetimi (Retouren / Returns) modülüdür.** "FulFra ReRoute Panel" dediğiniz şey de bu repodaki **`frontend/` klasöründe yer alan React tabanlı yönetim paneli (SPA)**'dir. package.json'daki proje adı zaten bunu doğruluyor: `"name": "fulfra-reroute-dashboard"`.

Platform iki ana parçadan oluşur:
- **`backend/`** → Python **FastAPI** REST API
- **`frontend/`** → **React 18 + Vite** tek sayfa uygulaması (dashboard / panel)

Kimlik doğrulama **Supabase Auth** ile yapılır ve **GitHub ile giriş** (OAuth) desteklenir — bahsettiğiniz "GitHub ile giriş yapılan sistem" budur.

> ⚠️ Önemli not: Son commit'ler markadan "ReRoute" referanslarını temizlemiş (`remove ReRoute references`), ama kod içindeki iade modülü hâlâ "ReRoute" mimarisiyle çalışıyor. Yani "ReRoute" artık platformun iade modülünün dahili/teknik adı.

---

## 2. ReRoute Modülü Tam Olarak Ne Yapıyor?

ReRoute, e-ticaret satıcılarının **müşteri iadelerini (returns/Retouren) uçtan uca yönetmesini** sağlayan bir modüldür:

1. **İade talebi oluşturma** — 4 adımlı sihirbaz (wizard) ile: sipariş seç → ürün seç → iade nedeni & ürün durumu → onay/gönder.
2. **İade takibi** — her iadenin bir durum makinesi (state machine) üzerinden ilerlemesi.
3. **Ürün durumu derecelendirme (Grading)** — gelen ürünler A/B/C/D/F notuyla sınıflandırılır (yeni → defolu).
4. **Yapay zekâ destekli sınıflandırma** — ürün notu + durumuna göre "otomatik onayla / manuel incele / kısmi iade / reddet" önerisi.
5. **İade çözümü** — para iadesi, değişim, mağaza kredisi vb.
6. **ReRoute (yeniden yönlendirme)** — iade edilen ürünün başka bir adrese yönlendirilmesi, bağışlanması, imhası veya geri dönüşümü (`return_handling_type` enum'u: `return_to_sender`, `reroute`, `dispose`, `donate`, `recycle`).
7. **Abonelik/faturalandırma** — aylık iade kotalı abonelik planları (Starter/Growth/Scale/Enterprise).
8. **Pazaryeri entegrasyonu** — Amazon, vb. pazaryeri bağlantıları (planlı/altyapı hazır).

İade durumu (state machine — `backend/services/return_service.py`):
```
pending → approved → label_generated → in_transit → received → inspecting → completed
   ├─→ rejected (terminal)
   └─→ cancelled (terminal)
```
İade numarası formatı: `RR-YYYY-XXXXXX` (örn. `RR-2026-A1B2C3`).

---

## 3. Teknoloji Yığını (Tech Stack)

### Backend (`backend/`)
| Katman | Teknoloji |
|--------|-----------|
| Web framework | **FastAPI 0.110** (async Python) |
| Veritabanı (modül verisi) | **Supabase PostgreSQL** (REST API üzerinden, `httpx` ile) |
| Veritabanı (eski iş verisi) | **MongoDB** (Motor async driver) — kademeli olarak Supabase'e taşınıyor |
| Kimlik doğrulama | **Supabase Auth + JWT** (offline doğrulama) |
| Şifreleme | **Fernet (AES-256)** — hassas alanlar (telefon, adres, IBAN) |
| Doğrulama | **Pydantic v2** |
| Güvenlik | Bleach (XSS), IP-bazlı rate limiting, güvenlik header'ları |
| HTTP istemci | `httpx` (Supabase REST çağrıları) |
| Deployment | Railway / Emergent.sh, Docker |

### Frontend (`frontend/`) — "ReRoute Panel"
| Katman | Teknoloji |
|--------|-----------|
| Framework | **React 18.3** |
| Build aracı | **Vite 5** |
| Routing | **react-router-dom 6** |
| State / data fetching | **@tanstack/react-query 5** |
| Stil | **Tailwind CSS 3** |
| İkonlar | **lucide-react** |
| Grafikler | **recharts** (KPI dashboard) |
| HTTP | **axios** |
| Bildirimler | **react-hot-toast** |
| Auth SDK | **@supabase/supabase-js 2** |
| Dağıtım | Docker + Nginx (`nginx.conf`, `docker-entrypoint.sh`) |

### Altyapı
- **Supabase**: Auth + PostgreSQL + Storage (iade fotoğrafları/ekleri için bucket).
- **Docker Compose** (`docker-compose.yml`) ile backend + frontend birlikte ayağa kalkar.
- Dil: **Almanca (varsayılan)**, İngilizce, Türkçe çoklu dil desteği. Panel UI metinleri Almanca.

---

## 4. Mimari Yapı

```
┌──────────────────────────────────────────────────────────────┐
│                      FulFra Platformu                          │
├───────────────────┬────────────────────┬─────────────────────┤
│  ReRoute Panel     │   FastAPI Backend  │   Supabase           │
│  (React SPA)       │   (REST API)       │   (Auth+DB+Storage)  │
│                    │                    │                      │
│ • Login (GitHub/   │ • /api/returns/*   │ • Supabase Auth      │
│   Google/email)    │ • /api/admin/      │   (GitHub OAuth)     │
│ • Retouren sihirbaz│   returns/*        │ • PostgreSQL (RLS)   │
│ • Admin paneli     │ • /api/ai/classify │ • return_* tabloları │
│ • KPI dashboard    │ • state machine    │ • Storage bucket     │
│ • Grading UI       │ • rule-based AI    │                      │
├───────────────────┴────────────────────┼─────────────────────┤
│                                          │   MongoDB (legacy)  │
│                                          │ • eski iş verisi    │
└──────────────────────────────────────────┴─────────────────────┘
```

### Kimlik doğrulama akışı (GitHub ile giriş)
1. Kullanıcı panelde "GitHub ile giriş"e tıklar → `authService.signInWithGitHub()`
2. `supabase.auth.signInWithOAuth({ provider: 'github', redirectTo: .../auth/callback })`
3. GitHub OAuth onayı → `/auth/callback` sayfasına dönüş → Supabase session oluşur
4. Frontend `AuthContext` session'ı yakalar, `profiles` tablosundan profil (rol: `user`/`admin`) çeker
5. Korunan route'lar `PrivateRoute` / `AdminRoute` guard'ları ile kontrol edilir
6. Backend her istekte `Authorization: Bearer <jwt>` header'ını **offline** doğrular (`SUPABASE_JWT_SECRET`)

> Not: GitHub/Google OAuth'un çalışması için bu sağlayıcıların **Supabase projesinde etkinleştirilmiş** olması ve `.env`'de `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` değerlerinin doğru ayarlanmış olması gerekir.

---

## 5. Dosya Yapısı (ReRoute ile ilgili)

### Backend
```
backend/
├── server.py                     # FastAPI ana giriş; tüm router'ları mount eder
├── auth.py                       # JWT doğrulama: verify_user / verify_admin
├── config.py                     # env değişkenleri, DB bağlantıları
├── models/
│   └── returns.py                # Pydantic modelleri: ReturnStatus, ReturnReason,
│                                 #   RefundMethod, ReturnRequestCreate/Update/Response
├── routes/
│   ├── returns.py                # İade CRUD: kullanıcı + admin endpoint'leri
│   └── ai_classify.py            # /api/ai/classify — AI sınıflandırma endpoint'i
└── services/
    ├── return_service.py         # State machine, RR-numarası üretimi, timeline
    └── ai_service.py             # Kural tabanlı sınıflandırma (Claude entegrasyonu hazır ama kapalı)
```

### Frontend (Panel)
```
frontend/src/
├── App.jsx                       # Route tanımları (login + dashboard + admin)
├── contexts/AuthContext.jsx      # Supabase session + rol yönetimi (GitHub/Google/email)
├── services/
│   ├── authService.js            # signInWithGitHub / Google / email
│   ├── returnService.js          # İade API çağrıları + foto yükleme
│   ├── aiService.js              # Frontend kural tabanlı sınıflandırma
│   └── supabase.js               # Supabase client
├── components/returns/
│   ├── ReturnWizard.jsx          # 4 adımlı iade oluşturma sihirbazı
│   ├── AISuggestionBox.jsx       # AI öneri kutusu
│   └── steps/                    # Step1-4: Order/Items/Details/Confirmation
├── components/admin/
│   ├── AdminReturnDetailModal.jsx
│   └── KPIDashboard.jsx
├── pages/dashboard/
│   ├── ReturnsPage.jsx           # Kullanıcı iade listesi + sihirbaz tetikleyici
│   └── AdminReturnsPage.jsx      # Admin iade yönetimi
└── data/
    ├── returnReasons.js          # İade nedenleri, grade'ler, durum konfigürasyonu
    ├── dummyOrders.js            # Demo siparişler (panel şu an dummy data ile çalışıyor)
    └── subscriptionPlans.js
```

### Veritabanı
```
supabase/migrations/20260214_returns_module.sql   # ReRoute şeması (PIECE 1: FOUNDATION)
```
Oluşturulan tablolar: `returns`, `return_items`, `return_events`, `return_rules`,
`return_attachments`, `subscription_plans`, `customer_subscriptions`, `marketplace_connections`
+ ENUM tipleri (`return_status`, `return_handling_type`, `return_resolution`, `return_item_grade`)
+ Row Level Security (RLS) politikaları + `updated_at` trigger'ları + Storage bucket.

---

## 6. API Endpoint'leri (ReRoute)

| Yöntem | Endpoint | Yetki | Açıklama |
|--------|----------|-------|----------|
| POST | `/api/returns` | User | Yeni iade talebi oluştur |
| GET | `/api/returns` | User | Kendi iadelerini listele (sayfalı) |
| GET | `/api/returns/{id}` | User | İade detayı (items + timeline) |
| POST | `/api/returns/{id}/cancel` | User | İadeyi iptal et |
| GET | `/api/admin/returns` | Admin | Tüm iadeleri listele (filtreli) |
| GET | `/api/admin/returns/{id}` | Admin | Detay (items + timeline + attachments) |
| PATCH | `/api/admin/returns/{id}` | Admin | Durum/detay güncelle (geçiş doğrulamalı) |
| GET | `/api/admin/returns/stats` | Admin | Duruma göre istatistik özeti |
| POST | `/api/ai/classify` | — | Tek iade sınıflandırma |
| POST | `/api/ai/classify/batch` | — | Toplu sınıflandırma |

---

## 7. Yapay Zekâ Sınıflandırma

- Şu an **kural tabanlı (rule-based)** çalışıyor (`ai_service.py` + frontend `aiService.js`).
- Ürün notu (Grade) + durum + iade nedenine göre öneri üretir:
  - Grade A/B + "Neu/Originalverpackt" → **otomatik onayla** (%95 güven)
  - Grade C/D + "Defekt/Beschädigt" → **kısmi iade** (%75)
  - Grade E/F + "Defekt" → **reddet** (%90)
- **Claude API entegrasyonu** kod içinde yorum satırı olarak hazır bekliyor (foto analizi için Claude Vision dahil). Aktif etmek için `ANTHROPIC_API_KEY` ayarlanıp ilgili fonksiyonların yorumu kaldırılmalı.

---

## 8. Tespit Edilen Önemli Sorunlar / Tutarsızlıklar

Bunlar panelle çalışırken karşınıza çıkabilecek kritik noktalar:

1. **🔴 Şema uyuşmazlığı (en kritik):** SQL migration (`20260214_returns_module.sql`) `returns`, `return_items(return_id)`, `return_events` tablolarını oluşturuyor. Ama `backend/routes/returns.py` kodu **`return_requests`, `return_items(return_request_id)`, `return_timeline`, `return_attachments`** tablolarına yazıyor. Bu tablolar migration'da **yok** → backend iade endpoint'leri canlı DB'de çalışmaz (404/DB hatası verir). Migration ile route kodu **aynı şemaya hizalanmalı.**

2. **🔴 Durum enum uyuşmazlığı:** Migration enum'u `requested/approved/rejected/in_transit/received/inspected/resolved/cancelled` iken, backend kodu `pending/approved/label_generated/in_transit/received/inspecting/completed/rejected/cancelled` kullanıyor. İki taraf farklı durum isimleri kullanıyor.

3. **🟠 Frontend dummy data ile çalışıyor:** `ReturnsPage.jsx` gerçek API yerine `DUMMY_RETURNS` kullanıyor (`// In production: await returnService.createReturn(payload)`). Panel henüz backend'e tam bağlı değil.

4. **🟠 Storage bucket adı uyuşmazlığı:** Migration `return-attachments` bucket'ı oluşturuyor; `returnService.js` ise `return-photos` bucket'ına yüklüyor. İsim tutarlı hale getirilmeli.

5. **🟡 Marka temizliği yarım:** Son commit "ReRoute referanslarını kaldır" diyor ama kod tabanında hâlâ ReRoute isimlendirmesi mevcut (model docstring'leri, migration başlığı, `fulfra-reroute-dashboard` paket adı, servis kategorisi "ReRoute (Retouren)").

---

## 9. Çalıştırma / Geliştirme

### Backend
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # MONGO_URL, SUPABASE_URL, SUPABASE_SERVICE_KEY, SUPABASE_JWT_SECRET doldur
uvicorn server:app --host 0.0.0.0 --port 8000 --reload
# Swagger: http://localhost:8000/docs
```

### Frontend (Panel)
```bash
cd frontend
npm install
cp .env.example .env   # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_API_URL doldur
npm run dev            # Vite dev server
```

### Docker (ikisi birden)
```bash
docker-compose up --build
```

> Gerekli env değişkenleri: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `SUPABASE_JWT_SECRET`, `MONGO_URL`, `DB_NAME`, `ENCRYPTION_KEY`, `CORS_ORIGINS` (backend); `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL` (frontend).

---

## 10. Sonuç

- **ReRoute = FulFra'nın iade (Retouren) yönetim modülü.** Ayrı repo değil; bu repodaki backend route'ları + frontend paneli + Supabase şemasından oluşuyor.
- **"FulFra ReRoute Panel" = `frontend/` klasöründeki React+Vite SPA.**
- Teknolojiler: **React/Vite + Tailwind** (panel), **FastAPI** (API), **Supabase** (Auth + Postgres + Storage), GitHub/Google/email girişi.
- Mimari sağlam kurgulanmış (state machine, RLS, AI sınıflandırma altyapısı) ancak **backend route'ları ile veritabanı şeması arasında ciddi bir uyuşmazlık var** ve **frontend henüz büyük ölçüde dummy data ile çalışıyor.** Sistemin uçtan uca çalışması için öncelikle bu iki noktanın çözülmesi gerekiyor.
