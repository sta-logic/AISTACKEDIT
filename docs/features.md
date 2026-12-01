# 🎛️ AISTACKEDIT v3.0 Özellik ve Fonksiyon Referansı

Bu belge, **AISTACKEDIT v3.0** uygulaması içinde yer alan tüm görsel kontrol elemanlarını, butonları, menüleri, gelişmiş araçları ve klavye kısayollarını en ince teknik ayrıntısına kadar kategorize edilmiş bir şekilde listeler.

---

## 🧭 1. Üst Başlık (Header) Kontrolleri

Uygulamanın en üst kısmında yer alan başlık barı, uygulamanın genel durumunu, temasını, görünüm modunu değiştiren ve zengin metin düzenleme araçlarını barındıran kontrol merkezidir.

| Buton / Menü | İkon | Fonksiyon / Metot | Açıklama |
| :--- | :---: | :--- | :--- |
| **Kenar Çubuğu Kilidi** | `fa-bars` | `toggleSidebarBtn.onclick` | Dosya ağacının bulunduğu sol kenar çubuğunu açıp kapatır (genişliğini `0px` yapar). |
| **Yazı Küçült** | `a↓` | `adjustFontSize(-1)` | Sol ve sağ panellerdeki editör ve önizleme yazı boyutunu `1px` küçültür (Min: `8px`). |
| **Yazı Büyüt** | `A↑` | `adjustFontSize(1)` | Sol ve sağ panellerdeki editör ve önizleme yazı boyutunu `1px` büyütür (Max: `32px`). |
| **Senkron Kaydırma** | `fa-link` | `toggleSyncScroll()` | Paneller arası orantısal dikey kaydırma kilidini aktif/pasif hale getirir. |
| **Harf Menüsü** | `fa-font` | `convertCase(mode)` | Türkçe karakter uyumlu harf büyütme/küçültme/düzenleme dropdown menüsünü açar. |
| **Temizle Menüsü** | `fa-broom` | `cleanWhitespace(mode)` | Metin içerisindeki gereksiz boşlukları ve satırları kazıyan dropdown menüsünü açar. |
| **İkili Ekran (Split)** | `fa-columns` | `setViewMode('split')` | Ekranı sol (düzenleyici) ve sağ (önizleme) şeklinde %50 oranında böler. |
| **Odak Modu (Focus)** | `fa-expand` | `setViewMode('focus')` | Sağ paneli ve kenar çubuğunu gizleyerek sadece sol metin düzenleme alanına odaklanmayı sağlar. |
| **Okuma Modu (Reading)** | `fa-book-open` | `setViewMode('reading')` | Sol paneli gizleyerek zengin biçimlendirilmiş sağ önizleme panelini tam ekran yapar. |
| **AI Gözcü** | uyarı üçgeni | `handleAIGuardClick()` | AI izi sayısını gösterir, tıklayınca sıradaki ize götürür (bkz. Bölüm 3). |
| **Mobil Araçlar** | `fa-ellipsis-v` | `mobileToolsMenu` | Yalnızca mobil ekranda görünür, yazı boyutu, harf ve temizlik araçlarını tek menüde toplar. |
| **Tema Değiştirici** | `fa-sun` / `fa-moon` | `themeToggleBtn.onclick` | Karanlık (Dark) ve Aydınlık (Light) temalar arasında geçiş yapar. |

---

## 🔠 2. Gelişmiş Metin İşleme Dropdown Menüleri

### A. Harf Düzeni Menüsü (`convertCase`)
Türkçe karakter kuralları (ı-I, i-İ, ş-Ş vb.) gözetilerek `toLocaleUpperCase('tr-TR')` ve `toLocaleLowerCase('tr-TR')` metotları ile çalışır. 

* **Seçim Duyarlılığı (Selection-Aware)**: Eğer metin üzerinde bir seçim (textarea veya WYSIWYG alanı) yapılmışsa, harf düzenleme işlemi **yalnızca seçili metne** uygulanır.
* **Akıllı Koruma Filtresi (Protect)**: Dökümanın tamamı dönüştürüldüğünde, sistem Markdown yapısını bozmamak için kod bloklarını (`` ```...``` ``), satır içi kodları (`` `code` ``), HTML etiketlerini (`<...>`) ve Markdown link/görsel URL'lerini (`[label](url)`) otomatik olarak korumaya alır.
* **Sunulan Seçenekler**:
  1. **BÜYÜK HARF**: Seçili veya dökümandaki tüm harfleri büyük harfe dönüştürür.
  2. **küçük harf**: Tüm harfleri küçük harfe dönüştürür.
  3. **Başlık Düzeni**: Türkçe karakter uyumlu olarak her kelimenin ilk harfini büyütür. Kelime başındaki `#`, `*`, `**`, `-` gibi Markdown sembollerini akıllıca atlar.
  4. **Cümle Düzeni**: Cümle başlarını (satır başları, yeni paragraflar ve `.`, `?`, `!` karakterlerinden sonraki ilk harfleri) bulup büyütür. Önlerindeki Markdown alıntı (`> `), liste (`- `) ve başlık (`### `) sembollerini korur.

### B. Temizlik Menüsü (`cleanWhitespace`)
Özellikle dış kaynaklardan kopyalanan metinlerdeki biçimlendirme hatalarını gidermek için tasarlanmış regex tabanlı temizlik araçlarıdır.

1. **Hepsini Temizle (`'all'`)**: Aşağıdaki üç temizlik işleminin tamamını tek bir tuşla sırayla uygular.
2. **Satır Başı/Sonu Boşlukları (`'trim'`)**: Her bir satırın başında ve sonunda yer alan gereksiz boşlukları kırpar.
3. **Kelime Arası Boşluklar (`'internal'`)**: Kelimeler arasında yer alan çoklu boşluk ve tab karakterlerini tek bir standart boşluk karakterine sıkıştırır (`/[ \t]+/g -> ' '`).
4. **Fazla Boş Satırlar (`'lines'`)**: Metin içerisinde üst üste gelmiş 3 veya daha fazla boş satırı maksimum 2 boş satır kalacak şekilde daraltır (`/\n{3,}/g -> '\n\n'`).
5. **AI İzlerini Temizle (`cleanAIWatermarks()`)**: AI Gözcü'nün bulduğu tüm izleri onay sonrası siler (bkz. Bölüm 3). `Ctrl + Enter` ile de çalışır.
6. **Satır Sonlarını Eşitle (`normalizeLineBreaks()`)**: Farklı işletim sistemlerinden gelen karışık satır sonlarını (`\r\n` veya `\r`) standart Unix LF (`\n`) biçimine normalleştirir ve satır sonlarındaki gereksiz boşlukları kırpar.

---

## 🛡️ 3. AI Gözcü (AI İzi Tarayıcı ve Temizleyici)

Yapay zeka modelleri (ChatGPT, Claude, DeepSeek vb.), ürettikleri içeriklere görünmez sıfır genişlikli unicode karakterler, belirli kod kalıp artıkları, model isimleri, metadata satırları ve sistem hatırlatıcıları bırakabilir. AI Gözcü bu izleri tespit eder, yerlerini gösterir ve temizler.

### Tespit Edilen 25 AI İzi Deseni
* **Metadatalar**: `Co-Authored-By`, `Signed-Off-By`, `Generated with`, `🤖 Generated with...`
* **Sistem ve Düşünce Etiketleri**: `<function_calls>`, `<tool_result>`, `<system-reminder>`, `<invoke>`, `<|begin_of_thinking|>` / `<thinking>`
* **AI Önekleri**: `Assistant:`, `AI:`, `> AI:`, `> Assistant:`
* **Kod Artıkları**: OpenAI/Anthropic kütüphane importları, Ollama run komutları, JSON AI metadataları (`"generator":`, `"model":` vb.), YAML AI metadataları (`ai_generated: true` vb.).
* **Model İsimleri**: `gpt-4`, `claude-sonnet`, `gemini-pro`, `deepseek-reasoner` vb.
* **Gizli Karakterler**: `﻿`, `​`, `‌`, `‍` ve `✤`.
* **Tipografik İzler**: Uzun tireler (`—` ve `–`) ve üç veya daha fazla yan yana uzun tire. Düz tire ile yazılan `---` (Markdown ayracı) AI izi **sayılmaz** ve temizlemede silinmez.
* **Diğer**: `//n` yapay satır işaretleri, `:::assistant` blokları, HTML `<!-- ai-generated -->` yorumu ve `### AI Output` benzeri başlıklar.

### Uyarı İkonu
Üst çubukta bir uyarı ikonu bulunur. Aktif dosyanın içeriği her değiştiğinde ham Markdown metni taranır:
* **İz Bulunursa**: İkon kırmızı renkte yanıp söner ve yanında toplam iz sayısı görünür. Fareyle üzerine gelince açılan ipucu, hangi desenden kaç adet bulunduğunu ve ilk satır numaralarını listeler (örn. `Special Dashes (2) - satır 4, 9`).
* **Metin Temizse**: İkon yeşil ve sabit olur. Tıklayınca "Metin temiz" bilgisi gösterilir.

### İzlere Gitme (İkona Tıklama)
İz varken ikona tıklamak **temizlemez**, sıradaki ize götürür:
1. Sol panel **Markdown Kaynak** modundaysa, sıradaki iz metin kutusunda seçilir ve görünür alana kaydırılır.
2. Her tıklama imlecin bulunduğu yerden sonraki ize geçer. Son izden sonra başa döner.
3. Seçili izi istediğiniz gibi elle silebilir veya düzeltebilirsiniz.
4. Sol panel Markdown Kaynak modunda değilse, uygulama modu değiştirmenizi isteyen bir uyarı gösterir.

Sağ paneldeki önizlemede iz işaretlemesi yapılmaz. Sağ panel yalnızca önizleme görevi görür.

### Temizleme
* **Temizle menüsü > AI İzlerini Temizle** veya `Ctrl + Enter` kısayolu aynı işlemi yapar.
* Onay penceresinden sonra bulunan tüm desenler metinden kalıcı olarak silinir, üst üste üç veya daha fazla boş satır iki satıra indirilir ve işlem sonucu bildirilir.
* Temizleme sol paneldeki Markdown metni üzerinde çalışır, sağ panel yeni metne göre yeniden oluşturulur.

---

## 📝 4. Metin Düzenleme Toolbarı (Sol Panel)

Sol panelde "Markdown Kaynak" seçili olduğunda aktifleşen hızlı biçimlendirme toolbarı, imleç seçimine göre markdown sözdizimini (syntax) akıllıca enjekte eder.

* **Kalın (`bold`)**: Seçili alanı `**` karakterleri ile sarar. Seçim yoksa `**kalın**` yer tutucusu ekler.
* **İtalik (`italic`)**: Seçili alanı `*` karakterleri ile sarar. Seçim yoksa `*italik*` ekler.
* **H1 Başlık (`h1`)**: Satır başına `\n# ` enjekte eder.
* **H2 Başlık (`h2`)**: Satır başına `\n## ` enjekte eder.
* **Sırasız Liste (`ul`)**: Başına `\n- ` ekler.
* **Sıralı Liste (`ol`)**: Başına `\n1. ` ekler.
* **Kod Bloğu (`code`)**: Alanı ` ```\n ` ve ` \n``` ` ile sarar.
* **Alıntı (`quote`)**: Başına `\n> ` ekler.
* **Tablo (`table`)**: Otomatik olarak aşağıdaki şablonu yerleştirir:
  ```markdown
  | Başlık 1 | Başlık 2 |
  | --- | --- |
  | Hücre 1 | Hücre 2 |
  ```

---

## 👁️ 5. Canlı Önizleme Toolbarı (Sağ Panel)

Zengin önizleme ve çıktı alma fonksiyonlarını yöneten araçlardır.

* **⌨️ Klavye Kısayolları**: Uygulama içindeki tüm kısayolların listelendiği zengin HTML modal penceresini açar.
* **ToC (Table of Contents)**: Sağ panelin sağ tarafında animasyonlu bir **İçindekiler Tablosu** paneli açar. Sayfadaki `H1` ile `H6` arasındaki başlıkları hiyerarşik girintilerle listeler. Her bir başlığa tıklandığında önizleme panelinde ilgili başlığa pürüzsüz kaydırma (`scrollIntoView({ behavior: 'smooth' })`) gerçekleştirir.
* **Kopyala**: Sağ panelin çalışma moduna göre (HTML veya WYSIWYG) ham HTML kodunu veya çözümlenmiş metni tek tıkla panoya (`navigator.clipboard.writeText`) kopyalar. Can sıkıcı tarayıcı uyarıları yerine premium mikro-animasyonlar ile kopyalama durumunu bildirir.
* **İndir**: Aktif dosyanın ismini baz alarak (örn: `welcome.html`), zengin biçimlendirilmiş HTML çıktısını tarayıcı üzerinden dosya olarak indirir.

---

## 📂 6. Sanal Dosya Ağacı ve Sağ Tık Menüsü (VFS & Context Menu)

Kenar çubuğunda (sidebar) bulunan dosya ağacı, sürükle-bırak desteği ve özel sağ tık menüsü ile masaüstü dosya yöneticisi deneyimi sunar.

### A. Üst Butonlar:
* **Yeni Dosya (`+📄`)**: Aktif klasör seçiliyse onun içine, değilse Root dizinine yeni bir `.md` dosyası ekler.
* **Yeni Klasör (`+📁`)**: Yeni bir sanal klasör oluşturur.
* **Projeyi İndir (İndir İkonu)**: Tüm sanal dosya ağacını tek bir `.json` dosyası olarak paketleyip bilgisayarınıza yedekler.
* **Projeyi Yükle (Yükle İkonu)**: Daha önce yedeklenmiş `.json` çalışma alanı dosyasını sisteme geri yükler.
* **Çalışma Alanını Sıfırla (Süpürge İkonu 🧹 / `confirmClearWorkspace`)**: Tüm sanal dosya sistemini sıfırlar ve temiz bir başlangıç dosyası (`welcome.md`) yükler. Yanlışlıkla silmeleri önlemek için şık bir onay modalı ile çalışır.

### Fare Davranışı:
* **Tıklama**: Dosyayı açar ve sekme çubuğuna ekler (mobilde dosya çekmecesini de kapatır).
* **Çift tıklama**: Yeniden adlandırma penceresini açar.
* **Sürükle-bırak**: Dosya veya klasörü hedef klasöre taşır.

### B. Sağ Tık (Context Menu) Fonksiyonları:
Dosya ağacındaki herhangi bir öğeye sağ tıklandığında tarayıcının varsayılan menüsü engellenir ve özelleştirilmiş şık bir menü açılır:

1. **Yeniden Adlandır (`fa-edit`)**: Dosya veya klasörün adını değiştirir. Eğer hedef klasörde aynı isimde başka bir öğe varsa, isim sonuna otomatik olarak çakışma engelleyici numara enjekte eder (Örn: `notlar_1.md`).
2. **Kes (`fa-cut`)**: Seçili öğeyi keser ve panoya kopyalar. Görsel olarak kesilen dosya yarı şeffaf hale gelir.
3. **Buraya Yapıştır (`fa-paste`)**: (Yalnızca Klasörlerde Aktiftir) Kesilmiş olan öğeyi hedef klasörün altına taşır. Döngüsel taşımaları (bir klasörü kendi alt klasörünün içine taşımak gibi) algoritma seviyesinde engeller.
4. **Sil (`fa-trash-alt`)**: Klasör ise altındaki tüm dosyalarla birlikte, dosya ise doğrudan siler. Silme işlemi öncesinde kullanıcıdan asenkron onay penceresiyle teyit alır.

---

## 🔍 7. Gelişmiş Bul ve Değiştir (Find & Replace)

`Ctrl + F` veya `Ctrl + H` ile tetiklenen panel, metin içerisinde gerçek zamanlı arama, eşleşme sayımı ve toplu değişim sağlar.

* **Bul Girişi (`#findInput`)**: Yazılan karakterleri anlık olarak aktif dosyanın Markdown metninde arar. Arama, sayım ve değiştirme **büyük/küçük harf duyarsızdır** (`NASA.Gov` yazınca `nasa.gov` da bulunur). Aranan metindeki `(`, `[`, `*`, `+`, `?` gibi özel karakterler düz metin olarak aranır.
* **Maç Sayacı (`#findCount`)**: Metin içinde kaç eşleşme olduğunu ve şu an kaçıncısının seçili olduğunu gösterir (`Aktif / Toplam Eşleşme` formatında, örn: `3/14`).
* **Önizlemede Vurgulama**: En az 2 karakterlik aramada arama yapılan metin, sağ önizleme panelinde sarı renkli arka planla (`.search-highlight`) vurgulanır. Aktif seçili olan eşleşme ise turuncu arka plan rengiyle (`.search-highlight-active`) işaretlenir ve otomatik olarak ekranın ortasına kaydırılır.
* **Sonraki (`findNext`) / Önceki (`findPrev`)**: Eşleşmeler arasında ileri-geri dolaşmayı sağlar.
* **Değiştir (`replaceNext`)**: Sadece o an seçili olan aktif eşleşmeyi yeni değerle değiştirir.
* **Hepsini Değiştir (`replaceAll`)**: Metindeki tüm eşleşmeleri tek tıkla yeni değerle değiştirir.

---

## ⌨️ 8. Klavye Kısayolları Tablosu

Uygulama içindeki verimliliğinizi maksimuma çıkarmak için tanımlanmış yerleşik klavye kısayolları listesi:

| Kısayol | İşlev |
| :--- | :--- |
| <kbd>Ctrl</kbd> + <kbd>S</kbd> | Çalışma Alanını JSON Olarak Yedekle (Export) |
| <kbd>Ctrl</kbd> + <kbd>B</kbd> | Seçili Metni Kalın Yap |
| <kbd>Ctrl</kbd> + <kbd>I</kbd> | Seçili Metni İtalik Yap |
| <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>H</kbd> | H1 Başlığı Ekle |
| <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>K</kbd> | Kod Bloğu Ekle |
| <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>U</kbd> | Sırasız Liste Ekle |
| <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>O</kbd> | Sıralı Liste Ekle |
| <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Q</kbd> | Blok Alıntı (Blockquote) Ekle |
| <kbd>Alt</kbd> + <kbd>T</kbd> | Markdown Tablo Şablonu Enjekte Et |
| <kbd>Ctrl</kbd> + <kbd>F</kbd> | Bul Panelini Aç |
| <kbd>Ctrl</kbd> + <kbd>H</kbd> | Bul ve Değiştir Panelini Aç |
| <kbd>Ctrl</kbd> + <kbd>Enter</kbd> | **AI Gözcü:** Gizli AI Filigranlarını Kazı |

---

## 🛠️ 9. Gelişmiş Editör İyileştirmeleri (Sözdizimi ve Normalizasyon)

Uygulama, yazım ve okuma deneyimini en üst seviyeye çıkarmak için modern rendering ve biçimlendirme optimizasyonları barındırır:

### A. Prism.js ile Ultra-Performanslı Sözdizimi Vurgulama
Dinamik içerik güncellemelerinde (`innerHTML` değişimleri) Prism'in tüm sayfayı baştan taraması (`Prism.highlightAll()`) yerine, sadece güncellenen aktif panellerin altında tarama yapan `Prism.highlightAllUnder(container)` metodu entegre edilmiştir. Bu sayede büyük dosyalarda bile kasma veya donma olmadan gerçek zamanlı kod renklendirmesi sağlanır.

### B. Enter / Yeni Satır Normalizasyonu
* **Marked.js GFM Breaks Yapılandırması**: Markdown render sürecinde tek satır atlamalarının (`\n`) tarayıcıda boşluk yerine düzgün bir `<br>` satır sonu olarak render edilmesi için `marked.setOptions({ breaks: true, gfm: true })` yapılandırması eklenmiştir.
* **WYSIWYG `<p>` Paragraf Standardizasyonu**: Zengin metin (`contenteditable`) alanında her Enter tuşuna basıldığında tarayıcılar arası (Chrome, Firefox, Edge vb.) farklılıkları ortadan kaldırarak tutarlı bir şekilde `<p>` paragraf bloğu üretilmesi için `defaultParagraphSeparator` motor düzeyinde `'p'` olarak ayarlanmıştır.

---

## 📊 10. Durum Çubukları (Status Bars)

Her iki panelin altında gerçek zamanlı bilgi akışı sağlayan durum barları bulunur:

* **Sol Panel Durum Barı**: Aktif dosyadaki toplam **Satır Sayısı**, toplam **Kelime Sayısı** ve ham boyutunu (**Bytes**) anlık hesaplayarak gösterir. **Sürüm Geçmişi** düğmesi de burada bulunur (bkz. Bölüm 13).
* **Sağ Panel Durum Barı**: DOM Senkronizasyonunun kararlılığını bildirir ve hangi çıktı modunun (`RENDERED CONTENT` / `RAW HTML` vb.) aktif olduğunu gösterir.

---

## 🗂️ 11. Sekmeler (Tabs)

Editörün üstündeki sekme çubuğu birden fazla dosyayı aynı anda açık tutar.

* **Açma**: Dosya ağacında bir dosyaya tıklamak onu sekmeye ekler ve aktif yapar.
* **Geçiş**: Sekmeye tıklamak o dosyayı yükler.
* **Kapatma**: Sekmedeki `x` ikonu sekmeyi kapatır. Aktif sekme kapatılırsa son açık sekme aktif olur. Hiç sekme kalmazsa editör boşalır.
* **Hatırlama**: Açık sekmeler ve aktif sekme çalışma alanı durumuyla birlikte `localStorage` içinde saklanır, sayfa yenilense de korunur.
* **Simge**: `.html` dosyaları kod simgesi, diğerleri Markdown simgesi taşır.

---

## 🖼️ 12. Görsel Sürükle-Bırak ve Yapıştırma

Sol paneldeki Markdown/HTML metin alanına veya WYSIWYG alanına görsel dosyası sürükleyebilir ya da panodan yapıştırabilirsiniz.

* Görsel **Base64** olarak okunur ve metne gömülür, harici bir dosya oluşturulmaz.
* Markdown modunda `![dosya-adı](data:image/...)`, HTML modunda `<img>` etiketi, WYSIWYG modunda doğrudan görsel öğesi eklenir.
* Gömülen görsel dosya boyutunu büyütür. Çok sayıda büyük görsel `localStorage` kotasını doldurabilir.

---

## ⏪ 13. Sürüm Geçmişi (Otomatik Anlık Görüntüler)

Sol panelin alt çubuğundaki **Sürüm Geçmişi** düğmesi, aktif dosyanın otomatik kaydedilmiş sürümlerini içeren paneli açar.

* **Otomatik kayıt**: Yazmayı bıraktıktan yaklaşık 1,5 saniye sonra dosyanın anlık görüntüsü alınır. Boş içerik veya son sürümle birebir aynı içerik kaydedilmez.
* **Sınır**: Her dosya için en fazla **10** sürüm tutulur, yenisi eklendikçe en eskisi silinir.
* **Kart bilgisi**: Her kartta göreli zaman ("2 dk önce"), saat ve içerikten kısa bir önizleme bulunur.
* **Geri dönüş**: **Bu Sürüme Dön** düğmesi o sürümü yükler. Geri dönmeden önce mevcut içerik de bir sürüm olarak saklanır, böylece geri dönüş de geri alınabilir.
* **Depolama**: Sürümler dosya başına `aista_snapshots_<dosya-id>` anahtarıyla `localStorage` içinde tutulur. Çalışma alanı yedeğine (`.json`) dahil değildir.

---

## 📱 14. Mobil Uyum

Ekran genişliği **767 piksel ve altına** düştüğünde mobil düzen devreye girer.

* **Tek panel**: Aynı anda yalnızca editör veya önizleme görünür. Sağ altta sabit duran yuvarlak düğme ikisi arasında geçiş yapar (göz simgesi önizlemeye, kalem simgesi editöre geçirir). Seçim kaydedilir.
* **Dosya çekmecesi**: Hamburger düğmesi dosya ağacını soldan açılan bir çekmece olarak açar. Dosya seçilince veya karartma alanına tıklanınca kapanır.
* **Araçlar (⋯) menüsü**: Yer kazanmak için yazı boyutu, harf dönüşümü ve temizlik işlemleri tek bir menüde toplanır.
* **Dokunmatik menüler**: Açılır menüler fare üzerine gelmek yerine dokunarak açılıp kapanır.
* Pencere boyutu değiştiğinde düzen kısa bir gecikmeyle (150 ms) yeniden uygulanır, masaüstüne dönüldüğünde çekmece kapanır ve seçili görünüm modu geri gelir.
