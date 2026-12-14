Agent Empire Reborn


v2 Güncellemesi:
- Görevler ekranı eklendi.
- Görev ödülleri: para + itibar.
- Kariyer akışı daha net oldu.
- İlk oyuncu, 3 oyuncu, ilk teklif, ilk sponsor, ofis yükseltme, personel alma, akademi oyuncusu ve 1M kasa hedefleri eklendi.
- Eski sağlam tek dosyalı yapı korundu.


v2.1 Büyük Güncelleme:
- Transfer dönemi mantığı eklendi: kış/yaz açık, diğer haftalar kapalı.
- Kulüp ilişkileri eklendi: iyi ilişki teklifleri güçlendirir, kötü pazarlık ilişkiyi düşürür.
- Finans ekranı eklendi: brüt gelir, gider, net gelir, ofis/personel/kredi maliyeti.
- Kredi sistemi eklendi: 250K ve 750K kredi, 26 hafta ödeme.
- Oyuncu talepleri eklendi: sözleşme, transfer, sponsor, oynama süresi, kariyer planı.
- Sakatlık ve yorgunluk sistemi eklendi.
- Oyuncu detay ekranına talep/sakatlık çözme butonları eklendi.
- Sponsor ve transfer mantığı sakatlık/transfer dönemi ile uyumlu hale getirildi.
- v2 kayıtlarını otomatik okuyan kayıt migrasyonu eklendi.
- Eski sistemler silinmedi, üzerine mantık katmanı eklendi.


v2.2 Dünya Derinliği + Takım Ekranları:
- Oyuncu NPC sayısı 4.284'ten 8.568'e çıkarıldı.
- Takımlar sekmesi eklendi.
- Dünya ekranındaki takım satırları artık tıklanabilir.
- Kulüp profili eklendi: ilişki, kadro sayısı, ortalama güç, ortalama yaş, toplam değer, ihtiyaçlar.
- Kulüple toplantı yapma ve transfer ihtiyacı öğrenme eklendi.
- Müşteri oyuncuyu belirli kulübe önerme ve teklif alma eklendi.
- Oyuncu kariyer geçmişi, kariyer istatistikleri ve transfer geçmişi eklendi.
- Temsil sözleşmesi derinleşti: 1 yıl/%6, 2 yıl/%8, 3 yıl/%11 seçenekleri.
- Ajans seviye sistemi eklendi.
- Teklif komisyonları oyuncunun komisyon oranına bağlandı.
- v2.1 kayıtları okunmaya çalışılır; kayıt sistemi bozulmasın diye eski anahtarlar korunur.
- Paketlenmeden önce JS syntax kontrolü yapılmıştır.


v2.3 Canlı Sezon + Oyuncu Detay Güncellemesi:
- Sezon sekmesi eklendi.
- Ana ekrana “Bugün Ne Yapmalısın?” aksiyon paneli eklendi.
- Oyuncuya tıklayınca çıkan detay ekranı büyüdü:
  - Son 5 maç formu
  - Sezon puanı
  - Gol/asist/dakika
  - Oyuncu mesajı
  - Transfer hazırlık skoru
  - Menajer tavsiyesi
  - Pazarlık notu
  - En uygun kulüpler ve oyuncuyu önerme
- Haftayı ilerletince müşteriler için maç simülasyonu yapılır.
- İyi/kötü maçlar oyuncu değerini, şöhretini ve mutluluğunu etkiler.
- v2.2 kayıtları okunmaya çalışılır.
- Paketlenmeden önce JS syntax kontrolü yapılmıştır.


v2.4 Yönetim Merkezi + Football Agent ilhamlı sistemler:
- Tasarım koyu/kompakt yönetim paneli tarzına çevrildi.
- Yatırım sekmesi eklendi.
- Şirket kurma ve şirket yükseltme eklendi.
- Kulüp hissesi alma eklendi.
- Kulüp hissesi ve şirketlerden pasif gelir eklendi.
- Kayıtlar ve ödüller sekmesi eklendi.
- Yılın oyuncusu, en iyi kaleci, gol yıldızı ödül kayıtları eklendi.
- Piyasa kayıtları: en değerli oyuncular, wonderkidler, ajans rekoru.
- Maç önizleme sistemi eklendi.
- Oyuncu detay ekranına maç önizleme bloğu eklendi.
- App Store’daki oyundan fikir olarak ilham alındı; tasarım ve sistemler birebir kopya değildir.
- Paketlenmeden önce JS syntax ve özellik testleri yapılmıştır.


v2.4.1 Hata Düzeltmeleri:
- Akademi oyuncuları kayıttan yeniden oluşturulur. Eski kayıtlarda eksik ad ve pozisyon için geçici etiketler gösterilir.
- Sponsor geliri anlaşma imzalandığında başlar. Peşin komisyon bir kez ödenir. Eski sponsor kaydı, imza mesajı doğrulanabiliyorsa korunur.
- Normal transferler açık dönemde tamamlanır. Kapalı dönemde imzalanan ön anlaşmalar pencerenin açılmasını bekler.
- Sezon değişiminde yaş ve sözleşme süreleri güncellenir. Sağlıklı ajans oyuncularının maçları haftalık simüle edilir.
- Aynı akademi oyuncusu iki kez bağlanamaz ve aynı hafta için ikinci ödül kaydı oluşmaz.


v2.5.2 Kariyer Dengesi:
- Oyuncu değeri ve yeni maaşlar piyasa sınırlarına bağlandı. Eski kayıtlardaki aşırı yüksek oyuncu değerleri ve imzasız teklifler yeni sınırlarla açılır.
- Şirket yükseltmeleri kademeli gelir sağlar. Kulüp hisseleri ve yeni sponsorluk gelirleri yeniden dengelendi.
- Transfer teklifleri 4 hafta, ön teklifler 6 hafta geçerlidir. Teklifler oyuncu bazında karşılaştırılır ve imzalı ön anlaşmanın planlanan haftası görünür.
- Kayıt kodu ve yerel yedek yüklemeden önce önizlenebilir. Son sağlam yerel kariyer, ana kayıt açılamazsa otomatik denenir.


v2.6.0 Oyuncu Kariyeri:
- Forma sözü, oyuncunun yeni kulüpte dört maçta en az 60 dakika oynamasıyla tamamlanır. Süre kaçırılırsa oyuncu açıklama ister ve rakip ajanslara yönelebilir.
- Transfer tekliflerinde ilk 11, rotasyon ve yedek rolleri; mevki rekabeti, maaş ve hedef uyumu ile birlikte gösterilir. Kabul edilen rol haftalık maç süresini belirler.
- Akademi oyuncuları için genç takım kiralaması, teknik/kondisyon/maç antrenmanı, dört haftalık raporlar ve ilk profesyonel sözleşmenin gereklilikleri eklendi.


v2.6.1 Lig Fikstürü ve Kulüp Kariyeri:
- Liglerde deplasmanlı fikstür, haftalık sonuçlar ve puan tablosu. Oyuncu önizlemesi ve maç kaydı aynı fikstürü kullanır.
- Form ve mevki rekabeti maç rolünü değiştirebilir. Başlangıç rolü transfer şartlarından gelir.
- Pazarlıkta role karşı maaş indirimi, 2/4 yıllık sözleşme ve 10 maçlık performans bonusu seçenekleri var.
- 21 yaş ve altındaki profesyonel oyuncular açık transfer döneminde 8, 12 veya 18 haftalığına A takıma kiralanabilir.
- Beş şirketin sportif ve ticari bonusları ilgili sistemlere uygulanır.


v2.6.2 Kulüp Yapay Zekâsı:
- 126 kulüp form, yorgunluk, sakatlık ve mevki uyumundan kadro kurar. İlk 11, maç dakikaları ve lig sonuçları üzerinde etkilidir.
- Kulüplerin farklı sezon hedefleri, maaş limitleri ve transfer bütçeleri vardır. Puan durumu ve mali duruma göre yaklaşımları değişir.
- Kulüpler özerk transfer, kiralama ve sözleşme kararı alır. Ajans oyuncularına gerekçeli teklifler ve uygun bütçede satın alma opsiyonlu kiralama gelir.
- Kulüp profilinde transfer öncelikleri, son kadro, finans ve son hareketler görünür. Önceki kariyerler mevcut kadrolarından yeni sisteme geçer.


v2.6.3 Uzun Kariyer:
- Her kulüpten sezonluk dört genç kadroya katılır. Yaş alan oyuncular geriler, emekliler arşivden görülebilir.
- Maçta en fazla beş değişiklik yapılır. Gol, asist, dakika, lig gol krallığı ve ödüller aynı maç simülasyonundan hesaplanır.
- Kulüp sözleşmeleri haftalık takip edilir. Son 26 haftada uyarı ve yenileme görüşmesi, bitişte serbest kalma ve bonservissiz imza.
- Kulüp yayın, sponsor, gişe ve sezon primleri alır. Mali durum ve lig sırası bütçe hedefini etkiler.
- Yerel kupalar ve lig sırasından katılımlı Avrupa Kupası eklendi. Son 15 sezonun puan tabloları, şampiyonları ve oyuncu istatistikleri arşivlenir.
- Ajans gündemi yaklaşan teklifler, vaatler, sözleşmeler ve son Scout raporlarını ana ekrana taşır.
- Uzun kariyerlerde ana kayıt ve yedek tarayıcıda kayıpsız sıkıştırılır. Dışa aktarılan kayıt kodu ve eski kayıt desteği korunur.


v2.6.4 Kulüp ve Dünya Yönetimi:
- Hisse alım satımı, çoğunluk hissesi veya seçimle kulüp yönetimi, sportif hedefler, diziliş, aktif transfer hedefleri ve satış listesi.
- Sportif direktör, antrenör, scout ve tesis koordinatörü. Stadyum, antrenman, analiz, ticari ve sağlık yatırımları ile otomatik tesis yenileme.
- Ayrılma bedeli ve sonraki satıştan pay. Oyuncu sponsorunda peşin, haftalık veya performanslı karşı teklif, yönetilen kulüpte sponsor seçimi.
- Türkiye ve İngiltere'de birinci ve ikinci kademeler, yükselme/düşme, dinamik lig itibarı ve çoklu mevki. Japonya, Güney Kore, Fas ve Mısır ligleri, toplam 16 lig ve 182 kulüp.
- Ayrı U21 lig tabloları, bölgesel Scout görevleri ve isteğe bağlı otomatik Scout/antrenman. Ajans kararı gerektiğinde duran dört haftalık hızlı ilerleme.
- Milli kadrolar, ülke/kıta turnuvaları ve Dünya Kupası. Federasyon başkanlığı, yabancı sınırı ve ev sahipliği adaylığı. Kıta kulüp kupaları.
- Sezonluk oyuncu maaş tabloları ve kulüp kâr/zarar dökümleri, ülke ve oyuncu editörü, ücretsiz maç tahmini ve ajans etkinlikleri.
- Türkçe ve İngilizce menüler. Dinamik haberlerin ve bazı eski metinlerin dili Türkçedir.
- İsteğe bağlı bulut kayıt kendi HTTPS dosya adresinle çalışır. Sunucu GET, PUT ve tarayıcı CORS erişimine izin vermelidir. Erişim anahtarı saklanmaz, indirme mevcut kariyerin üzerine yazmadan önce önizlenir.


v2.6.5 Yönetim Kurulu ve Uluslararası Kariyer:
- Türkiye ve İngiltere üç kademeli; İspanya, İtalya, Almanya, Fransa, Hollanda ve Portekiz iki kademeli. Toplam 24 lig ve 246 kulüp.
- Rakip adaylar ve üye oylaması olan kulüp seçimleri. Kurulun transfer, maaş ve tesis ödenekleri; personel süreleri, ücretleri ve tazminatları. Sportif direktöre alım politikası veya duraklatma görevi verilebilir.
- Kıta kulüp kupalarında iki seviye, eleme ve gruplar. Ülke katsayısı gelecek sezonun katılım kontenjanını etkiler. Milli turnuvalarda eleme ve grup aşamaları.
- 200 oyuncuya kadar portföy, özel gruplar, çoklu seçim ve personele devredilen toplu antrenman ve Scout raporları.
- Kulüp görünen adı, lig itibarı, özel ülke kıtası ve oyuncu mevki/genel güç/potansiyel editörü.
- Türkçe ve İngilizcenin yanında 22 dilde menüler ve temel düğmeler. Ayrıntılı metinler ve dinamik oyun haberleri ağırlıklı olarak Türkçedir.

Cihaz kodlu bulut kaydı:
- Node.js 20+ ile proje kökünde `node server.mjs` komutunu çalıştır ve tarayıcıda http://127.0.0.1:8080 adresini aç.
- Aynı sunucuyu başka cihazdan kullanabilmek için erişilebilir bir HTTPS adresi, kalıcı kayıt dizini ve HTTPS ters vekil kur. AER_SAVE_DIR, AER_HOST ve AER_PORT ile dizin ve dinleme ayarları değiştirilebilir.
- Kayıt ekranından cihaz kodu oluştur, kaydı gönder ve diğer cihazda aynı kodla önizle. Sunucu başka cihaz yeni sürüm yazdıysa eski sürüm üzerine yazmayı reddeder.
- GitHub Pages gibi statik yayınlarda yerel kayıt, dışa aktarma ve mevcut özel HTTPS dosya kaydı çalışmaya devam eder. Cihaz kodlu özellik sunucuya bağlanınca açılır.

v2.6.6 Transfer Pazarı ve Futbol Dünyası:
- 46 ülke, 85 lig ve 734 kulüp. Yeni liglerde gerçek şehirler ve kurgusal kulüpler; 39 kademe geçişi.
- Kuzey ve Güney Amerika için ayrı takvim, Asya ve iki Amerika bölgesinde üçüncü seviye kulüp kupaları, geniş turnuvalarda çok turlu elemeler.
- Oyuncunun ülke tercihi, kişiliği ve beklenen rolü transfer kararını etkiler. Kulüpler yerel, bölgesel ve uzak pazarlarda aday arar.
- Kulüp profilinde uyum, form, kondisyon ve moral. Yeni transferlerin uyumu zamanla artar ve ilk 11'in maç gücünü etkiler.
- Oyunculara üç kategoride karşılaştırılabilir sponsorluk teklifleri, farklı kategorilerde en fazla iki aktif sözleşme. Kulüp sponsorlarında sabit, galibiyet ve gişe gelirine bağlı teklifler.
- Emeklilik eşiği mevki, lig kademesi, forma süresi ve kulüpsüzlüğe göre değişir. Emekli oyuncunun yaşı ve nedeni kariyer kartında görünür.
- Eski kayıtlar mevcut sezonun kupa takvimini tamamlar. Yeni turnuvalar ve kademeler bir sonraki sezon tam takvime girer. Yeni ülkelerin ligleri kayıt açıldığında kullanılabilir.
- Tarayıcıdaki kayıt kotası dolduğunda otomatik kayıt ve yedek IndexedDB'ye geçer.

v2.6.7 Gerçek Kulüpler:
- Genişleme liglerindeki tüm kulüp adları gerçek futbol kulüpleriyle değiştirildi. 85 lig, 46 ülke ve 734 kulüp korunur.
- v2.6.6 kayıtları aynı kulüp sıralarını ve oyuncu kimliklerini kullanır. Kulüp varlıkları, maç sonuçları, teklifler, hisseler ve arşiv eski adlardan yeni adlara taşınır.
- Kulüp adları sabittir. Mevcut özel kulüp etiketleri kaldırılır. Oyunun başlangıç kademe dağılımı farklı sezonlardaki gerçek kulüplerden oluşturulmuş bir simülasyon seçkisidir.
- Kaynaklar: RSSSF sezon arşivi (https://www.rsssf.org/country.html), OpenFootball Clubs (https://github.com/openfootball/clubs), Kanada Premier Ligi (https://www.cplsoccer.com/club-rosters/index), Football Australia (https://australianchampionship.com.au/news/2025-australian-championship-fixtures-announced) ve Ekvador LigaPro (https://ligapro.ec/serie-b-2025/).

v2.6.8 Kulüp Bakımı, Sözleşmeler ve Sezon Kadroları:
- Yeni kariyerlerde 200 lig, 120 ülke/bölge ve 3.009 gerçek kulüp. Başlangıç kademe üyelikleri 2025 ve 2025/26 tablolarından alındı. Her ligde kendi kaynak bağlantısı var. Lig fikstürü oyun tarafından hazırlanır. Bazı çok gruplu kademeler tek tabloda simüle edilir.
- Takım sayısı tek olan liglerde bay geçme, geniş liglerde gerektiğinde iki maçlı haftalar ve tam ev/deplasman fikstürü. Önceki kariyerler mevcut lig düzeni, oyuncu kimlikleri ve oynanmış sonuçlarıyla devam eder.
- Stadyum ve tesisler aşınır. Kulüpler bütçeden onarım yapabilir. Koordinatörlü otomasyon aşınan tesisleri önce onarır. Durum, gişe gelirini, maç hazırlığını ve yeni sponsor tekliflerini etkiler.
- Yenileme görüşmesinde ilk teklif yanında maaş, süre, imza parası ve maç primi seçenekleri var. Karşı teklif sayısı sınırlıdır. Kulüp bütçesi ve imzalı transfer, imza aşamasında tekrar kontrol edilir.
- Akademi antrenman merkezi geçmiş seansları gösterir. Oyuncular son gelişime, antrenman tarihine veya yorgunluğa göre sıralanabilir ve topluca bir odağa atanabilir. Haftalık geçmiş katılım, odak, dakika ve gelişimi tutar.
- Başlangıç kulüp verileri için RSSSF (https://www.rsssf.org/curdom.html) ve ilgili federasyon/liglerin yayımladığı tablolar kullanılır. Türkiye üçüncü kademesi için TFF (https://www.tff.org/Default.aspx?pageID=1769&hafta=38), Japonya için J.LEAGUE (https://www.jleague.jp/en/j2/standings/2025/), Meksika ikinci kademesi için FMF (https://fmf.mx/docs/reglamentos/484.pdf) ve ABD ikinci kademesi için USL Championship (https://www.uslchampionship.com/news_article/show/1326673-usl-championship-reveals-the-2025-season-schedule-) kaynakları kullanılır.

v2.6.9 Mobil Arayüz:
- Ajans ana ekranı hafta, transfer dönemi, kasa, haftalık net ve itibarı üstte toplar. Oyunculara, Scout'a, tekliflere, haberlere, finansa ve yatırımlara hızlı erişim sunar.
- Her kariyer ekranında sabit hafta ilerletme düğmesi, alt gezinme ve tüm bölümlere açılan menü var. Kulüp ve oyuncu ayrıntıları üstten kapatılabilir.
- Önceki kariyer kayıtları, oyun takvimi ve mevcut simülasyon mantığı korunur.
- Arayüz simgeleri Google Material Symbols Rounded kullanır. Lisans: career-icons-LICENSE.txt.
- Mobil kaydırmada tarayıcının doğal dokunma davranışı kullanılır. Sürükleme gezinme, satır ayrıntısı veya hafta ilerletme eylemi başlatmaz.

v2.7.0 Gerçek Oyuncu Havuzu
- Yeni kariyerler 29 Kasım 2026 kadro verisiyle başlar. 3.009 kulübün 1.142'sinde toplam 35.277 gerçek oyuncu var. Veriler 200 ligin 124'üne ulaşıyor. 12 ligde her kulüp için veri var, kadro listeleri kaynaklara göre kısmi olabilir.
- Kadrosu eksik kulüplerde oyun için simülasyon oyuncuları bulunur. Scout ekranında «Oyuncu havuzu» filtresi, kulüp profilinde tam oyun kadrosu, gerçek oyuncu sayısı ve kaynak bağlantısı var.
- Sakatlık, maç formu, moral, transfer, emeklilik ve temsil kuralları gerçek oyunculara da uygulanır. Maaş, bonservis, sözleşme ve performans değerleri simülasyondur. Eksik yaş ve ayrıntılı mevki oyun tahmini olarak işaretlenir.
- Oyuncular kaynakta yer aldıkları kulüple eşleştirilir. Liglerin kulüp dağılımı oyunun 2025 ve 2025/26 başlangıç tablolarını temel almaya devam eder. Eski kariyerler kendi oyuncu kimlikleri ve kadrolarıyla açılır.
- Kaynaklar: ESPN takım kadroları (https://www.espn.com/soccer/), Türkiye Futbol Federasyonu profesyonel maç kadroları (https://www.tff.org/Default.aspx?pageID=198) ve OpenFootballBase Data 1.26.0 (https://github.com/florentfougeres/OpenFootballBase-Data/releases/tag/data-1.26.0). OpenFootballBase verileri Wikipedia katkıcılarına (CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/) ve Wikidata katkıcılarına (CC0) dayanır. Bu sürümde kadro verileri oyun kulüpleriyle eşleştirildi, alanlar ayıklandı ve oyun biçimine dönüştürüldü. Wikipedia kaynaklı dönüştürülmüş kadro kayıtları CC BY-SA 4.0 koşullarında paylaşılır. İlgili kulüp kayıtları kaynak sayfalarına veya kaynak revizyonlarına bağlanır.

v2.7.1 Oyuncu Arama
- Scout ekranındaki isim araması tüm liglerde çalışır. Tam ad eşleşmeleri ilk sırada görünür. Türkçe karakterler ve araya giren fazla boşluklar aramayı engellemez.
- «Filtreli ara» düğmesi lig, kulüp ve oyuncu havuzu seçimlerini uygular. Scout ekranı eski bir kariyer kendi oyuncu havuzuyla açıldığında bunu gösterir.

v2.7.2 Oyuncu Adları ve Piyasa Değerleri
- Yeni kariyerlerin üretilen oyuncuları ve yeni gençler, ülkeye veya yakın adlandırma geleneğine bağlı ad ve soyad havuzlarını kullanır. Türkçe karakterler, birleşik soyadlar ve Doğu Asya soyadı sırası korunur. TFF maç kadrolarıyla eşleşen 68 gerçek oyuncunun yazımı düzeltildi. Eski kayıtlardaki oyuncu kimlikleri korunur.
- 9.693 gerçek oyuncunun başlangıç piyasa değeri yayımlanmış kaynaklara dayanır. Oyuncu kartı başlangıç tutarını, yayın veya değerleme tarihini ve kaynak bağlantısını gösterir. Arda Güler 100 milyon €, Victor Osimhen 65 milyon €, Erling Haaland 220 milyon € ile başlar. Kaynak eşleşmesi bulunmayan oyuncular için lig, yaş, mevki, beceri, potansiyel ve sözleşme süresiyle oyun tahmini üretilir.
- Fiyat referansları arasında 2026'nın ilk yarısına ait Transfermarkt arşiv kayıtları, sonbahar Transfermarkt güncellemelerinin kaynaklı haberleri ve CIES'in 24 Kasım tarihli transfer tahminleri var. CIES aralığının orta noktası kullanılır. Tutarlar birer piyasa tahminidir. Gerçek bonservis bedeli, kulüp bütçesi, pazarlık ve sözleşme koşullarına göre oyun içinde oluşur.
- Eski gerçek kadrolu kariyerlerde başlangıç fiyatı güncellenir. Oyuncunun oyun içinde biriktirdiği oransal fiyat değişimi, imzalı teklif tutarları ve mevcut kulüp finansmanı korunur. Yeni kariyerlerde açılış kulüp bütçeleri kadro değerine göre ayarlanır.
- Kaynaklar: https://github.com/dcaribou/transfermarkt-datasets/discussions/383 · https://football-observatory.com/IMG/sites/values/ · https://www.futbolradar.com/futbolcu-piyasa-degerleri · https://h.aa.com.tr/en/sports/real-madrid-extend-arda-guler-contract-until-2031-report/4078887

v2.7.3 Gerçek Kadro Genişlemesi
- 29 Kasım 2026 veri kesitinde, 1.113 ilave kulübe 30.402 gerçek oyuncu eklendi. Yeni kariyerde 3.009 kulübün 2.255'inde toplam 65.679 gerçek oyuncu var.
- 200 ligin her birinde en az bir kulüp için veri bulunuyor. 754 kulüpte güncel oyuncu kaydı doğrulanamadı. Bazı kulüplerde kaynak yalnızca kısmi kadro yayımlıyor. Kısmi kadrolar oynanabilirlik için gerektiğinde simülasyon oyuncularıyla tamamlanır. Lig ekranı kadro kapsamını, kulüp profili kaynak bağlantısını gösterir.
- Ek oyuncular diğer oyuncular gibi maç, sakatlık, moral, form ve transfer sistemlerine katılır. Önceden yayımlanan oyuncu kimlikleri ve v2.7.2 piyasa referansları korunur. Yeni kadro genişlemesi yeni kariyerlerde kullanılır. Mevcut kayıtlar kendi kadrolarıyla açılır.
- Kaynaklar 2026 ve 2026/27 müsabaka kayıtlarını içerir. Liglerin oyun içi kulüp dağılımı mevcut başlangıç sezonu tablolarına dayanır. Kaynaklar: Global Sports Archive (https://globalsportsarchive.com/en/soccer/leagues), National Football Teams (https://www.national-football-teams.com/leagues/4/2026/American_Samoa.html), Barbados FA (https://barbadosfa.com/news/bfa-recognises-top-performers-and-clubs-for-the-2026-football-season/) ve La Nation (https://www.lanation.bj/sports/zidane-orou-mossi-et-gerard-bonou-deux-atouts-offensifs-des-guepards-u23).

v2.7.4 Oyuncularım Arayüzü
- Portföy, isim ve kulüp sütunu sabit kalan bir tabloda gösterilir. Genel, Performans ve Sözleşme düğmeleri ilgili istatistiklere götürür. Oyuncu adına dokunarak profili açabilirsin.
- Sezon istatistikleri, form, moral, sakatlık, güven, maaş ve sözleşme bilgileri tablodan karşılaştırılabilir. Toplu işlemler Portföy yönetimi altında yer alır.

v2.7.5 Haberler
- Haberler ekranı en yeni gelişmeleri kompakt, renkli bir akışta gösterir. Transfer, bonus, sözleşme, Scout, ödül ve kariyer haberleri filtrelenebilir.
- Oyuncuyla ilişkilendirilen yeni haberlerden profil açılır. Eski kariyer haberleri listede kalır. Uzun geçmişte eski haberler isteğe bağlı yüklenir.

v2.7.6 Oyun Denetimi
- Kariyer açılışında ve dört oyun haftasında bir oyuncu kimlikleri, kulüp kadroları, maç istatistikleri ve haftalık mali hesap denetlenir. Ana ekrandaki Oyun denetimi bölümünden kontrolü elle de çalıştırabilirsin.
- Aynı oyuncunun çakışan imzalı transferleri, geçersiz transfer bedelleri ve hatalı maç istatistikleri işleme alınmaz. Transfer tamamlanırken yabancı kontenjanı tekrar kontrol edilir.
- Kasa veya takvim tutarsızlığı haftanın ilerlemesini ve kayıt yazılmasını durdurur. Haftalık mali hesap bozulursa son sağlam kayıt korunur.

v2.7.7 Oyuncu Profili
- Oyuncu profili mobilde tam ekran açılır. Bilgi, Görüşme, Konuş ve Sezon bölümleri sabit alt menüden açılır.
- Oyuncunun mevkileri saha üzerinde, moral, güven, kondisyon ve form yan tarafta gösterilir. Kariyer ve transfer işlemleri ilgili sekmelerden kullanılabilir.
- Sezon istatistikleri yana kaydırılabilir. Yeni sezon kapanışlarında, o tarihte temsil edilen oyuncular için kulüp, genel puan ve piyasa değeri de arşivlenir.

v2.7.8 Oyuncu Piyasası Dengesi
- Kaynaklı başlangıç değerleri korunur. Kaynaksız başlangıç tahminlerinin üst sınırı yaşa ve yeterli fiyat kaydı varsa kulübün yayımlanmış değerlerine bağlıdır.
- Küçük performans değişimleri avro hassasiyetinde birikir. Normal transfer tekliflerinde mevcut bonservis yuvarlaması kullanılır. Yapay zekâ oyuncuları, piyasa değerlendirme haftasında süre aldıklarında performansa göre güncellenir.
- Yaş, mevki, yetenek ve lig güncel piyasa değerini etkiler. Bonservissiz imza kendi başına değer kaybı yaratmaz. Emekli oyuncuların güncel piyasa değeri sıfırlanır.
- Eski kariyerlerde yeniden kalibre edilen başlangıç tahminlerine birikmiş oransal değişim aktarılır. İmzalanmış teklif tutarları, kulüp kasaları ve sezon arşivleri korunur.

v2.7.9 Ligler ve Kupalar
- Ana ekrandaki Ligler düğmesi, ligleri kıta, ülke ve kademe sırasıyla gösteren aramalı bir seçim penceresi açar.
- Oyundaki ligler, ülke kupaları, kıtasal kulüp kupaları ve milli turnuvalar aynı listeden açılır. U21 ligleri ayrı filtreyle gösterilir.
- Lig seçildiğinde puan durumu, sonuçlar ve fikstür görüntülenir. Puan durumundan kulüp profiline geçilebilir.
