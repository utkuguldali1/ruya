# Rüya günlüğü: plan ve kararlar

## Amaç
Rüyaları hızlıca kaydet, tekrar eden temaları (rüya işaretleri) fark et, lucid rüya görme becerisini geliştir. Notlar uygulamasından farkı: sabah tek dokunuşla kayıt, gün içi gerçeklik testi hatırlatmaları, haftalık takvim, rüya işareti takibi.

## Kullanıcı ve bağlam
- Kullanıcı: sadece ben (kendi kullanımım). Arkadaşlar için gerek yok.
- Mobil/web geliştirme deneyimi yok: kod basit, anlaşılır ve iyi yorumlanmış olsun.
- Windows kullanıyorum, iPhone'da kullanacağım, Mac ve Apple hesabı yok.
- Lucid rüya deneyimi: birkaç kez oldu.

## Kararlar
- Platform: PWA, iPhone ana ekranına eklenir.
- Teknoloji: Vite + React + TypeScript + vite-plugin-pwa + Dexie (IndexedDB). Test: Vitest.
- Veri: sadece telefonda (IndexedDB), yedek için JSON dışa/içe aktarma.
- Ses: "Rüyanı kaydet" önce uygulama içi ses tanımayı (Web Speech API, tr-TR) dener; yoksa klavyeyi açar ve dikte (mikrofon) düğmesi kullanılır.
- Yazarken taslak otomatik saklanır; uygulama kapansa da metin kaybolmaz.
- Dil: Türkçe. Tema: sistem temasına uyar.
- Günde 6 gerçeklik testi bildirimi (ayarlanabilir). Sabah "rüyanı kaydet" bildirimi/otomasyonu.
- Yapay zeka görsel üretimi: v1 dışı. İleride yapılırsa: ortamı ve hissi çizer, kişi çizmez, "anı" gibi, gerçekten güzel görsel (kaliteli model), insansız, liminal/bulut atmosferi.
- Kod GitHub'da: utkuguldali1/ruya (public). Rüyalar repoda değil, sadece telefonda.

## Görünüm ve his
- Bulutların üzerinde rüya gibi, liminal mekan atmosferi: hiç bulunulmamış ama tanıdık gelen bir yer.
- Sade, az düğme, kolay ve anlaşılır. Ucuz görünmeyecek: iyi tipografi, yumuşak animasyon, tutarlı boşluk.
- Ana ekran: ortada büyük "Rüyanı kaydet" düğmesi, altında küçük "Yaz".

## Aşamalar (her biri bir oturum)
Her aşama sonunda: build + test, commit, push. "Model" sütunu o aşama için önerilen Claude modeli.

| # | Aşama | Model | Durum |
|---|-------|-------|-------|
| 1 | İskelet + PWA: proje kurulumu, manifest, simgeler, çevrimdışı çalışma, güvenli alan | Sonnet | ✓ bitti |
| 2 | Kayıt + veri: IndexedDB şeması, ana ekran, sesle/yazarak kayıt, taslak, rüya detay, düzenle/sil | Sonnet | ✓ bitti |
| 3 | Haftalık takvim: pazartesi başlayan hafta, önceki/sonraki hafta, ana ekranda haftalık şerit | Sonnet | ✓ bitti |
| 4 | Yedekleme: JSON dışa aktar (iPhone paylaşım menüsü), içe aktar (çoğaltmadan birleştirir) | Sonnet | ✓ bitti |
| 5 | Yayın + ilk iPhone testi: GitHub Pages (`npm run deploy`, gh-pages dalı), Ana Ekrana Ekle, dikte/klavye/çentik kontrolü | Sonnet | ✓ yayında: https://utkuguldali1.github.io/ruya/ (iPhone testi Utku’da) |
| 6 | Rüya işaretleri: etiket listesi ve sayıları, etikete göre rüyalar, arama | Sonnet | ✓ bitti |
| 7 | Atmosfer cilası: SVG ile üretilen bulut denizi (şafak / ay ışığı), bulutların üstünde ışık sızan uzak kapı, inci küre, uygulama içi onay kutusu | **Opus** | ✓ bitti |
| 8 | Bildirimler: gerçeklik testi ekranı (#/test) ve iPhone Takvim ile yerel hatırlatmalar (tek dokunuşla `hatirlatmalar.ics`, her gün tekrar eden uyarılı etkinlikler; sunucu ve üçüncü parti yok) | **Opus** | ✓ bitti (iPhone denemesi Utku’da) |

Neden Opus: 7. aşama tamamen zevk ve ince görsel karar işi; 8. aşama iOS'un PWA bildirim kısıtları, servis çalışanı ve sunucu tarafı (push) gibi hata yapması kolay konular içeriyor.

### Yayın notu (aşama 5)
GitHub Pages ücretsiz planda sadece **public** repolarda çalışır. Seçenekler:
- Repoyu public yapmak (rüyalar repoda değil, sadece telefonda; repoda yalnızca kod var) ve GitHub Pages kullanmak. Hazır iş akışı: `docs/github-pages-deploy.yml` (yayın kararından sonra `.github/workflows/` içine taşınacak; bunun için GitHub girişine `workflow` izni eklenmeli).
- Repoyu private tutup Cloudflare Pages kullanmak (ücretsiz Cloudflare hesabı gerekir, GitHub'a bağlanır).

## Açık konular
- Yayın: karar verildi (2026-11-29): repo public, GitHub Pages, gh-pages dalından.
- Bildirim yöntemi: karar verildi (2026-12-02): iPhone Takvim ile yerel hatırlatma. iOS web uygulamalarına yerel saatli bildirim izni vermiyor; web push gönderici sunucu gerektirir, Utku üçüncü parti istemedi.
- Uygulama adı: şimdilik "Rüya Günlüğü".
- Görsel üretimi: ileride değerlendirilecek.
