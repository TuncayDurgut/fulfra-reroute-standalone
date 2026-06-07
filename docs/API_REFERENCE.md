# 📡 ReRoute API Reference

> Base URL: `http://localhost:8000/api` (development)
> Auth: `Authorization: Bearer <supabase_jwt_token>`
> Content-Type: `application/json`

ReRoute, FulFra platformundan ayrıştırılmış bağımsız **İade Yönetimi (Returns / Retouren)** modülüdür. Tüm veriler Supabase (PostgreSQL) üzerinde tutulur, kimlik doğrulama Supabase Auth + JWT ile yapılır.

---

## İçindekiler

- [Genel / Health](#genel--health)
- [Kullanıcı Endpoint'leri](#kullanıcı-endpointleri)
- [Admin Endpoint'leri](#admin-endpointleri)
- [AI Sınıflandırma](#ai-sınıflandırma)
- [İade Durumları (State Machine)](#iade-durumları-state-machine)
- [Hata Yönetimi](#hata-yönetimi)

---

## Genel / Health

Kimlik doğrulama gerektirmez.

```
GET /api/                → { "message": "ReRoute API", "module": "returns" }
GET /api/health          → { "status": "healthy", "version": "1.0.0" }
GET /api/status          → { "status": "ok", "service": "reroute-backend" }
```

---

## Kullanıcı Endpoint'leri

Tümü `Authorization: Bearer <token>` gerektirir.

### Yeni iade oluştur
```
POST /api/returns
Body: {
  "order_id": "string",
  "items": [{ "sku": "...", "name": "...", "quantity": 1, "reason": "..." }],
  "reason": "string",
  "condition": "string",
  "notes": "string"
}
→ 201: { "id": "...", "return_number": "RR-2026-000123", "status": "pending", ... }
```

### İadeleri listele (kullanıcının kendi iadeleri)
```
GET /api/returns
GET /api/returns?status=pending
→ 200: [ { "id": "...", "return_number": "RR-...", "status": "...", ... } ]
```

### Tek bir iade detayı
```
GET /api/returns/{return_id}
→ 200: { "id": "...", "return_number": "...", "status": "...", "timeline": [...], ... }
```

### İade iptal et
```
POST /api/returns/{return_id}/cancel
→ 200: { "id": "...", "status": "cancelled", ... }
```

---

## Admin Endpoint'leri

`role=admin` gerektirir (JWT içindeki `role` veya `app_metadata.role`).

### Tüm iadeleri listele
```
GET /api/admin/returns
GET /api/admin/returns?status=inspecting
→ 200: [ { ... } ]
```

### İade detayı (admin)
```
GET /api/admin/returns/{return_id}
→ 200: { ... }
```

### İade durumunu güncelle
```
PATCH /api/admin/returns/{return_id}
Body: { "status": "approved", "admin_notes": "..." }
→ 200: { "id": "...", "status": "approved", ... }
```
> Durum geçişleri state machine ile doğrulanır (bkz. aşağı).

### İstatistikler (KPI)
```
GET /api/admin/returns/stats
→ 200: { "total": 0, "by_status": { "pending": 0, ... }, ... }
```

---

## AI Sınıflandırma

Kural tabanlı iade sınıflandırma servisi (gelecekte Claude/LLM entegrasyonuna hazır).

### Tek iade sınıflandır
```
POST /api/ai/classify
Body: {
  "grade": "C",
  "condition": "Gebraucht",
  "reason": "Defekt",
  "notes": "..."
}
→ 200: { "recommendation": "...", "confidence": 0.0, "disposition": "...", ... }
```

### Toplu sınıflandırma
```
POST /api/ai/classify/batch
Body: { "items": [ { "grade": "...", "condition": "...", ... } ] }
→ 200: { "results": [ ... ] }
```

---

## İade Durumları (State Machine)

```
pending ──► approved ──► label_generated ──► in_transit ──► received ──► inspecting ──► completed
   │            │              │
   ├─► rejected │              │
   ├─► cancelled└─► cancelled  └─► cancelled
                                          inspecting ─► rejected

Terminal durumlar: completed, rejected, cancelled
```

İzin verilen geçişler `backend/services/return_service.py` içindeki `STATE_TRANSITIONS` ile tanımlıdır.

---

## Hata Yönetimi

| Kod | Anlamı |
|-----|--------|
| 400 | Geçersiz istek / doğrulama hatası |
| 401 | Token yok / geçersiz / süresi dolmuş |
| 403 | Admin yetkisi gerekli |
| 404 | Kaynak bulunamadı |
| 409 | Geçersiz durum geçişi |
| 500 | Sunucu hatası |

Hata yanıt formatı: `{ "detail": "açıklama" }`
