# Rüya günlüğü (PWA)

Kişisel rüya kayıt ve lucid rüya eğitimi uygulaması. Tek kullanıcı (ben), iPhone'da Safari "Ana Ekrana Ekle" ile uygulama gibi çalışır. Ayrıntılı kararlar ve aşamalar: PLAN.md

## Temel kararlar
- Platform: PWA (iOS Safari). Mac ve Apple Developer hesabı yok, geliştirme Windows'ta.
- Teknoloji (varsayılan öneri): Vite + React + TypeScript + vite-plugin-pwa + Dexie (IndexedDB).
- Veri sadece cihazda kalır, sunucu yok. Dışa/içe aktarma (JSON) yedeği şart.
- Dil: sadece Türkçe. Tema: sisteme uyar (açık/koyu).
- Yayın: ücretsiz statik hosting (Cloudflare Pages veya GitHub Pages).

## Tasarım ilkeleri
- Karmaşık düğme yok. Ana ekranda tek büyük "Rüyanı kaydet" düğmesi, altında küçük "Yaz".
- Ucuz ve kalitesiz görünmesin: tutarlı boşluk, güzel tipografi, yumuşak geçişler.
- Atmosfer: bulutların üzerinde rüya gibi, liminal mekan hissi (hiç gitmediğin ama tanıdık gelen yer). Yumuşak, sakin, sisli renkler.
- Haftalık takvim görünümü: rüyalara haftalık bakılabilsin.

## Yapılmayacaklar (v1)
- Yapay zeka görsel üretimi, hesap/sunucu, çoklu kullanıcı.
- Bildirimler ikinci aşamada (web push veya iOS Kısayollar). Önce kayıt, takvim, yazma.

## Çalışma kuralları
- Önce plan, onay, sonra uygula. Küçük adımlarla ilerle, her anlamlı adımda commit öner.
- Her değişiklikten sonra build ve testleri çalıştır, hata varsa düzelt.
- iPhone Safari'de test et: ana ekran modu, güvenli alan (notch), klavye davranışı.

## Komutlar
- `npm install` — bağımlılıkları kur
- `npm run dev` — geliştirme sunucusu (aynı Wi-Fi'deki telefondan da açılır, `--host`)
- `npm run build` — tür denetimi + üretim derlemesi (`dist/`)
- `npm test` — Vitest testleri (IndexedDB testlerde fake-indexeddb ile taklit edilir)
- `npm run preview` — derlenmiş sürümü yerelde aç
- `node scripts/make-icons.mjs` — uygulama simgelerini yeniden üret
- `npm run deploy` — test + derleme, sonucu `gh-pages` dalına ekler (GitHub Pages: https://utkuguldali1.github.io/ruya/)

## Mimari
- `src/lib/db.ts` Dexie şeması ve kayıt işlemleri; `dates.ts` hafta/tarih (pazartesi başlar, "YYYY-MM-DD" metin); `backup.ts` JSON yedek; `saveBackup.ts` yedeği paylaşım menüsüyle kaydetme ve haftalık yedek hatırlatması; `router.ts` basit # yönlendirme; `signs.ts` rüya işaretleri ve arama; `reality.ts` gerçeklik testleri ve günlük sayaç; `ics.ts` hatırlatma takvimi (derlemede `hatirlatmalar.ics` olarak üretilir, iPhone Takvim bildirimleri); `speech.ts` Web Speech API; `draft.ts` taslak (localStorage); `keyboard.ts` iOS klavye açma hilesi.
- `src/views/` ekranlar (Home, Write, Week, DreamView, Signs, Reality, Settings); `src/components/` ortak parçalar; tüm stil `src/styles.css` (CSS değişkenleri, açık/koyu tema).
- GitHub Pages için derleme `BASE_PATH=/ruya/` ile yapılır.
- Yerleşim: `#root` ekrana sabit (position: fixed), sayfa kaymaz; kaydırma sadece `.screen` içinde. Ana ekran kaydırılmaz.
