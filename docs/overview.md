# 🏛️ AISTACKEDIT v3.0 Mimari ve Genel Bakış

Bu belge, **AISTACKEDIT v3.0** metin düzenleme platformunun teknik mimarisini, veri akışını, durum yönetimini ve iç modüllerinin çalışma prensiplerini detaylı bir şekilde açıklar.

---

## 🏗️ Genel Sistem Mimarisi

Uygulama, **Modüler Vanilla JS** prensiplerine göre tasarlanmıştır. Herhangi bir ağır framework yükü taşımayan bu yapı, tarayıcının yerel DOM API'leri ile doğrudan etkileşime girerek olağanüstü yüksek bir hız ve düşük bellek tüketimi sunar.

Aşağıdaki Mermaid diyagramı, uygulamanın çekirdek modülleri arasındaki bağımlılık ilişkilerini ve etkileşim yapısını göstermektedir:

```mermaid
graph TD
    HTML[index.html] -->|UI İskeleti & DOM Yapısı| style[css/style.css]
    HTML -->|Yükler| JS_Files(js/*.js)

    subgraph Modüller
        vfs[js/vfs.js - VirtualFileSystem]
        state[js/state.js - State Management]
        sync[js/sync-engine.js - SyncEngine & Formatting]
        ui[js/ui-controllers.js - UI Controllers & Theme]
        tree[js/file-tree.js - File Tree & Context Menu]
        ai[js/ai-detector.js - AI Watermark Cleaner]
        utils[js/text-utils.js - Text Formatting & Metrics]
        find[js/find-replace.js - Find & Replace Engine]
        modal[js/modal.js - Custom Modals]
        next[js/next-features.js - Tabs, Images, Snapshots, Mobile]
        app[js/app.js - Shortcuts & Boot]
    end

    app -->|Bootstrap / boot| state
    app -->|Klavye Kısayolları| sync
    app -->|Klavye Kısayolları| ai

    state -->|vfs Örneği Barındırır| vfs
    state -->|Bilinçli Kaydetme / saveState| LocalStorage[(Browser LocalStorage)]

    tree -->|Ağaç Çizer & Sürükle Bırak| vfs
    tree -->|Context Menu Olayları| modal

    sync -->|Markdown Ayrıştırma| Marked[Marked.js]
    sync -->|HTML'den Markdown'a| Turndown[Turndown.js]
    sync -->|Kaydetmeyi Tetikler| state
    sync -->|Ölçümleri Günceller| utils
    sync -->|AI İzlerini Tarar| ai
    sync -->|Otomatik Kayıt Tetikler| next
    next -->|Sekme & Düzen Durumu| state
    next -->|Sürümler| LocalStorage

    ui -->|Tema & Görünüm Durumu| state
    ui -->|Sözdizimi Renklendirme| Prism[Prism.js]

    find -->|Arama & Vurgulama| sync
```

---

## 💾 Sanal Dosya Sistemi (VFS) Şeması

AISTACKEDIT v3.0 içindeki dosyalar ve klasörler diskte değil, tarayıcı belleğindeki bir sanal dosya sisteminde (`VirtualFileSystem`) saklanır.

### 1. Bellekteki Temsil (VFS Node Map)
VFS içerisindeki her bir dosya veya klasör birer düğüm (node) olarak `Map` veri yapısında tutulur. Anahtar değer düğümün benzersiz `id` bilgisidir:

* **Dosya Düğümü Şeması**:
  ```json
  {
    "id": "file_1719428500123",
    "name": "makale.md",
    "type": "file",
    "parentId": "folder_1719428400456",
    "content": "# Makale Başlığı\n\nİçerik buraya yazılır..."
  }
  ```
* **Klasör Düğümü Şeması**:
  ```json
  {
    "id": "folder_1719428400456",
    "name": "Belgeler",
    "type": "folder",
    "parentId": "root",
    "children": ["file_1719428500123"],
    "isOpen": true
  }
  ```

### 2. LocalStorage Sürümleme ve Paket Şeması
Tüm sanal dosya sistemi ve kullanıcı arayüzü ayarları (`state`) tek bir JSON nesnesi halinde paketlenerek `localStorage` üzerinde `aista_vfs_state` anahtarında saklanır. Sürüm geçmişi ise her dosya için ayrı bir `aista_snapshots_<dosya-id>` anahtarında tutulur. 

**Kayıt Şeması Örneği**:
```json
{
  "vfs": [
    {
      "id": "root",
      "name": "Root",
      "type": "folder",
      "parentId": null,
      "children": ["file_welcome", "folder_1719428400456"],
      "isOpen": true
    },
    {
      "id": "file_welcome",
      "name": "welcome.md",
      "type": "file",
      "parentId": "root",
      "content": "..."
    },
    {
      "id": "folder_1719428400456",
      "name": "Belgeler",
      "type": "folder",
      "parentId": "root",
      "children": [],
      "isOpen": true
    }
  ],
  "state": {
    "isSidebarCollapsed": false,
    "theme": "dark",
    "viewMode": "split",
    "clipboardItem": null,
    "fontSize": 14,
    "isSyncScrollEnabled": true,
    "openTabs": ["file_welcome"],
    "activeTabId": "file_welcome",
    "mobileActivePanel": "editor"
  }
}
```

---

## 🎛️ Çift Yönlü Senkronizasyon Matrisi (Sync Engine)

Uygulamanın kalbini oluşturan `sync-engine.js`, Sol ve Sağ paneller arasındaki veri akışını yönetir. Her panel kendi içinde üç farklı modda çalışabilir:
1. **Markdown Kaynak (markdown)**: Ham markdown kodu (`<textarea>`).
2. **HTML Kodu (html)**: Dönüştürülmüş ham HTML kodu (`<textarea>`).
3. **WYSIWYG Editör / Canlı Önizleme (wysiwyg)**: Görsel olarak zengin, düzenlenebilir veya salt okunur alan (`contenteditable="true"` `<div class="prose">`).

### Dönüşüm Akış Diyagramı

Bir panel üzerinde girdi yapıldığında, `syncEngine(sourceSide)` tetiklenir ve aşağıdaki mantıksal yol izlenir:

```mermaid
flowchart TD
    Input[Panel Üzerinde Yazım / Girdi Olayı] -->|Hangi panelden geldi?| Source{sourceSide}
    
    Source -->|left| LeftSource{Sol Panel Türü}
    Source -->|right| RightSource{Sağ Panel Türü}

    LeftSource -->|Markdown| L_MD[Girdi: Markdown] -->|marked.parse| L_MD_HTML[Sonuç: HTML]
    LeftSource -->|WYSIWYG| L_WY[Girdi: HTML] -->|TurndownService| L_WY_MD[Sonuç: Markdown]
    LeftSource -->|HTML| L_HT[Girdi: HTML] -->|TurndownService| L_HT_MD[Sonuç: Markdown]

    RightSource -->|Markdown| R_MD[Girdi: Markdown] -->|marked.parse| R_MD_HTML[Sonuç: HTML]
    RightSource -->|WYSIWYG| R_WY[Girdi: HTML] -->|TurndownService| R_WY_MD[Sonuç: Markdown]
    RightSource -->|HTML| R_HT[Girdi: HTML] -->|TurndownService| R_HT_MD[Sonuç: Markdown]

    L_MD_HTML --> UpdateRight[Karşı Panel UI Güncellemesi]
    L_WY_MD --> UpdateRight
    L_HT_MD --> UpdateRight

    R_MD_HTML --> UpdateLeft[Karşı Panel UI Güncellemesi]
    R_WY_MD --> UpdateLeft
    R_HT_MD --> UpdateLeft

    UpdateRight --> Save[saveState]
    UpdateLeft --> Save

    Save --> Callbacks[Otomatik Kayıt, İstatistikleri Hesapla, AI İzlerini Tara, ToC Oluştur]
```

---

## 🔀 Senkron Kaydırma (Sync Scroll) Matematiksel Modeli

Kaydırma kilitliyken (Sync Scroll aktif), iki panel arasındaki scroll pozisyonunun eşitlenmesi basit piksel eşitliği ile yapılamaz. Çünkü bir taraftaki kaynak metnin yüksekliği ile diğer taraftaki zengin önizleme metninin yüksekliği (görseller, tablolar ve başlık boyutları nedeniyle) birbirinden farklıdır.

Bu farkı ortadan kaldırmak için **oran tabanlı orantısal hizalama** formülü kullanılır:

$$\text{Scroll Oranı} = \frac{\text{Kaynak scrollTop}}{\text{Kaynak scrollHeight} - \text{Kaynak clientHeight}}$$

$$\text{Hedef scrollTop} = \text{Scroll Oranı} \times (\text{Hedef scrollHeight} - \text{Hedef clientHeight})$$

### Algoritmanın Adımları (`handleScroll`):
1. Tetikleyici elemanın scroll pozisyonu (`scrollTop`) okunur.
2. Maksimum kaydırılabilir alan hesaplanır: `scrollHeight - clientHeight`.
3. Elemanın dikey kaydırma yüzdesi (`percentage`) elde edilir.
4. Hedef elemanın scrollTop değeri, bu yüzde ile hedef elemanın maksimum kaydırılabilir alanının çarpılmasıyla atanır.
5. Sonsuz scroll olay döngüsünü (scroll event loop waterfall) engellemek amacıyla `isScrolling` durum bayrağı (lock flag) kaldırılır ve `50ms` bir gecikme uygulanır.
---

## 🛡️ Gelişmiş Alt Sistem Algoritmaları

AISTACKEDIT v3.0, verimliliği ve veri güvenliğini artırmak için iki adet gelişmiş ve benzersiz algoritma mimarisi kullanır:

### 1. Güvenli Harf Düzeni Dönüşümü (Placeholder Sistemi)
Metnin tamamı BÜYÜK harf, küçük harf, Başlık Düzeni veya Cümle Düzeni'ne dönüştürüldüğünde, dökümandaki Markdown biçimlendirme kurallarının (linkler, kod blokları, satır içi kodlar, HTML etiketleri vb.) bozulması riski vardır. 

Sistem bunu engellemek için **Harf Kararlılık Koruması (Casing Stability Protection)** modelini çalıştırır:
1. **Düzenli İfadeler (Regex)** yardımıyla metindeki tüm kod blokları (`` ```...``` ``), satır içi kodlar (`` `code` ``), HTML etiketleri (`<...>`) ve Markdown link/görsel adresleri (`[label](url)`) tespit edilir.
2. Tespit edilen bu hassas alanlar dökümandan geçici olarak çıkartılır ve yerlerine benzersiz birer yer tutucu (placeholder) yerleştirilir.
3. **Kritik Kararlılık Tercihi**: Yer tutucu olarak `__PLACEHOLDER_0__` gibi standart alfabetik karakterler **kullanılmaz**. Çünkü büyük/küçük harf motoru bu yer tutucu kelimelerin de harflerini değiştirebilir (örn. `__placeholder_0__` veya `__Placeholder_0__`), bu da geri yerleştirme aşamasında regex eşleşmesini bozabilir. 
4. Bunun yerine, harf dönüşüm motorlarından tamamen muaf olan **Sadece Kontrol Karakterleri** (`\x01${index}\x01`) yer tutucu olarak enjekte edilir. Bu kontrol karakterleri ne küçük harfe ne de büyük harfe dönüştürülebilir, dolayısıyla %100 kararlıdır.
5. Harf dönüşüm algoritması (örneğin Türkçe Cümle Düzeni) temizlenmiş metne güvenle uygulanır.
6. Dönüşüm bittikten sonra yer tutucular (`\x010\x01` vb.) orijinal içerikleriyle birebir değiştirilerek döküman kusursuz bir biçimde yeniden birleştirilir.

### 2. AI İzi Tarama ve Gezinme Algoritması (ai-detector.js)
AI Gözcü, sağ paneldeki HTML'i değil, doğrudan sol panelin ham Markdown metnini kullanır. Böylece sayım, konum ve temizleme aynı kaynak üzerinde çalışır ve birbirinden sapmaz.

1. **Tarama (`scanForAIWatermarks`)**: Her senkronizasyondan sonra 25 desenin her biri için yeni bir `RegExp` oluşturulur (`g` bayrağının `lastIndex` durumunu paylaşmamak için) ve `matchAll` ile eşleşmeler sayılır. Her deseninin ilk 5 farklı satır numarası araç ipucuna yazılır.
2. **İz listesi (`collectAITraces`)**: Tüm desenlerin eşleşmeleri `{start, end, name}` olarak toplanır, başlangıç konumuna göre sıralanır ve üst üste binen eşleşmeler elenerek çakışmasız bir liste elde edilir.
3. **Gezinme (`handleAIGuardClick`)**: Metin alanındaki mevcut imleç veya seçimin sonundan (`selectionEnd`) sonraki ilk iz seçilir, yoksa listenin başına dönülür. Durum ayrıca saklanmaz, her tıklamada imleç konumu esas alınır.
4. **Kaydırma (`selectRangeInTextarea`)**: Bir `<textarea>` içinde bir karakterin dikey konumunu doğrudan ölçmek mümkün değildir. Bu yüzden aynı yazı tipi, genişlik ve satır sarma ayarlarına sahip, ekranda görünmeyen bir ayna `<div>` oluşturulur. Seçime kadar olan metin aynaya yazılır, sonuna bir işaret öğesi eklenir ve işaretin `offsetTop` değeri okunur. Metin alanı bu konumun üstte yaklaşık üçte bir noktasında kalacak şekilde kaydırılır. Ayna ölçüm sonrası silinir.
5. **Temizleme (`cleanAIWatermarks`)**: Onaydan sonra tüm desenler aktif dosyanın içeriğinden silinir, üst üste üç veya daha fazla boş satır iki satıra düşürülür ve `syncEngine('left')` ile iki panel yeniden senkronize edilir.

> [!NOTE]
> Düz tire (`-`) 3 veya daha fazla art arda gelse bile (`---` Markdown ayracı) AI izi olarak sayılmaz. Yalnızca uzun tire karakterleri (`—`, `–`, `―`) için ardışık eşleşme kuralı vardır.

---

## 🔐 Uygulama Başlatma (Bootstrap) Yaşam Döngüsü

Uygulama açıldığında veya tarayıcı yenilendiğinde, `js/app.js` içerisindeki `boot()` fonksiyonu sırasıyla şu adımları işletir:

1. **Marked.js Yapılandırması**: GFM satır sonu desteği için `breaks: true` ve `gfm: true` seçenekleri set edilir.
2. **WYSIWYG Enter Normalizasyonu**: Tarayıcılar arasında tutarlı `<p>` paragrafları oluşturmak için `defaultParagraphSeparator` 'p' olarak ayarlanır.
3. **Durum Yükleme (`loadState`)**: Tarayıcının `localStorage` alanındaki VFS yapısı ve kullanıcı tercihleri hafızaya geri yüklenir.
4. **Tema ve Stil Uygulama (`applyTheme`, `applyFontSize`)**: En son aktif olan renk teması (karanlık/aydınlık) ve font boyutu kullanıcı arayüzüne giydirilir.
5. **Görünüm Modu ve Panel Ayarları (`setViewMode`)**: Split, Focus veya Reading modlarından en son seçilmiş olanı aktif edilir.
6. **Dosya Ağacının Çizilmesi (`renderFileTree`)**: Sanal dosya sisteminin hiyerarşik yapısı sol kenar çubuğunda DOM olarak inşa edilir.
7. **Aktif Dosyanın Yüklenmesi (`loadActiveFile`)**: En son üzerinde çalışılan aktif dosya editör alanına yüklenerek `syncEngine` ilk çeviri tetiklemesi yapılır ve Prism.js kod blokları renklendirilir. Dosya aynı zamanda sekme çubuğuna eklenir.
8. **Ek Özellik Kurulumu (`DOMContentLoaded`)**: `next-features.js` sekme çubuğunu çizer, görsel sürükle-bırak ve yapıştırma dinleyicilerini kurar ve `applyLayout()` ile masaüstü/mobil panel düzenini uygular.

```mermaid
sequenceDiagram
    participant Tarayıcı
    
    Tarayıcı->>app.js: boot() çağrısı
    Note over app.js: marked breaks &<br/>defaultParagraphSeparator yapılandırılır.
    app.js->>state.js: loadState()
    Note over state.js: localStorage verisi çözümlenir<br/>ve vfs Map nesnesine aktarılır.
    app.js->>ui-controllers.js: applyTheme()
    Note over ui-controllers.js: 'dark' sınıfı html elementine eklenir/çıkarılır.
    app.js->>ui-controllers.js: applyFontSize()
    Note over ui-controllers.js: Font boyutu metin alanlarına uygulanır.
    app.js->>sync-engine.js: updateSyncScrollUI()
    Note over sync-engine.js: Kilit ikonu güncellenir.
    app.js->>ui-controllers.js: setViewMode(state.viewMode)
    Note over ui-controllers.js: Split / Focus / Reading panelleri ayarlanır.
    app.js->>file-tree.js: renderFileTree()
    Note over file-tree.js: VFS Root düğümünden başlanarak<br/>klasör yapısı DOM'a çizilir.
    app.js->>file-tree.js: loadActiveFile()
    Note over file-tree.js: Aktif dosya içeriği sol panele yüklenir<br/>ve syncEngine tetiklenir (Prism.js dahil).
    app.js->>Tarayıcı: Uygulama Kullanıma Hazır
```

Bu temiz ve sıralı yaşam döngüsü, tarayıcı kapatılsa bile kullanıcının en son kaldığı çalışma alanına ve ayarlara sıfır kayıpla geri dönmesini garanti eder.

---

## 🧩 Ek Özellik Motoru (next-features.js)

Sekmeler, görsel ekleme, sürüm geçmişi ve mobil düzen `js/next-features.js` içinde toplanmıştır.

### Sekmeler
`state.openTabs` açık dosya kimliklerini, `state.activeTabId` aktif sekmeyi tutar. `openTab`, `closeTab` ve `renderTabs` bu iki alanı yönetir, her değişiklikte `saveState()` çağrılır. Dosya ağacında bir dosyaya tıklamak `loadActiveFile()` üzerinden `openTab` çağırır.

### Görsel Sürükle-Bırak ve Yapıştırma
`setupMediaDragAndDrop` sol paneldeki metin alanına ve WYSIWYG alanına `dragover`, `drop` ve `paste` dinleyicileri bağlar. Görsel dosyaları `FileReader.readAsDataURL` ile Base64'e çevrilir ve moda göre Markdown (`![ad](data:...)`), HTML (`<img>`) veya DOM öğesi olarak eklenir.

### Sürüm Geçmişi
`syncEngine` her çalıştığında `triggerAutosave()` çağrılır. 1,5 saniyelik geciktirmeden (debounce) sonra `saveSnapshot()` içeriği `localStorage`'a `aista_snapshots_<dosya-id>` anahtarıyla `{content, timestamp}` listesi olarak yazar. Liste en yeni sürüm başta olacak şekilde en fazla 10 kayıt tutar. Boş içerik ve son sürümle aynı içerik atlanır. `restoreSnapshot(idx)` geri yüklemeden önce mevcut içeriği de bir sürüm olarak saklar.

### Mobil Düzen
`applyLayout()` panel görünürlüğünün **tek doğruluk kaynağıdır**. 767 piksel ve altında `state.mobileActivePanel` (`editor` | `preview`) belirler, üzerinde ise `state.viewMode` (`split` | `focus` | `reading`) uygulanır. `matchMedia` değişimi ve geciktirilmiş `resize` olayı bu fonksiyonu tetikler. Açılır menüler dokunmatik cihazlarda tıklamayla açılır (`.dropdown-container.open`), masaüstünde fare üzerine gelme davranışı CSS ile korunur.
