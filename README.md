# Kartlarım: Aralıklı Tekrar ile Flashcard Uygulaması

Anki'den esinlenen, tamamen tarayıcıda çalışan bir flashcard uygulaması. Kullanıcı kendi destelerini ve kartlarını yükler; uygulama **aralıklı tekrar (spaced repetition)** algoritmasıyla her gün hangi kartların çalışılacağını belirler. Sunucu veya hesap gerekmez, veriler **LocalStorage**'da saklanır.

> **Canlı site:** _(Netlify/Vercel linkini buraya ekle)_
> **GitHub:** _(depo linkini buraya ekle)_

## Ekran görüntüleri

| Panel | Çalışma ekranı |
| --- | --- |
| ![Panel](docs/screenshot-panel.png) | ![Çalışma](docs/screenshot-calisma.png) |
| **İstatistikler** | **Deste yönetimi** |
| ![İstatistik](docs/screenshot-istatistik.png) | ![Deste](docs/screenshot-deste.png) |

## Özellikler

- Deste oluşturma, yeniden adlandırma ve silme
- Kart ekleme, düzenleme, silme ve arama
- **Toplu içe aktarma:** `ön;arka` biçiminde satırlar (noktalı virgül, virgül veya TAB) veya `.csv/.txt` dosyası
- **Çalışma ekranı:** 3B kart çevirme animasyonu, Tekrar / Zor / İyi / Kolay puanlama, her butonun altında bir sonraki tekrar süresi önizlemesi
- **Klavye kısayolları:** `Boşluk` = kartı çevir, `1-4` = puanla
- **Günlük kuyruk:** bugün vadesi gelen tekrarlar + günlük limit kadar yeni kart
- Panel: bugün bekleyen kart sayısı, seri (streak), deste bazında özet
- İstatistikler: son 14 gün grafiği, başarı oranı, kart durumu dağılımı (yeni / öğreniliyor / olgun)
- Koyu / açık tema
- JSON yedek alma ve geri yükleme (LocalStorage silinirse veri kaybolmasın diye)
- Mobil uyumlu arayüz

## Aralıklı tekrar nasıl çalışıyor?

`src/utils/scheduler.js` basitleştirilmiş **SM-2** algoritmasını uygular. Her kartın `interval` (gün), `ease` (kolaylık katsayısı, başlangıç 2.5), `repetitions` ve `dueDate` alanları vardır.

| Puan | Etkisi |
| --- | --- |
| **Tekrar** | Aralık sıfırlanır, kart bugün yeniden çıkar, `ease` −0.20 |
| **Zor** | Aralık × 1.2 (en az 1 gün), `ease` −0.15 |
| **İyi** | 1 gün → 6 gün → önceki aralık × `ease` |
| **Kolay** | İlk seferde 3 gün, sonra aralık × `ease` × 1.3, `ease` +0.15 |

`ease` hiçbir zaman 1.3'ün altına inmez. "Tekrar" denen kart aynı oturumun sonuna eklenir.

## Kullanılan teknolojiler

- [React 18](https://react.dev) + [Vite 6](https://vite.dev)
- [Tailwind CSS 4](https://tailwindcss.com)
- [React Router 6](https://reactrouter.com)
- LocalStorage (`useLocalStorage` hook'u ve Context ile merkezi durum yönetimi)

## Kurulum

Gereksinim: Node.js 18+

```bash
npm install
npm run dev       # geliştirme sunucusu (http://localhost:5173)
npm run build     # üretim derlemesi (dist/)
npm run preview   # derlemeyi yerelde önizle
```

## Yayına alma

**Netlify:** depoyu bağla, Build command: `npm run build`, Publish directory: `dist`. `public/_redirects` dosyası sayfa yenilemelerinde 404 almanı engeller.

**Vercel:** depoyu içe aktar, ayarlar otomatik algılanır. `vercel.json` aynı SPA yönlendirmesini sağlar.

## Proje yapısı

```
src/
  components/   Layout, StudyCard, CardForm, StatsChart, StatCard
  context/      StoreContext.jsx (desteler, kartlar, kayıtlar, ayarlar)
  hooks/        useLocalStorage.js
  pages/        Dashboard, Decks, DeckDetail, Study, Stats, Settings, NotFound
  utils/        scheduler.js (SM-2), importCsv.js, dates.js, stats.js
```

## Veri modeli (LocalStorage)

```js
fc.decks    // [{ id, name, createdAt }]
fc.cards    // [{ id, deckId, front, back, createdAt,
            //    interval, ease, repetitions, dueDate, lastReviewed }]
fc.log      // { "2026-12-13": { reviewed, correct, newSeen } }
fc.settings // { newPerDay, theme }
```

## Yapay zekanın kullanımı

Bu projede yapay zeka asistanı **Claude** (Anthropic) kullanıldı. _(Kendi sürecine göre düzenle.)_

| Aşama | Yapay zekadan alınan yardım |
| --- | --- |
| Fikir ve planlama | Anki benzeri uygulamanın ekranları, veri modeli ve geliştirme sırası birlikte planlandı |
| Kurulum | React + Vite + Tailwind kurulum ve yapılandırması, klasör yapısı |
| Çekirdek mantık | SM-2 aralıklı tekrar algoritması, günlük kuyruk ve seri hesabı, `ön;arka` içe aktarma ayrıştırıcısı |
| Arayüz | Sayfa ve bileşen taslakları, kart çevirme animasyonu, koyu tema, mobil uyum |
| Hata ayıklama | Tailwind v4'te `@apply` ile ilgili derleme hatasının ve kart arka yüz renginin düzeltilmesi |
| Test | Algoritma çıktılarının örnek senaryolarla doğrulanması, tarayıcıda uçtan uca deneme |
| Dokümantasyon | Bu README taslağı |

## Olası geliştirmeler

Etiketler, kartlara görsel/ses ekleme, deste bazında günlük limit, tekrar takvimi görünümü, bulut senkronizasyonu.
