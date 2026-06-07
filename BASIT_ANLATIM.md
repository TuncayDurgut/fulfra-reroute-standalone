# 🔄 ReRoute Nedir? — Herkesin Anlayabileceği Dilde

> Bu döküman, yazılım bilgisi gerektirmeden ReRoute projesinin ne yaptığını, nasıl çalıştığını ve neden faydalı olduğunu anlatmak için hazırlanmıştır.

---

## 📦 Kısaca ReRoute

**ReRoute**, internetten ürün satan işletmeler için bir **iade yönetim sistemidir.**

Bunu şöyle düşünebilirsiniz:

> Bir mağazadan aldığınız pantolonu beğenmeyip iade etmek istediğinizde, mağazaya gidersiniz, iade formunu doldurursunuz, ürünü teslim edersiniz, mağaza ürünü kontrol eder ve paranızı geri verir. **ReRoute, bu sürecin tamamını internet üzerinden, otomatik ve düzenli bir şekilde yürüten dijital bir asistan gibidir.**

---

## 🤔 Neden Böyle Bir Sisteme İhtiyaç Var?

Günlük hayattan bir örnek verelim:

Düşünün ki bir arkadaşınız internetten günde 50-100 sipariş alan bir online mağaza işletiyor. Her gün bunların 10-15 tanesi iade olarak geri dönüyor. Her iade için:

- Müşteriye tek tek e-posta yazması gerekiyor
- Hangi ürünün neden iade edildiğini not etmesi gerekiyor
- Kargo takip numarasını takip etmesi gerekiyor
- Ürün geldiğinde durumunu kontrol etmesi gerekiyor
- Para iadesini yapması gerekiyor

**Bu, kağıt kalemle bir restoranda sipariş almaya benzer** — 5 masalık bir restoranda idare edersiniz ama 200 masalık bir restoranda mutlaka bir sipariş sistemi kullanırsınız. İşte ReRoute, iade işlemleri için o "sipariş sistemi"dir.

---

## 🎯 ReRoute Ne Yapıyor?

ReRoute'un yaptığı işleri günlük hayattan örneklerle anlatalım:

### 1. 🧙 Müşterinin İade Başlatması (Sihirbaz Akışı)

Müşteri iade yapmak istediğinde, ReRoute onu **4 kolay adımla** yönlendirir. Tıpkı bir ATM'den para çekerken adım adım ilerlemek gibi:

| Adım | Ne yapılır? | Günlük hayat benzeri |
|------|-------------|----------------------|
| **1. Sipariş Seç** | Hangi siparişi iade edeceğini seçer | Markette fiş göstermek gibi |
| **2. Ürün Seç** | Siparişten hangi ürünleri iade edeceğini işaretler | "Bu pantolonu ve bu gömleği iade ediyorum" demek gibi |
| **3. Neden & Detay** | İade nedenini seçer, ürünün durumunu belirtir, isterse fotoğraf ekler | Mağazada "beden olmadı" veya "kusurlu geldi" demek gibi |
| **4. Onay** | Her şeyi gözden geçirip onaylar | Formun altını imzalamak gibi |

Sonuçta müşteriye **`RR-2026-A1B2C3`** gibi benzersiz bir iade numarası verilir. Bu numara, kargoda takip numaranız gibi düşünülebilir — iade sürecini baştan sona bu numarayla takip edersiniz.

---

### 2. 📊 İade Takibi (Durum Takibi)

Her iade, bir yolculuk gibi belirli aşamalardan geçer. Bunu **bir kargonun evden depoya ulaşma süreci** gibi düşünebilirsiniz:

```
📝 Talep Oluşturuldu (Bekliyor)
     ↓
✅ Onaylandı (Mağaza iade talebini kabul etti)
     ↓
🏷️ Kargo Etiketi Oluşturuldu (Müşteriye gönderim etiketi verildi)
     ↓
🚚 Yolda (Ürün kargoya verildi)
     ↓
📬 Teslim Alındı (Ürün depoya/mağazaya ulaştı)
     ↓
🔍 İnceleniyor (Ürün kontrol ediliyor)
     ↓
✨ Tamamlandı (Para iadesi veya değişim yapıldı)
```

Ayrıca iki durum daha var:
- ❌ **Reddedildi** — İade talebi uygun bulunmadı (örneğin: 30 günlük süre geçmiş)
- 🚫 **İptal Edildi** — Müşteri fikrini değiştirdi ve iadeyi kendisi iptal etti

> **Benzetme:** Bu sistemi, kargo takip sayfası gibi düşünebilirsiniz. Nasıl ki Yurtiçi Kargo'da "kargonuz aktarma merkezinde" yazıyorsa, ReRoute'ta da "iadeniz inceleniyor" yazar. Hem müşteri hem de mağaza sahibi her an iadenin hangi aşamada olduğunu görebilir.

---

### 3. 🤖 Akıllı Sınıflandırma (Yapay Zekâ Desteği)

ReRoute, iade edilen ürünlere **otomatik olarak not verir** — tıpkı bir ikinci el araba ekspertizinde aracın durumunun derecelendirilmesi gibi:

| Not | Anlamı | Araba benzetmesi |
|-----|--------|-------------------|
| **A** | Yeni gibi, kutusu açılmamış | Sıfır km araç |
| **B** | Açılmış ama kullanılmamış, iyi durumda | Garajda duran, az km araç |
| **C** | Hafif kullanılmış, küçük izler var | Normal kullanılmış ikinci el |
| **D** | Belirgin kullanım izleri var | Hasar görmüş ama çalışan araç |
| **F** | Hasarlı veya kullanılamaz durumda | Hurdaya ayrılacak araç |

Bu nota göre sistem **otomatik öneri** sunar:

- **A/B notu →** "Otomatik onayla, parayı hemen iade et" 💚
- **C notu →** "Kısmi iade yap veya mağaza kredisi ver" 🟡
- **D notu →** "Bir yetkili manuel olarak incelesin" 🟠
- **F notu →** "İadeyi reddet" 🔴

> **Benzetme:** Süpermarkette kasada barkod okutunca fiyat otomatik gelir ya — burada da ürünün durumunu girince ne yapılacağı otomatik önerilir. Son karar yine mağaza sahibinindir ama işi çok kolaylaştırır.

---

### 4. 🔀 Yeniden Yönlendirme (Adını Buradan Alıyor!)

"ReRoute" kelimesi İngilizce'de **"yeniden yönlendirmek"** demek. İade edilen ürünün ne olacağına karar verilir:

| Seçenek | Açıklama | Benzetme |
|---------|----------|----------|
| **Geri Gönder** | Ürünü müşteriye geri gönder | "Aslında beğendim, geri isterim" |
| **Yeniden Yönlendir** | Başka bir adrese/depoya gönder | Kargonun adres değişikliği gibi |
| **İmha Et** | Kullanılamaz durumda, çöpe at | Bozuk yiyeceğin atılması gibi |
| **Bağışla** | İhtiyaç sahiplerine bağışla | Giymediklerinizi hayır kurumuna vermek gibi |
| **Geri Dönüştür** | Malzeme olarak değerlendir | Eski kağıtların geri dönüşüme gitmesi gibi |

---

### 5. 👤 Müşteri Paneli

Müşteriler kendi hesaplarına giriş yaparak şunları yapabilir:

- **İadelerini görebilir** — "Geçen hafta gönderdiğim iade ne durumda?" sorusunun cevabı hep ekranda
- **Yeni iade başlatabilir** — yukarıda anlattığımız 4 adımlı sihirbazla
- **İade iptal edebilir** — "Vazgeçtim, ürünü kullanacağım" diyebilir

> **Benzetme:** E-devlet'te başvurularınızı takip etmek gibi düşünün. Başvurunuzun hangi aşamada olduğunu görebilir, yeni başvuru yapabilir veya mevcut başvuruyu iptal edebilirsiniz.

---

### 6. 🛡️ Yönetici (Admin) Paneli

Mağaza sahibi veya yöneticisi ise çok daha fazla şey görebilir:

- **Tüm iadelerin listesi** — hangi müşteri, hangi ürün, hangi aşamada
- **İade durumu güncelleme** — "Bu iadeyi onayladım" veya "Bu iadeyi reddediyorum" gibi
- **Performans tablosu (KPI Dashboard)** — Toplu istatistikler

> **Benzetme:** Yönetici panelini bir mağazanın güvenlik kamerası kontrol odasına benzetebilirsiniz. Tek bir ekrandan tüm mağazada neler olduğunu görebilir ve müdahale edebilirsiniz.

#### 📈 Performans Tablosu Ne Gösterir?

- Bu ay kaç iade geldi?
- İadelerin yüzde kaçı onaylandı, kaçı reddedildi?
- Ortalama iade süresi ne kadar?
- En çok iade edilen ürünler hangileri?
- İade nedenleri dağılımı (beden sorunu mu, hasar mı, yanlış ürün mü?)

> **Benzetme:** Bir okulun karne dönemindeki sınıf istatistikleri gibi — "3-A sınıfının matematik ortalaması 78" gibi veriler. Mağaza sahibi de "bu ay iadelerin %40'ı beden sorunu" gibi verileri görüp stok ve beden tablosunu buna göre düzenleyebilir.

---

## 🔐 Güvenlik — Veriler Nasıl Korunuyor?

ReRoute güvenliği ciddiye alır. Bunu şöyle düşünebilirsiniz:

| Güvenlik Önlemi | Günlük hayat karşılığı |
|-----------------|------------------------|
| **Kimlik doğrulama** | Binaya girmek için kartınızı okutmak |
| **Yetkilendirme** | Müdür odasına sadece müdürün girebilmesi |
| **Veri şifreleme** | Mektubun zarfın içinde kilitli bir kutuda gitmesi |
| **Hız sınırlama** | Otobana hız sınırı koymak — kimse sistemi kötüye kullanamasın |

Müşteriler sadece kendi iadelerini görebilir, başkalarının iadelerine erişemez. Yönetici yetkisi olmayan biri yönetici paneline giremez.

---

## 🌍 Çoklu Dil ve Pazaryeri Desteği

- Arayüz şu an **Almanca** (çünkü proje Almanya pazarı için geliştirilmiş)
- **Amazon** gibi pazaryerlerinden gelen siparişlerin iadelerini de yönetebilecek altyapı mevcut
- Farklı **abonelik planları** ile küçükten büyüğe her ölçekte mağaza kullanabilir

---

## 🏗️ Nasıl Çalışıyor? (Teknik Olmadan)

Sistemi bir **binaya** benzetelim:

```
🏢 ReRoute Binası
├── 🖥️ Ön Yüz (Müşteri ve yöneticinin gördüğü ekranlar)
│   → Mağazanın vitrini ve tezgâhı gibi
│   → Müşteriler buradan iade başlatır, takip eder
│   → Yöneticiler buradan tüm iadeleri yönetir
│
├── ⚙️ Arka Plan (İşlerin asıl döndüğü yer)
│   → Mağazanın deposu ve muhasebesi gibi
│   → Kuralları uygular, verileri işler
│   → Yapay zekâ önerilerini burada hesaplar
│
└── 🗄️ Veritabanı (Tüm bilgilerin saklandığı yer)
    → Mağazanın kasası ve arşivi gibi
    → Müşteri bilgileri, iade kayıtları, fotoğraflar burada tutulur
```

Bu üç parça birlikte çalışır: Müşteri ekrandan bir düğmeye bastığında, arka plan bu isteği işler, veritabanına kaydeder ve sonucu ekrana geri yansıtır.

---

## ✅ Özetle ReRoute'un Faydaları

| Sorun | ReRoute'suz | ReRoute ile |
|-------|-------------|-------------|
| İade talebi alma | E-posta, telefon, WhatsApp karmaşası | Tek bir yerden, düzenli form ile |
| İade takibi | Excel tablosu veya kâğıt defter | Otomatik durum takibi, anlık bilgi |
| Ürün kontrolü | "Bu ürün ne durumdaydı?" belirsizliği | Fotoğraflı, notlu, derecelendirilmiş kayıt |
| Karar verme | Her iade için tek tek düşünme | Yapay zekâ önerisi ile hızlı karar |
| Raporlama | Ay sonunda saatlerce hesap yapma | Anlık istatistikler ve grafikler |
| Güvenlik | Herkes her şeyi görebilir | Herkes sadece kendi yetkisindeki bilgileri görür |

---

## 🎯 Kimler Kullanabilir?

- **Online mağaza sahipleri** — Kendi web sitesinden veya pazaryerlerinden satan herkes
- **E-ticaret yöneticileri** — İade operasyonlarını takip eden ekip liderleri
- **Müşteri hizmetleri ekipleri** — İade taleplerini değerlendiren çalışanlar
- **Depo çalışanları** — İade edilen ürünleri teslim alıp kontrol edenler

---

## 💡 Son Söz

ReRoute'u bir cümleyle özetlemek gerekirse:

> **"İnternetten satış yapanlar için, iade sürecini baştan sona düzenleyen, takip eden ve akıllı öneriler sunan dijital bir asistan."**

Nasıl ki bir muhasebeci mali işlerinizi düzene sokuyorsa, ReRoute da iade işlerinizi düzene sokar — ama 7/24 çalışır, hata yapmaz ve her şeyi kayıt altına alır. 🚀

---

*Bu döküman, ReRoute projesini teknik bilgisi olmayan kişilere tanıtmak amacıyla hazırlanmıştır.*
