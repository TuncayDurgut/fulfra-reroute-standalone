# ReRoute — İş Modeli Dökümanı

> **ReRoute**, online satıcılara çok kanallı iade yönetimi sunan bir **B2B SaaS platformudur.**
> Fulfra tarafından geliştirilmektedir.

---

## 1. İŞ MODELİ — Kime, Ne Satıyoruz?

### Hedef Müşteri
Online satış yapan **e-ticaret satıcıları** — yani pazaryerlerinde ve/veya kendi mağazalarında ürün satan işletmeler.

### Ne Satıyoruz?
Satıcıların **tüm kanallardan gelen iadelerini tek bir panelden yönetmesini** sağlayan bir SaaS platformu.

### Problem
- Satıcılar birden fazla kanalda satış yapıyor (Amazon + Shopify + Zalando vb.)
- Her platformun iade süreci farklı
- İadeler manuel takip ediliyor, hatalar oluyor, zaman kaybediliyor
- Kargo etiketi oluşturmak, iade durumunu takip etmek, müşteriye bilgi vermek ayrı ayrı yapılıyor

### Çözüm
ReRoute tüm bu kanalları **tek bir panelde** birleştiriyor:
- Tek yerden iade talebi alma
- Otomatik kargo etiketi oluşturma
- İade durumu takibi
- Müşteriye otomatik bildirim
- Raporlama ve analiz

### Değer Önerisi
| Öncesi (ReRoute'suz) | Sonrası (ReRoute ile) |
|---|---|
| Her platform ayrı ayrı kontrol ediliyor | Tek panel, tüm kanallar |
| Kargo etiketi manuel oluşturuluyor | Tek tıkla etiket |
| Müşteriye elle mail atılıyor | Otomatik bildirimler |
| İade durumu takip edilemiyor | Gerçek zamanlı takip |
| Raporlama yok | Detaylı iade analitiği |

---

## 2. PLATFORM ENTEGRASYONLARI — Hangi Pazaryerleri/Mağazalar Bağlanıyor?

ReRoute çoklu kanal desteği sunar. Satıcılar aşağıdaki platformlardaki mağazalarını bağlayabilir:

### Pazaryerleri (Marketplace)
| Platform | Bölge | Açıklama |
|---|---|---|
| **Amazon** (FBA & FBM) | Global | Seller Central API entegrasyonu |
| **eBay** | Global | eBay Returns API |
| **Zalando** | Avrupa | ZDirect / Partner API |
| **About You** | Avrupa | Partner API entegrasyonu |
| **Otto Market** | Almanya | Otto Partner API |
| **Etsy** | Global | Etsy Open API |

### Kendi Mağaza Platformları
| Platform | Tip | Açıklama |
|---|---|---|
| **Shopify** | SaaS Mağaza | Shopify Admin API |
| **WooCommerce** | Açık Kaynak | WordPress REST API |

### Entegrasyon Nasıl Çalışır?
1. Satıcı ReRoute paneline giriş yapar
2. "Mağaza Ekle" butonuna tıklar
3. Platform seçer (örn. Amazon)
4. API anahtarlarını girer veya OAuth ile yetkilendirir
5. ReRoute o mağazanın siparişlerini ve iade taleplerini çekmeye başlar

### Gelecek Entegrasyonlar (Roadmap)
- Trendyol, Hepsiburada (Türkiye pazarı)
- Kaufland, ASOS Marketplace (Avrupa genişleme)
- Allegro (Polonya pazarı)

---

## 3. İADE AKIŞI — Sistem Nasıl Çalışıyor?

### Adım Adım İade Süreci

```
┌─────────────────────────────────────────────────────────────────┐
│                        İADE AKIŞI                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. MÜŞTERİ                                                    │
│     └─> İade talebi oluşturur (platform üzerinden veya         │
│         ReRoute iade portalından)                               │
│                                                                 │
│  2. REROUTE SİSTEMİ                                            │
│     └─> Talep gelir → Kurallar kontrol edilir                  │
│         ├─ Otomatik onay? → Etiket oluştur                     │
│         └─ Manuel onay? → Satıcıya bildirim gönder             │
│                                                                 │
│  3. SATICI (Manuel modda)                                       │
│     └─> Panelden talebi inceler                                │
│         ├─ Onayla → Etiket oluşturulur                         │
│         └─ Reddet → Müşteriye bilgi gider                      │
│                                                                 │
│  4. KARGO ETİKETİ                                              │
│     └─> Müşteriye otomatik gönderilir                          │
│         (E-posta / SMS / Platform mesajı)                      │
│                                                                 │
│  5. KARGO TAKİP                                                │
│     └─> Paket takip edilir                                     │
│         └─> Depoya ulaştığında "Teslim Alındı" olur            │
│                                                                 │
│  6. İNCELEME & İADE                                            │
│     └─> Ürün incelenir                                         │
│         ├─ Uygun → Para iadesi tetiklenir                      │
│         └─ Uygun değil → Müşteriye bilgi verilir               │
│                                                                 │
│  7. TAMAMLANDI                                                  │
│     └─> İade kapatılır, raporlara yansır                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### İade Durumları (Status Flow)
```
Yeni Talep → Onay Bekliyor → Onaylandı → Etiket Oluşturuldu → Kargoya Verildi → Teslim Alındı → İnceleniyor → Tamamlandı
                                                                                                              └→ Reddedildi
```

---

## 4. PARA KAZANMA — Gelir Modeli

ReRoute birden fazla gelir kanalına sahiptir:

### 4.1 Kargo Etiketi Satışı (Ana Gelir)
Satıcılar ReRoute üzerinden indirimli kargo etiketi satın alır.

| Mekanizma | Açıklama |
|---|---|
| **Toplu Anlaşma** | ReRoute, kargo firmalarıyla (DHL, UPS, DPD, GLS vb.) toplu anlaşma yapar |
| **İndirimli Fiyat** | Satıcıya bireysel fiyatından daha ucuza etiket sunar |
| **Kâr Marjı** | Aradaki fark ReRoute'un geliri olur |

**Örnek:**
- DHL ile anlaşma fiyatı: **4,50 €**
- Satıcıya satış fiyatı: **5,90 €**
- **ReRoute kârı: 1,40 € / etiket**

### 4.2 İade Başına Komisyon (İşlem Ücreti)
Her işlenen iade talebi için küçük bir komisyon alınır.

| Plan | Ücret / İade |
|---|---|
| Starter | 0,50 € |
| Growth | 0,35 € |
| Enterprise | Özel anlaşma |

### 4.3 Aylık Abonelik (SaaS Subscription)
Platform erişimi için aylık sabit ücret.

| Plan | Aylık Ücret | Dahil İade | Ek Özellikler |
|---|---|---|---|
| **Starter** | 49 € | 100 iade | 2 mağaza, temel raporlama |
| **Growth** | 149 € | 500 iade | 10 mağaza, otomasyon kuralları, API erişimi |
| **Enterprise** | Özel | Sınırsız | Sınırsız mağaza, özel entegrasyon, öncelikli destek |

### 4.4 Ek Gelir Kanalları
- **Depo hizmeti komisyonu** — Fulfra deposu kullananlara iade işleme hizmeti
- **Premium özellikler** — Gelişmiş analitik, özel raporlar, çoklu kullanıcı
- **API erişimi** — Geliştiriciler için API kullanım paketi

### Gelir Formülü
```
Aylık Gelir = (Abonelik Ücreti × Müşteri Sayısı)
            + (Etiket Kâr Marjı × Etiket Sayısı)
            + (İade Komisyonu × İade Sayısı)
            + Ek Hizmet Gelirleri
```

---

## 5. MÜŞTERİ TİPLERİ

### Tip 1: Amazon FBA Satıcıları
| Özellik | Detay |
|---|---|
| **Depo** | Amazon deposu (Fulfillment by Amazon) |
| **İade Süreci** | Amazon çoğu iadeyi kendisi yönetir |
| **ReRoute Değeri** | FBA dışı kanalların (Shopify, eBay) iadelerini yönetme, multi-channel iade birleştirme |
| **Kargo Etiketi** | Kendi kanalları için ReRoute etiketi kullanır |

### Tip 2: Amazon FBM Satıcıları
| Özellik | Detay |
|---|---|
| **Depo** | Kendi deposu veya 3PL |
| **İade Süreci** | Satıcı kendisi yönetir |
| **ReRoute Değeri** | Tam iade yönetimi — etiket, takip, otomasyon |
| **Kargo Etiketi** | ReRoute üzerinden indirimli etiket satın alır |

### Tip 3: Multi-Channel Satıcılar
| Özellik | Detay |
|---|---|
| **Kanallar** | Amazon + Shopify + Zalando + eBay vb. |
| **Depo** | Kendi deposu veya 3PL |
| **İade Süreci** | Her kanaldan farklı iade geliyor |
| **ReRoute Değeri** | **En yüksek değer** — tüm kanalları tek panelde birleştirme |
| **Kargo Etiketi** | Tüm kanallar için tek yerden etiket |

### Tip 4: Shopify/WooCommerce Mağaza Sahipleri
| Özellik | Detay |
|---|---|
| **Depo** | Kendi deposu veya 3PL |
| **İade Süreci** | Genellikle manuel |
| **ReRoute Değeri** | Profesyonel iade portalı, otomatik etiket, müşteri deneyimi iyileştirme |
| **Kargo Etiketi** | ReRoute etiketi — müşteriye otomatik gönderim |

### Tip 5: Fulfra Deposu Kullanan Satıcılar
| Özellik | Detay |
|---|---|
| **Depo** | Fulfra deposu |
| **İade Süreci** | Tam entegre — iade doğrudan Fulfra deposuna gelir |
| **ReRoute Değeri** | Uçtan uca çözüm — iade + depolama + yeniden sevk |
| **Kargo Etiketi** | Fulfra depoya yönlendirilmiş etiket |

---

## 6. OTOMASYON SEÇENEKLERİ — Manuel vs. Kurallı Otomatik Onay

### Manuel Mod
Satıcı her iade talebini tek tek inceler ve karar verir.

```
İade Talebi Geldi → Satıcıya Bildirim → Satıcı İnceler → Onayla/Reddet
```

**Uygun olduğu durumlar:**
- Yeni başlayan satıcılar
- Yüksek değerli ürünler
- Düşük iade hacmi (< 50/ay)

### Otomatik Mod (Kural Bazlı)
Satıcı kurallar tanımlar, sistem otomatik karar verir.

```
İade Talebi Geldi → Kurallar Kontrol Edilir → Otomatik Onay/Red → Etiket Oluşturulur
```

**Örnek Kurallar:**

| Kural | Koşul | Aksiyon |
|---|---|---|
| Düşük değerli iade | Ürün fiyatı < 30 € | Otomatik onayla |
| Yasal süre içinde | İade talebi < 14 gün | Otomatik onayla |
| Süre aşımı | İade talebi > 30 gün | Otomatik reddet |
| Belirli kategori | Kategori = "Giyim" | Otomatik onayla |
| Yüksek değerli | Ürün fiyatı > 200 € | Manuel onay iste |
| Sık iade eden müşteri | Müşterinin iade oranı > %50 | Manuel onay iste |

### Hibrit Mod
Çoğu satıcının tercih edeceği mod:
- Basit iadeler → Otomatik
- Karmaşık/yüksek değerli → Manuel

### Otomasyon Avantajları
| Metrik | Manuel | Otomatik |
|---|---|---|
| Ortalama işlem süresi | 4-24 saat | < 1 dakika |
| Satıcı müdahalesi | Her iade için | Sadece istisnalar |
| Müşteri memnuniyeti | Orta | Yüksek |
| Ölçeklenebilirlik | Düşük | Yüksek |

---

## 7. DEPO SEÇENEKLERİ — Fulfra Deposu vs. Müşteri Deposu

### Seçenek A: Fulfra Deposu
İade ürünleri **Fulfra'nın deposuna** gönderilir.

```
Müşteri → Kargo → Fulfra Deposu → İnceleme → Yeniden Sevk / Stok
```

**Avantajlar:**
- Uçtan uca hizmet (iade + depolama + fulfillment)
- Profesyonel iade inceleme
- Yeniden satışa hazırlama
- Satıcının depo yükü azalır

**Dezavantajlar:**
- Ek depo maliyeti
- Fulfra lokasyonuna bağımlılık

**Kimler için uygun?**
- Kendi deposu olmayan satıcılar
- Zaten Fulfra fulfillment hizmeti kullananlar
- Almanya/Avrupa merkezli satıcılar

### Seçenek B: Müşteri (Satıcı) Deposu
İade ürünleri **satıcının kendi deposuna** gönderilir.

```
Müşteri → Kargo → Satıcı Deposu → Satıcı İnceler → Satıcı Yönetir
```

**Avantajlar:**
- Tam kontrol satıcıda
- Mevcut depo altyapısı kullanılır
- Lokasyon esnekliği

**Dezavantajlar:**
- İade inceleme satıcının sorumluluğu
- Kendi personel/süreç gereksinimi

**Kimler için uygun?**
- Kendi deposu olan satıcılar
- Özel inceleme süreci gerektiren ürünler (elektronik, lüks)
- Farklı ülkelerde depoları olan büyük satıcılar

### Seçenek C: 3PL (Üçüncü Parti Lojistik) Deposu
İade ürünleri satıcının kullandığı **3PL deposuna** gönderilir.

```
Müşteri → Kargo → 3PL Deposu → 3PL İnceler → Satıcıya Rapor
```

### Karşılaştırma Tablosu

| Özellik | Fulfra Deposu | Müşteri Deposu | 3PL Deposu |
|---|---|---|---|
| Depo maliyeti | Fulfra fiyatı | Kendi maliyeti | 3PL fiyatı |
| İade inceleme | Fulfra yapar | Satıcı yapar | 3PL yapar |
| Entegrasyon | Tam entegre | API ile | Değişken |
| Kontrol seviyesi | Orta | Yüksek | Düşük-Orta |
| Kurulum kolaylığı | Kolay | Orta | Değişken |
| Ölçeklenebilirlik | Yüksek | Satıcıya bağlı | Yüksek |

---

## ÖZET

```
┌──────────────────────────────────────────────────────┐
│                    ReRoute                            │
│            B2B SaaS İade Yönetim Platformu           │
├──────────────────────────────────────────────────────┤
│                                                      │
│  MÜŞTERİ: Online satıcılar                          │
│  ÜRÜN: Çok kanallı iade yönetim paneli               │
│  GELİR: Abonelik + Etiket kârı + İade komisyonu     │
│                                                      │
│  KANALLAR:                                           │
│  Amazon | eBay | Shopify | WooCommerce               │
│  Zalando | About You | Otto | Etsy                   │
│                                                      │
│  ÖZELLİKLER:                                        │
│  ✓ Tek panel, tüm kanallar                          │
│  ✓ Otomatik kargo etiketi                           │
│  ✓ Kural bazlı otomasyon                            │
│  ✓ Gerçek zamanlı takip                             │
│  ✓ Depo entegrasyonu                                │
│  ✓ Müşteri bildirim sistemi                         │
│  ✓ İade analitiği                                   │
│                                                      │
└──────────────────────────────────────────────────────┘
```

---

*Bu döküman ReRoute projesinin iş modelini tanımlar. Fulfra tarafından geliştirilmektedir.*
*Son güncelleme: Haziran 2026*
