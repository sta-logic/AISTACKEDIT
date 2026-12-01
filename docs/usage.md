# 🚀 AISTACKEDIT v3.0 Adım Adım Kullanım Kılavuzu

Bu rehber, **AISTACKEDIT v3.0** uygulaması üzerinde dosyalarınızı nasıl düzenleyeceğinizi, sanal dosya sistemini nasıl yöneteceğinizi ve gelişmiş araçları kullanarak verimliliğinizi nasıl artıracağınızı adım adım açıklamaktadır.

---

## 📂 1. Sanal Dosya Sistemi (VFS) Kullanımı

Uygulamanın kenar çubuğunda yer alan **Dosya Ağacı** paneli, tarayıcınızın yerel depolama alanında (`localStorage`) çalışan sanal bir klasör yapısı sunar.

### A. Yeni Dosya ve Klasör Oluşturma
1. Sol kenar çubuğunun üstündeki `+📄` (Yeni Dosya) veya `+📁` (Yeni Klasör) butonlarına tıklayın.
2. Ekranda beliren modern diyalog kutusuna istediğiniz ismi girin (Örn: `rapor.md` veya `Proje Taslakları`).
3. **Onayla** butonuna tıklayın. Yeni oluşturulan öğeniz anında dosya ağacında belirecektir.
4. *İpucu:* Eğer dosya ağacında aktif bir klasör seçiliyse, yeni oluşturduğunuz dosya veya klasör otomatik olarak o klasörün içine yerleştirilir. Hiçbir şey seçili değilse Root (Kök) dizine eklenir.

### B. Sürükle - Bırak (Drag & Drop) ile Klasörleme
Dosya ve klasörlerinizi hiyerarşik olarak düzenlemek son derece kolaydır:
1. Taşımak istediğiniz dosya veya klasörün üzerine farenizle tıklayın ve basılı tutun.
2. Taşımak istediğiniz hedef klasörün üzerine sürükleyin. Sürükleme esnasında hedef klasör hafif mavi renkle vurgulanacaktır.
3. Fareyi bırakın (Drop). Dosya veya klasör anında yeni konumuna taşınacak ve arayüz güncellenecektir.
4. *Güvenlik Önlemi:* Sistem, bir klasörü kendi alt klasörünün içine taşımak gibi hatalı/döngüsel işlemleri otomatik olarak engeller.

### C. Yeniden Adlandırma, Kesme ve Silme (Sağ Tık Menüsü)
Dosya ağacındaki herhangi bir öğeye sağ tıklayarak özel fonksiyonlara erişebilirsiniz:
* **Yeniden Adlandırma (Çift Tıklama / Sağ Tık):** Dosyaya çift tıklayarak veya sağ tıklayıp "Yeniden Adlandır"ı seçerek adını saniyeler içinde değiştirebilirsiniz. Aynı isimde dosya çakışması varsa sistem ismin sonuna otomatik numara ekler.
* **Kes & Yapıştır:** Sağ tıklayıp **Kes** dedikten sonra, hedef bir klasöre sağ tıklayıp **Buraya Yapıştır** diyerek öğeyi taşıyabilirsiniz. Kesilen öğe yapıştırılana kadar şeffaf görünür.
* **Dosya/Klasör Silme:** Sağ tıklayıp **Sil** seçeneğini seçin. Yanlışlıkla silmeleri önlemek için açılan onay diyalogunda onay verdikten sonra öğe kalıcı olarak silinecektir.

---

## 💾 2. Çalışma Alanı Yedekleme ve Geri Yükleme (Export & Import)

AISTACKEDIT, verilerinizi kaybetmemeniz için iki farklı yedekleme yöntemi sunar.

### A. Projeyi Komple Yedekleme (Dışa Aktar)
Tüm dosya ağacınızı, klasör yapınızı ve ayarlarınızı tek bir dosya olarak bilgisayarınıza indirebilirsiniz:
1. Sol kenar çubuğunun üstündeki **Projeyi İndir** (Aşağı Ok 📥) butonuna tıklayın veya klavyenizden `Ctrl + S` kısayolunu kullanın.
2. Tarayıcınız, o günün tarihiyle etiketlenmiş `aista-workspace-YYYY-MM-DD.json` isimli bir dosyayı otomatik olarak bilgisayarınıza indirecektir.

### B. Yedek Dosyasını Geri Yükleme (İçe Aktar)
Bilgisayarınızdaki bir yedek dosyasını uygulamaya yükleyerek kaldığınız yerden devam edebilirsiniz:
1. Sol kenar çubuğunun üstündeki **Projeyi Yükle** (Yukarı Ok 📤) butonuna tıklayın.
2. Bilgisayarınızdan daha önce indirdiğiniz `.json` formatındaki yedek dosyasını seçin.
3. Dosya başarıyla yüklendiğinde "Proje başarıyla yüklendi!" uyarısı belirecek ve tüm dosya ağacınız anında geri gelecektir.
4. *Uyarı:* İçe aktarma işlemi tarayıcıdaki mevcut sanal dosyaları temizler ve yerine yedek dosyasındaki yapıyı kurar. Bu nedenle yükleme yapmadan önce mevcut projenizin yedeğini almanız önerilir.

### C. Çalışma Alanını Sıfırlama (Reset Workspace)
Tüm sanal dosya ağacını ve klasörlerinizi tek bir tıklamayla tamamen sıfırlayıp temiz bir başlangıç yapabilirsiniz:
1. Sol kenar çubuğunun üstünde, yükle butonunun hemen yanında bulunan kırmızı renkli **Süpürge (🧹)** ikonuna tıklayın.
2. Karşınıza şık bir güvenlik onay modalı gelecektir: *"Çalışma alanındaki tüm dosya ve klasörler silinecektir. Bu işlem geri alınamaz! Devam etmek istiyor musunuz?"*
3. **Onayla** seçeneğine tıkladığınızda tüm sanal dosyalarınız temizlenir ve sistem başlangıçtaki temiz `welcome.md` dosyasını oluşturarak çalışma alanını sıfırlar.

---

## 👁️ 3. Farklı Görünüm Modları ile Çalışma

Üst barda yer alan görünüm butonları ile çalışma alanınızı o anki ihtiyacınıza göre düzenleyebilirsiniz:

1. **İkili Ekran Modu (Split View - Varsayılan):** Sol tarafta kod yazarken, sağ tarafta eş zamanlı olarak zengin önizlemeyi veya ham HTML çıktısını görebilirsiniz. Editörler için en ideal çalışma modudur.
2. **Odak Modu (Focus Mode):** Sağ paneli tamamen gizler ve kenar çubuğunu kapatır. Sadece yazdığınız metne odaklanmanızı sağlayan temiz, dikkati dağıtmayan (distraction-free) bir yazım alanı sunar.
3. **Okuma Modu (Reading Mode):** Sol düzenleme panelini gizler ve sadece sağdaki biçimlendirilmiş nihai çıktıyı gösterir. Hazırladığınız dokümanları sunmak veya rahatça okumak için mükemmeldir.

---

## ✍️ 4. Markdown Biçimlendirme ve Çıktı Alma

### A. Hızlı Formatlama Araçları
Metninizi biçimlendirmek için sol panel üstündeki kısayol butonlarını veya klavye kısayollarını kullanabilirsiniz. Örneğin:
* Bir kelimeyi kalın yapmak için kelimeyi seçip sol panelin araç çubuğundaki **B** ikonuna tıklayın veya `Ctrl + B` yapın. Metniniz otomatik olarak `**kelime**` haline gelecektir.
* Düzenleyici altında yer alan gerçek zamanlı **Metrik Sayacı** sayesinde dosyanızın kaç satır, kaç kelime ve kaç byte olduğunu anlık olarak takip edebilirsiniz.

### B. İçindekiler Tablosu (ToC) Aktif Etme
Uzun dokümanlarda başlıklar arasında kaybolmamak için:
1. Sağ üstteki **ToC** butonuna tıklayın.
2. Sağ panelin sağında, dokümanınızdaki `H1, H2, H3` başlıklarından otomatik üretilen dinamik bir indeks menüsü açılacaktır.
3. Bu menüdeki herhangi bir başlığa tıkladığınızda, ekran pürüzsüz bir animasyonla doğrudan o başlığın bulunduğu paragrafa kayacaktır.

### C. Panoya Kopyalama ve HTML Çıktısı Alma
* **Kopyala:** Sağ üstteki **Kopyala** butonuna tıkladığınızda, sağ panelde o an ne görüyorsanız (Zengin metin veya ham HTML kodu) anında bilgisayarınızın panosuna kopyalanır.
* **İndir:** Sağ üstteki **İndir** butonuna tıklayarak, sağ paneldeki içeriği `.html` dosyası olarak bilgisayarınıza indirebilirsiniz. Dosya yalnızca içeriğin HTML kodunu taşır, uygulamanın tema stillerini içermez.

---

## 🌟 5. Profesyonel İpuçları ve Gelişmiş Özellikler

### A. AI Gözcü ile AI İzlerini Bulma ve Temizleme
1. Metni kopyalayıp sol düzenleme alanına yapıştırın (sol panel **Markdown Kaynak** modunda olmalı).
2. Metinde AI izi varsa, üst çubuktaki uyarı ikonu kırmızı yanıp söner ve yanında iz sayısı görünür. İkonun üzerine geldiğinizde hangi izden kaç adet olduğu ve hangi satırlarda bulunduğu listelenir.
3. İkona tıklayın: sıradaki iz sol panelde seçilir ve ekranın görünür alanına kaydırılır. Tekrar tıkladıkça sıradaki ize geçilir, sondan sonra başa dönülür.
4. İsterseniz seçili izi elle silin veya düzeltin. Değiştirdiğiniz her şey anında yeniden taranır.
5. Hepsini birden silmek için **Temizle** menüsünden **AI İzlerini Temizle**'yi seçin veya `Ctrl + Enter` kısayolunu kullanın, açılan onay penceresini onaylayın. Bulunan tüm izler kalıcı olarak silinir.
6. Düz tire ile yazılan `---` ayracı AI izi sayılmaz ve silinmez. Uzun tireler (`—`, `–`) ise iz olarak işaretlenir.

> [!NOTE]
> Sol panel **HTML Kodu** veya **WYSIWYG** modundayken ikon yine iz sayısını gösterir, ancak izlere gitmek için panelin **Markdown Kaynak** moduna alınması gerekir. Sağ panel yalnızca önizleme görevi görür, izler orada işaretlenmez.

### B. Gelişmiş Bul & Değiştir Kullanımı
1. `Ctrl + F` (Bul) veya `Ctrl + H` (Bul ve Değiştir) kısayolu ile arama panelini açın.
2. Aramak istediğiniz kelimeyi yazın (arama büyük/küçük harf duyarsızdır). En az 2 karakter yazdığınızda sağ önizleme panelinde eşleşen kelimeler sarı renkle vurgulanır.
3. Yön butonlarını (yukarı/aşağı ok) kullanarak eşleşmeler arasında gezinin. Aktif eşleşme turuncu renkle işaretlenecek ve ekran o kelimeye odaklanacaktır.
4. Değiştirmek istediğiniz yeni kelimeyi yazıp **Değiştir** veya **Hepsini Değiştir** butonlarıyla toplu güncelleme yapın.

### C. Harf Düzeni ve Boşluk Temizliği ile Metin Standardizasyonu
Farklı kaynaklardan derlenen dağınık metinleri profesyonel bir yayına hazırlamak için:
1. Üst bardaki **Harf** menüsünden **Cümle Düzeni**'ni seçerek tüm cümle başlarının otomatik olarak büyük harfle başlamasını sağlayın.
2. Üst bardaki **Temizle** menüsünden **Hepsini Temizle**'ye tıklayarak; satır başlarındaki boşlukları kırpın, kelimeler arasındaki çift boşlukları teke indirin ve paragraflar arasındaki gereksiz 4-5 satırlık devasa boşlukları 1 boş satıra daraltın.
3. Saniyeler içinde tamamen standardize edilmiş, pürüzsüz bir dokümana sahip olun!

---

## 🗂️ 6. Sekmeler, Sürüm Geçmişi ve Görseller

### A. Sekmelerle Çalışma
1. Dosya ağacında bir dosyaya tıklayın, dosya editörün üstündeki sekme çubuğuna eklenir.
2. Sekmeler arasında tıklayarak geçiş yapın. Aktif sekme vurgulanır.
3. Sekmeyi kapatmak için üzerindeki `x` ikonunu kullanın.
4. Açık sekmeler tarayıcıyı kapatıp açsanız da hatırlanır.

### B. Eski Sürüme Dönme
1. Sol panelin alt çubuğundaki **Sürüm Geçmişi** düğmesine tıklayın.
2. Açılan panelde dosyanın otomatik kaydedilmiş son 10 sürümü listelenir. Yazmayı bıraktıktan yaklaşık 1,5 saniye sonra yeni bir sürüm eklenir.
3. Dönmek istediğiniz kartta **Bu Sürüme Dön**'e tıklayın. Mevcut içeriğiniz de sürüm olarak saklanır, böylece dönüşü geri alabilirsiniz.

### C. Görsel Ekleme
1. Bir görsel dosyasını sol paneldeki yazı alanına sürükleyip bırakın veya panodaki görseli yapıştırın (`Ctrl + V`).
2. Görsel Base64 olarak imlecin bulunduğu yere gömülür.
3. Çok büyük görseller dosya boyutunu ve tarayıcı depolamasını hızla doldurabilir, mümkünse küçültülmüş görseller kullanın.

---

## 📱 7. Mobil Cihazlarda Kullanım

Ekran genişliği 767 piksel ve altındayken:
1. Aynı anda tek panel görünür. Sağ alttaki yuvarlak düğme editör ile önizleme arasında geçiş yapar.
2. Sol üstteki hamburger düğmesi dosya ağacını açar, bir dosya seçince çekmece kapanır.
3. Sağ üstteki **⋯ Araçlar** menüsü yazı boyutu, harf dönüşümü ve temizlik işlemlerini toplar.
