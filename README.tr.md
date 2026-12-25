<div align="center">

<img src="assets/icon.png" width="112" alt="Women's Health App simgesi: beş yapraklı pembe çiçek">

# Women's Health App

**Döngünü takip et, taramalarını kaçırma, sağlık belgelerini tek listede tut.**

Kadın sağlığı için Türkçe ve İngilizce bir mobil uygulama. Üyelik istemez, kayıtlar telefonda kalır.

[![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-E91E8C)](https://expo.dev)
[![React Native 0.88](https://img.shields.io/badge/React%20Native-0.88-9C27B0)](https://reactnative.dev)
[![Testler](https://github.com/sayko89/womens-health-app/actions/workflows/test.yml/badge.svg)](https://github.com/sayko89/womens-health-app/actions/workflows/test.yml)
[![Lisans: MIT](https://img.shields.io/badge/lisans-MIT-64748B)](LICENSE)

**[Tarayıcıda dene](https://sayko89.github.io/womens-health-app/)**

[Ekranlar](#ekranlar) · [Kurulum](#kurulum) · [Nasıl çalışır?](#nasıl-çalışır) · [Sınırlar](#sınırlar) · [Depo yapısı](#depo-yapısı) · [English](README.md)

</div>

![Dört ekran: ana sayfa, döngü özeti ve takvim, belirtiler ve geçmiş döngüler, bölüm önerisi](docs/ekranlar-1.jpg)

> Bu uygulama tıbbi tavsiye vermez. Bir öğrenci projesidir ve bir sağlık uzmanı tarafından incelenmedi. Acil durumda **112**'yi arayın.

## Neden yaptım?

Regl takibi, tarama tarihleri ve tahlil sonuçları genelde ayrı yerlerde duruyor: biri bir uygulamada, biri akılda, biri çekmecede. Bunları sade bir arayüzde bir araya getirmek istedim. Döngü takibi her yaştan yetişkin kadın için, tarama bilgileri ise özellikle 30 yaş ve üstü için.

## Ekranlar

| Ekran | Ne yapar |
|---|---|
| **Ana sayfa** | Modüllere geçiş, sonraki adete kalan gün, 112 ve 182'yi tek dokunuşla arama |
| **Döngü takibi** | Takvimde adet günlerini ve 8 belirtiyi işaretler; ortalama döngüyü, tahmini sonraki tarihi ve geçmiş döngüleri gösterir |
| **Hangi Bölüm?** | Türkçe yazılan şikâyetten hastane bölümü önerir; acil olabilecek durumda bunun yerine 112'yi gösterir |
| **Eğitim** | Kategoriye göre 5 makale; okunanlar işaretlenir |
| **Egzersiz** | Adım adım 5 program (tempolu yürüyüş, evde güçlenme, adet günleri için hafif hareket, pelvik taban, masa başı esneme) ve haftalık 150 dakika hareket, 2 gün güçlenme hedefi |
| **Test Yükle** | Kamera, galeri ya da PDF'ten belge ekler; adını, türünü ve boyutunu listeler |
| **Hatırlatıcı** | Hazır ya da özel zamanlayıcı; süre dolunca telefon bildirimi |
| **Profil** | Dil ve bildirim ayarları, tüm verileri JSON olarak dışa aktarma ya da silme |

![Dört ekran: Egzersiz, ücretsiz kanser taramaları makalesi, Test Yükle, çalışan bir zamanlayıcı](docs/ekranlar-2.jpg)

## Kurulum

[Web sürümü](https://sayko89.github.io/womens-health-app/) kurulum istemez. Zamanlayıcı bildirimi yalnızca telefon uygulamasında çalışır, kayıtlar da o tarayıcıda kalır. Projeyi kendin çalıştırmak için:

Node.js 22 ve telefonda [Expo Go](https://expo.dev/go) gerekir. Android emülatörü ya da tarayıcı da olur.

```bash
git clone https://github.com/sayko89/womens-health-app.git
cd womens-health-app
npm install
npx expo start       # QR kodu Expo Go ile okut; "a" Android, "w" tarayıcı
```

Testler:

```bash
npm test             # 55 test: egzersiz, tarih, döngü, çeviriler, bölüm modeli ve acil kuralları
```

APK almak için (ücretsiz Expo hesabıyla):

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

## Nasıl çalışır?

**Döngü tahmini.** Art arda işaretlenen günler tek bir adet sayılır; arada unutulmuş bir gün varsa birleştirilir. Son 6 döngünün ortalaması son adetin başlangıcına eklenir. Tek kayıt varsa 28 gün varsayılır ve ekranda bu yazar. 15 günden kısa ya da 90 günden uzun aralıklar eksik kayıt kabul edilip ortalamaya katılmaz. Hesabın tamamı [`src/utils/cycle.js`](src/utils/cycle.js) içinde.

**Egzersiz.** Hedefler DSÖ'nün yetişkinler için önerisine göredir: 150 dakikaya yalnızca tempolu dakikalar, güçlenmeye yalnızca ayrı günler sayılır. Isınma ve atlanan süre katılmaz. Uygulama kilo ya da kalori takibi yapmaz.

**Zamanlayıcı.** Saniye saymak yerine bitiş anını tutar. Telefon kilitlenip uygulama arka planda beklese de süre kaymaz, bildirim zamanında gelir.

**Veriler.** Her şey tek bir durumda toplanır ve AsyncStorage ile cihaza yazılır. Sunucu yok, hiçbir kayıt internete gönderilmez.

**Bölüm önerisi.** Yaklaşık 15 bin Türkçe hasta sorusuyla eğitilmiş küçük bir metin sınıflandırıcısı (TF-IDF ve lojistik regresyon, 347 KB). Telefonda çalışır; yazılanlar kaydedilmez ve gönderilmez. Eğitimde kullanılmayan 3.646 soruda doğru bölüm %70 ilk tahmin, %91 ilk üç tahmin içindeydi. Güveni düşükse bunu söyler ve aile hekimine yönlendirir. Modelden önce sabit kurallar acil durumlara bakar. Veri, sonuçlar ve sınırlar [`ml/README.md`](ml/README.md) içinde.

**Diller.** Uygulama Türkçe açılır; Profil → Dil / Language bölümünden İngilizce seçilir ve seçim hatırlanır. Metinler kodda Türkçe durur, İngilizceleri [`src/i18n/en.js`](src/i18n/en.js) içinde. Çevirisi eksik bir metin kalırsa test hata verir.

**Tarama bilgileri.** Sağlık Bakanlığı'nın ulusal tarama programına göre yazıldı:

| Tarama | Kime | Ne sıklıkla |
|---|---|---|
| Mamografi | 40-69 yaş kadınlar | 2 yılda bir |
| HPV-DNA testi | 30-65 yaş kadınlar | 5 yılda bir |
| Gaitada gizli kan | 50-70 yaş kadın ve erkekler | 2 yılda bir |

## Tasarım kararları

- Pembe ve mor tonları, geniş boşluklar ve kart düzeni; her ekranda tek bir ana iş var.
- Silme işlemleri önce onay ister.
- Boş listeler ne yapılacağını söyler, form hataları alanın altında çıkar.
- Uygulama yapamadığı şeyi yapıyormuş gibi göstermez: demo olan yerlerde ekranda "Demo" yazar.

## Sınırlar

- Hesap sistemi ve cihazlar arası eşitleme yok. Bunlar için bir sunucu gerekiyor.
- Egzersiz programları geneldir; gebeliğe, iyileşme dönemine ya da hastalığa göre uyarlanmaz.
- Belgelerin kendisi saklanmaz, yalnızca adı, türü ve boyutu listelenir.
- Kayıtlar telefonda duruyor ama ayrıca şifrelenmiyor.
- Döngü tahmini basit bir ortalamadır; doğum kontrolü ya da gebelik planlaması için kullanılmamalı.
- Bölüm önerisi teşhis değildir, yalnızca Türkçe çalışır ve bir sağlık uzmanı tarafından incelenmedi.
- Tarama bilgileri ve 112/182 hatları iki dilde de Türkiye'ye göredir.
- Uygulama kapanırsa çalışan zamanlayıcı ekrandan kaybolur, kurulmuş bildirim yine gelir.

## Depo yapısı

```
App.js              Giriş noktası
src/screens/        Sekiz ekran
src/components/     Kart, düğme, rozet, alt pencere gibi ortak parçalar
src/navigation/     Sekmeler ve üst ekranlar
src/state/          Uygulama durumu ve cihaza kayıt
src/hooks/          Geri sayım
src/utils/          Tarih, döngü, biçim, bildirim ve uyarı yardımcıları
src/triage/         Bölüm modeli ve acil durum kuralları
src/i18n/           Çeviriler ve dil seçimi
src/data/           Makaleler (Türkçe ve İngilizce) ve örnek veriler
src/theme/          Renk, yazı ve boşluk değerleri
__tests__/          Birim testleri
ml/                 Model eğitim betiği ve sonuçları
```

## Kaynaklar

- Tarama yaşları ve sıklıkları: [HSGM Kanser Dairesi bilgi notu, 19.03.2025](https://www.tekirdag.bel.tr/content/WebSource/file/duyuru/1744030868_kanser_haftasi_blg_notu.pdf)

- Haftalık hareket hedefi: [DSÖ, Physical activity](https://www.who.int/europe/news-room/fact-sheets/detail/physical-activity)
- Pelvik taban egzersizi: [MedlinePlus, Kegel exercises](https://medlineplus.gov/ency/patientinstructions/000141.htm)
- Bölüm modelinin verisi: [kayrab/patient-doctor-qa-tr-167732](https://huggingface.co/datasets/kayrab/patient-doctor-qa-tr-167732), [alibayram/doktorsitesi](https://huggingface.co/datasets/alibayram/doktorsitesi) setinin temizlenmiş kopyası (M. Ali Bayram, 2024)

## Lisans

[MIT](LICENSE) · Safiye Özkan. Eğitilmiş model dosyası (`src/triage/model.json`), eğitim verisinin koşulları nedeniyle yalnızca ticari olmayan kullanım içindir.
