# AISTACKEDIT

**Tarayıcıda çalışan Markdown, HTML ve WYSIWYG editörü. Sanal dosya sistemi, sekmeler, sürüm geçmişi ve yapay zeka izi temizleyicisi tek sayfada.**

![Lisans: MIT](https://img.shields.io/badge/lisans-MIT-5db8a6)
![Sürüm](https://img.shields.io/badge/s%C3%BCr%C3%BCm-3.0-cc785c)
![Kurulum gerekmez](https://img.shields.io/badge/kurulum-gerekmez-e8a55a)
![Vanilla JS](https://img.shields.io/badge/JavaScript-Vanilla-141413)

**[Canlı Demo: sta-logic.github.io/AISTACKEDIT](https://sta-logic.github.io/AISTACKEDIT/)**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/screenshot-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="./docs/screenshot-light.png">
  <img alt="AISTACKEDIT arayüz görünümü" src="./docs/screenshot-dark.png">
</picture>

> **Çift tıkla çalışır.** Kurulum yok, derleme yok, sunucu yok, Node.js veya Python yok. Klasörü indirin, `index.html` dosyasına çift tıklayın, hepsi bu.

AISTACKEDIT, saf HTML, CSS ve JavaScript ile yazılmış, tamamen istemci tarafında çalışan bir metin editörüdür. Bilinçli olarak framework, paket yöneticisi ve derleme adımı olmadan, yüksüz ve tek başına çalışacak şekilde tasarlandı. Tüm dosyalarınız tarayıcınızın yerel depolamasında (`localStorage`) tutulur, hiçbir veri bir sunucuya gönderilmez. Yazarlar, içerik üreticileri ve geliştiriciler için zengin biçimlendirilmiş Markdown veya HTML üretmeye odaklanır.

## Özellikler

- **Çift yönlü senkronizasyon:** Sol ve sağ paneller Markdown Kaynak, HTML Kodu ve WYSIWYG modlarında bağımsız çalışır. Birinde yazdığınız anında diğerine yansır.
- **Sanal dosya sistemi (VFS):** Klasör hiyerarşisi, sürükle-bırak taşıma, sağ tık menüsü, kes/yapıştır, yeniden adlandırma ve tüm çalışma alanını JSON olarak yedekleme/geri yükleme.
- **Sekmeli çalışma:** Birden fazla dosyayı sekmelerde açık tutun, sekmeler oturumlar arasında hatırlanır.
- **Sürüm geçmişi:** Yazarken her dosya için otomatik anlık görüntü (en fazla 10 sürüm) alınır, tek tıkla eski sürüme dönebilirsiniz.
- **AI Gözcü:** Metindeki yapay zeka izlerini (görünmez karakterler, model adları, sistem etiketleri, `Co-Authored-By` satırları ve daha fazlası, toplam 25 desen) bulur, izlere tek tek gitmenizi sağlar ve tek komutla temizler.
- **Görsel ekleme:** Görselleri editöre sürükleyin veya yapıştırın, Base64 olarak metne gömülür.
- **Türkçe uyumlu metin araçları:** BÜYÜK/küçük harf, Başlık Düzeni ve Cümle Düzeni dönüşümleri (`tr-TR` kurallarıyla, Markdown yapısını koruyarak), boşluk ve satır temizleyiciler.
- **Bul ve Değiştir:** Eşleşme sayacı, ileri/geri gezinme ve toplu değiştirme.
- **Görünüm modları:** Çift ekran, odak modu, okuma modu, canlı İçindekiler Tablosu (ToC), karanlık/aydınlık tema, senkron kaydırma ve ayarlanabilir yazı boyutu.
- **Mobil uyum:** Küçük ekranlarda tek panel, sabit geçiş düğmesi, açılır dosya çekmecesi ve "Araçlar" menüsü.
- **Dışa aktarma:** Önizlemeyi panoya kopyalayın veya `.html` dosyası olarak indirin.

## Hızlı Başlangıç

Hemen denemek için [canlı demoyu](https://sta-logic.github.io/AISTACKEDIT/) açın. Kendi bilgisayarınızda çalıştırmak için:

1. Bu depoyu zip olarak indirin (**Code > Download ZIP**) ve klasöre çıkarın. Git kullanıyorsanız `git clone https://github.com/sta-logic/AISTACKEDIT.git` de olur.
2. `index.html` dosyasına **çift tıklayın**.
3. Herhangi bir modern tarayıcıda (Chrome, Edge, Firefox, Safari, Brave) açılır ve hemen yazmaya başlayabilirsiniz.

Başka hiçbir şeye ihtiyaç yoktur: Node.js, Python, yerel sunucu, `npm install` veya derleme adımı gerekmez.

> **Tamamen çevrimdışı:** Tüm kütüphaneler ve yazı tipleri `vendor/` klasöründe pakettedir. Dış bir CDN'e veya internet bağlantısına ihtiyaç duymaz, yazdığınız hiçbir şey ve açtığınız sayfa dışarıya istek göndermez.

## Klavye Kısayolları

| Kısayol | İşlev |
| :--- | :--- |
| `Ctrl` + `S` | Çalışma alanını JSON olarak yedekle |
| `Ctrl` + `B` / `Ctrl` + `I` | Kalın / İtalik |
| `Ctrl` + `Shift` + `H` | H1 başlık |
| `Ctrl` + `Shift` + `K` | Kod bloğu |
| `Ctrl` + `Shift` + `U` / `O` | Sırasız / sıralı liste |
| `Ctrl` + `Shift` + `Q` | Alıntı |
| `Alt` + `T` | Tablo şablonu |
| `Ctrl` + `F` / `Ctrl` + `H` | Bul / Bul ve Değiştir |
| `Ctrl` + `Enter` | AI izlerini temizle |

## Teknoloji

Çekirdek tamamen saf HTML5 ve modüler ES6+ JavaScript'tir, framework yoktur.

- [Tailwind CSS](https://tailwindcss.com) (Typography eklentisi ile) ve [Font Awesome](https://fontawesome.com)
- [Marked](https://marked.js.org): Markdown'dan HTML'e dönüşüm
- [Turndown](https://github.com/mixmark-io/turndown): HTML'den Markdown'a dönüşüm
- [Prism.js](https://prismjs.com): Kod bloğu renklendirme
- [Sofia Sans](https://github.com/googlefonts/sofia-sans) yazı tipi (SIL OFL 1.1)

Hepsi `vendor/` klasöründe yerel olarak bulunur, lisans bilgileri ilgili klasörlerdeki `LICENSE.txt` ve `README.txt` dosyalarındadır.

## Proje Yapısı

```
AISTACKEDIT/
├── index.html                 # Uygulamanın giriş noktası ve arayüz iskeleti
├── aistackedit-favicon.ico    # Uygulama ikonu
├── css/
│   ├── style.css              # Tema, animasyon, mobil ve bileşen stilleri
│   ├── fonts.css              # Sofia Sans yerel @font-face tanımları
│   └── prism.css              # Kod renklendirme teması
├── vendor/                    # Yerel üçüncü taraf kütüphaneler (CDN gerekmez)
│   ├── fontawesome/           # Font Awesome Free 6.4.0 (css, webfonts)
│   ├── fonts/                 # Sofia Sans woff2 dosyaları
│   └── js/                    # Tailwind, Marked, Turndown
├── js/
│   ├── app.js                 # Klavye kısayolları ve uygulama başlatma
│   ├── state.js               # Global durum ve localStorage kaydı
│   ├── vfs.js                 # Sanal dosya sistemi (VirtualFileSystem)
│   ├── file-tree.js           # Dosya ağacı, sağ tık menüsü, yedekleme
│   ├── sync-engine.js         # Çift yönlü Markdown/HTML/WYSIWYG çeviri motoru
│   ├── ui-controllers.js      # Tema, görünüm modları, ToC, kopyala/indir
│   ├── text-utils.js          # Harf dönüşümleri, boşluk temizleme, metrikler
│   ├── ai-detector.js         # AI Gözcü: iz tarama, gezinme ve temizleme
│   ├── find-replace.js        # Bul ve Değiştir
│   ├── next-features.js       # Sekmeler, görsel ekleme, sürüm geçmişi, mobil düzen
│   ├── modal.js               # Özel diyalog pencereleri
│   └── prism.js               # Sözdizimi renklendirme motoru
└── docs/
    ├── overview.md            # Mimari ve veri akışı
    ├── features.md            # Özellik ve fonksiyon referansı
    ├── usage.md               # Adım adım kullanım kılavuzu
    ├── screenshot-dark.png    # Karanlık tema arayüz ekran görüntüsü
    └── screenshot-light.png   # Aydınlık tema arayüz ekran görüntüsü
```

## Dokümantasyon

1. [Mimari ve Genel Bakış](./docs/overview.md): modüller, VFS şeması, senkronizasyon matrisi, başlatma döngüsü.
2. [Özellik ve Fonksiyon Referansı](./docs/features.md): her buton, menü, kısayol ve AI Gözcü ayrıntıları.
3. [Kullanım Kılavuzu](./docs/usage.md): dosya yönetimi, yedekleme, görünüm modları ve ipuçları.

## Gizlilik

Tüm içerik yalnızca tarayıcınızın `localStorage` alanında saklanır. AISTACKEDIT herhangi bir sunucuya veri göndermez. Tarayıcı verisini temizlemeden önce **Projeyi İndir** (`Ctrl` + `S`) ile yedek almanız önerilir.

## Lisans

[MIT Lisansı](./LICENSE) kapsamında dağıtılır. Telif hakkı (c) 2026 Stalogic.

## İletişim

- Web: [stalogic.net](https://stalogic.net)
- E-posta: [contact@stalogic.net](mailto:contact@stalogic.net)
