# Kavram Gezgini

Wikipedia'nın ücretsiz ve anahtarsız API'siyle çalışan bir keşif sitesi. Keşif ve rastgele turlar tamamen tarayıcıda çalışır; günün meydan okuması, skor tablosu, isteğe bağlı hesaplar ve sınıf modu Supabase kullanır. Bir kavramla başlarsınız; özeti, görseli ve bağlantılı kavramları her tıklamada Wikipedia'dan canlı gelir. Gezdiğiniz yol, metro haritası gibi çizilir. **Oyunlar** ekranından üç oyun oynanabilir: tık sınırı olmayan Rota Avı, herkesin aynı çifti oynadığı günün meydan okuması ve zorluk seçmeli 4 Tık Meydan Okuması. Her birinde amaç, iki kavram arasında yalnızca makalelerdeki gerçek bağlantıları kullanarak köprü kurmaktır. Öğretmenler **sınıf modu**yla branşlarına göre (İngilizce, Türkçe/Edebiyat) bir tur açar; öğrenciler sınıf koduyla, hesap açmadan katılır.

Arayüz Türkçe ve İngilizce. Dil değişince veriler de Türkçe ya da İngilizce Wikipedia'dan gelir.

## Özellikler

**Keşif modu**
- Arama kutusu (yazarken öneri getirir) ya da "Rastgele kavram" düğmesi
- Kavram kartı: başlık, kısa tanım, giriş özeti, görsel ve Wikipedia bağlantısı
- Makalenin giriş bölümünde geçen en fazla 8 bağlantılı kavram, kart olarak
- **Düşünce rotası:** gezilen her kavram haritada bir istasyon olur. Geri dönüp başka yöne gidince hat dallanır. Bir istasyona tıklayınca o kavrama dönülür.
- **Bağlantı zinciri (breadcrumb):** haritanın üstünde, kurduğun zincir `Caz › Müzik › Tetris` gibi yazılır. Önceki her halka tıklanabilir; tıklayınca o kavrama dönersin.
- Rota adres çubuğunda saklanır; bağlantıyı paylaşan kişi aynı rotayı görür. Tarayıcının geri tuşu da çalışır.
- **Kısa bağlantı:** `…/kavram-gezgini/#Kara_delik` ya da `#Ramen` gibi bir adres, site açılır açılmaz o kavrama gider.
- Wikipedia'dan veri gelirken başlığın altında sarı bir çubuk akar ve yer tutucu kartlar nabız gibi atar.
- Her sayfada isteğe bağlı **"Bu sayfadaki tüm bağlantılar"** listesi (açınca yüklenir, aranabilir).
- Anlam ayrımı sayfalarında seçenekler kart olarak gösterilir. Bulunamayan sayfalar için "Bunlardan biri olabilir mi?" önerileri çıkar.

**Rota Avı**
- "Rota Avı başlat" düğmesi 30 eğlenceli kavramdan (Kleopatra, Caz, Fotosentez, Ramen, Tetris…) rastgele ikisini seçer.
- Başlangıçtan yalnızca bağlantılara tıklayarak hedefe ulaşmaya çalışırsın. Tık sınırı yoktur; ilerledikçe tık sayın görünür, hedef bağlantılı kavramlar arasında çıkarsa sarı çerçeveyle işaretlenir.
- Hedefe varınca **"Yol bulundu!"** ekranı çıkar: zincirin tamamı, tık sayısı ve süre. Yolu kopyalayabilir, kaydedebilir ya da yeni bir çift isteyebilirsin.
- Her çift için en iyi (en az tıklı) sonucun tarayıcıda saklanır. Av adres çubuğunda durur (`#av/tr/Caz|Tetris/Caz|Müzik`), yani paylaşılabilir.
- Arama kutusu av sırasında gizlenir; zincirin başlangıçtan kopmaması için.

**Sınıf modu** (`#sinif` öğretmen paneli, `#sinif/KOD` öğrenci)
- Öğretmen, Kavram Gezgini hesabıyla giriş yapıp sınıf açar: ad, branş ve tık hakkı (4, 5, 6 ya da 8). Her sınıfa 6 karakterlik bir kod verilir (karışan 0/O, 1/I/L harfleri kullanılmaz).
- **Branş, kavram havuzunu belirler.** Başlangıç ve hedef, branşın 30 kavramlık listesinden seçilir; öğrenciler aradaki bağlantılarda serbesttir. Branş Wikipedia dilini de belirler:
  - **İngilizce:** İngilizce Wikipedia'da gündelik kavramlar (Family, Weather, School, Breakfast…). Arayüz Türkçe kalır, sayfalar İngilizce gelir.
  - **Türkçe / Edebiyat:** Türkçe Wikipedia'da yazarlar, şairler, eserler ve dönemler (Yunus Emre, Sabahattin Ali, İkinci Yeni…).
- Öğretmen tur başlatır: rastgele bir çift ya da listeden kendi seçtiği iki kavram. Yeni tur başlayınca önceki tura sonuç gönderilemez.
- Öğrenci, Oyunlar ekranındaki "Sınıfa katıl" kutusuna kodu yazar ya da öğretmenin paylaştığı bağlantıyı açar, bir takma ad girer ve oynar. **Öğrencinin hesap açması ya da e-posta vermesi gerekmez.**
- Oyun bitince sonuç (ulaştı/ulaşamadı, rota, ipucu) kendiliğinden gönderilir; sunucu rotanın her adımını Wikipedia'da doğrular. Aynı turda aynı takma ad ikinci kez kullanılamaz; öğrenciden başka bir ad istenir.
- Öğretmen panelinde her sınıfın kodu, paylaşılacak bağlantısı, güncel turu ve sonuç tablosu görünür. Sınıf iki adımlı onayla silinir; turları ve sonuçları da silinir.
- Branş listeleri `app.js` içindeki `BRANCHES` nesnesindedir. Yeni bir branş eklemek için hem bu nesneye hem de veritabanındaki `kg_classes.branch` kontrolüne ekleme gerekir.

**İsteğe bağlı hesap** (Supabase Auth)
- Site hesapsız tam çalışır. E-posta ve şifreyle kayıt olan kullanıcı keşif rotalarını ve Rota Avı yollarını kaydeder, **Hesap** sayfasından açar ya da siler; kayıtlar her cihazda görünür.
- Kayıt, giriş, şifre sıfırlama ve e-posta doğrulama dönüşü kütüphane kullanmadan Supabase Auth REST uç noktalarıyla yapılır.

**Oyunlar ekranı** (`#oyunlar/tr`)
- Üç oyun tek ekranda, her biri bir cümlelik açıklama, süre ve zorlukla: Rota Avı (rahat, ilk kez oynayanlara), Günün meydan okuması (tek hak, skor tablosu), 4 Tık (hızlı, zorluk seçmeli).
- Her oyun ilk açıldığında 3 adımlık **"Nasıl oynanır?"** penceresi çıkar; sonra oyundaki **?** düğmesiyle yeniden açılır. Görüldü bilgisi tarayıcıda saklanır.

**4 Tık Meydan Okuması**
- Üç zorluk, her birinin skoru ayrı tutulur:
  - **Kolay:** Rota Avı'nın 30 bilinen kavramından iki tanesi, 6 tık hakkı, yanlış tıkı 3 kez geri alma.
  - **Normal:** bilinen bir kavramın girişindeki bağlantılardan seçilen tanıdık kavramlar, 4 tık.
  - **Zor:** tamamen rastgele makaleler, 4 tık (eski davranış).
- Girişteki bağlantılar, altlarında bir satırlık açıklamayla kart olarak gösterilir (20 başlık tek istekte). Tüm bağlantılar listesinde bir bağlantının üzerine gelince ya da sekmeyle seçince ne olduğu önizlemede görünür.
- **Kademeli ipuçları:** 1) hedefin kategorileri, 2) hedefe bağlanan sayfalar (bu sayfada olanlar sarı), 3) "Buradan nereye?": bu sayfadan hedefe bağlanan bir sayfaya giden bağlantılar ya da daha genel bir kavrama gitme önerisi.
- **Sonuç paylaşımı (Wordle tarzı):** rotayı açık etmeden yalnızca kareler: `🟦🟩⬜⬜ 2/4`. Her ara tık 🟦, hedefe varış 🟩, kullanılmayan haklar ⬜, kaybedince 🟥; ipucu kullanıldıysa 💡. Günün meydan okumasında gün numarası da yazılır (`#2`). Telefonda sistemin paylaşım menüsü açılır, masaüstünde metin panoya kopyalanır.
- **Bitiş ekranı öğretir:** 1–2 tıklık daha kısa bir yol varsa gösterilir ("Bu çift 2 tıkta da çözülebiliyordu: …"). Günün meydan okumasında skor tablosundaki en kısa rota da yazılır. Aynı kontrol Rota Avı'nın "Yol bulundu!" ekranında da var.
- "Bu çifti geç", "Aynı çifti tekrar dene", "Zorluğu değiştir", "Hedefi keşfet" ve turun bağlantısını kopyalama
- Tur adresi zorluğu da taşır: `#oyun/tr/kolay/Başlangıç|Hedef`. Eski `#oyun/tr/Başlangıç|Hedef` bağlantıları Normal olarak açılır.
- Oynanan, kazanılan, seri ve en az tık sayısı zorluk başına tarayıcıda (localStorage) saklanır

**Günün meydan okuması** (Supabase)
- Her gün herkes aynı çifti oynar; her dil (TR/EN) için ayrı bir çift vardır. Gün, İstanbul saatine göre değişir.
- Çift, Normal zorlukla aynı yöntemle seçilir: 30 bilinen kavramdan ikisinin giriş paragrafındaki bağlantılardan birer tane. Başlangıçta en az 10 bağlantı, hedefe en az 5 sayfa bağlanmalıdır. Uygun çift bulunamazsa eski yönteme (tamamen rastgele) düşülür.
- Tek hak: tur bitince o gün tekrar oynanamaz.
- Kazanan, takma adıyla skor gönderir. Sunucu rotanın her adımını Wikipedia'da doğrular ve ancak öyleyse skoru kaydeder.
- Skor tablosu en az tıktan başlayarak sıralanır. Başkalarının rotaları, kendi turunuzu bitirene kadar gizlidir.
- Supabase'e ulaşılamazsa site çalışmaya devam eder; yalnızca günün meydan okuması açılmaz.

## Nasıl çalışır

Keşif modu ve rastgele turlar için sunucu gerekmez. Tarayıcı, MediaWiki Action API'sine doğrudan istek atar. `origin=*` parametresi anonim, siteler arası (CORS) isteklere izin verir.

| İş | API çağrısı |
| --- | --- |
| Özet, görsel, kısa tanım (20 sayfaya kadar tek istekte) | `action=query&prop=extracts\|pageimages\|description\|pageprops` |
| Giriş bölümündeki bağlantılar, metindeki sırasıyla | `action=parse&prop=text&section=0` |
| Sayfadaki tüm bağlantılar (oyun) | `action=parse&prop=links` |
| Rastgele makale | `list=random` |
| Sayfadaki tüm bağlantılar (keşif, açılınca) | `action=parse&prop=links` |
| Yazarken öneri / "Bunu mu demek istediniz?" | `list=prefixsearch` / `list=search` |
| Dil değişince aynı kavramın karşılığı | `prop=langlinks` |
| İpucu ve en kısa yol: hedefe bağlanan sayfalar | `list=backlinks` (en fazla 500) |
| İpucu: hedefin kategorileri | `prop=categories&clshow=!hidden` |

Eski REST uç noktası `page/related` Wikimedia tarafından kapatıldığı için bağlantılı kavramlar, makalenin giriş paragraflarındaki bağlantılardan çıkarılır. Yıllar, tarihler, dosya ve kategori bağlantıları ile bilgi kutusu içindekiler elenir.

Wikimedia 2026'dan beri API isteklerine hız sınırı uyguluyor. Site bu yüzden:
- daha önce çekilen her yanıtı oturum boyunca önbellekte tutar,
- toplu ön yükleme yapmaz; keşifte her tıklama 2, oyunda 3 istek gönderir,
- kendini `Api-User-Agent` başlığıyla tanıtır.

## Supabase bölümü

Günün meydan okuması ve skor tablosu, sitenin sunucu gerektiren tek parçasıdır:

| Parça | Yeri | Görevi |
| --- | --- | --- |
| `daily_challenges` tablosu | `supabase/migrations/` | Her gün ve dil için bir başlangıç-hedef çifti |
| `scores` tablosu | `supabase/migrations/` | Kazanılan günlük turlar: takma ad, rota, tık sayısı, ipucu |
| `kavram-gezgini` Edge Function | `supabase/functions/kavram-gezgini/` | `GET /gunluk`: günün çiftini verir, yoksa tanıdık kavramlardan seçip kaydeder. `POST /skor`: rotayı doğrulayıp skoru kaydeder. `GET /sinif`, `GET /sinif-skorlar`, `POST /sinif-skor`: sınıf modu. |
| Sınıf modu tabloları: `kg_classes`, `kg_class_rounds`, `kg_class_scores` | `supabase/migrations/20261202105225_sinif_modu.sql` | Sınıflar, turlar, öğrenci sonuçları. Öğretmen yalnızca kendi sınıflarını görür; öğrenci sonuçlarını yalnızca Edge Function yazar. |
| `saved_trails` tablosu | `supabase/migrations/20261201182042_kayitli_rotalar.sql` | Giriş yapan kullanıcının kaydettiği rotalar. Kullanıcı başına en fazla 200. |
| Supabase Auth | proje ayarları | E-posta + şifre ile isteğe bağlı hesap |

Güvenlik kuralları:
- İki tabloda da RLS açık. Tarayıcı rolleri (`anon`, `authenticated`) yalnızca okuyabilir; ekleme, güncelleme ve silme yetkileri hiç verilmedi.
- Veritabanına yalnızca Edge Function yazar. Gizli anahtar (secret key) yalnızca fonksiyonun ortam değişkenlerinde durur, depoda yoktur.
- `app.js` içindeki `SUPABASE_KEY` publishable anahtardır; herkese açık olması tasarım gereğidir.
- Tık sayısı rotadan veritabanında hesaplanır. Rota en fazla 4 tık olabilir, başlangıçla başlayıp hedefle bitmelidir.
- Aynı takma ad aynı günün meydan okumasına bir kez skor gönderebilir.
- Fonksiyon tarayıcı isteklerini (CORS) yalnızca `https://mbozkaya14.github.io` ve yerel deneme adreslerinden kabul eder.
- Sınıf modu tablolarında `anon` rolünün hiçbir yetkisi yok. Öğretmen (`authenticated`) yalnızca kendi sınıflarını, turlarını ve sonuçlarını görür; sınıf kodunu değiştiremez ve sonuç yazamaz. Öğrenci sonuçlarını yalnızca Edge Function, rota Wikipedia'da doğrulandıktan sonra yazar. Öğretmen başına en fazla 50 sınıf açılabilir. Listening Lab'in tablolarından tamamen ayrıdır.
- `saved_trails` tablosunda `anon` rolünün hiçbir yetkisi yok. `authenticated` yalnızca kendi satırlarını okur, ekler ve siler (RLS: `auth.uid() = user_id`); güncelleme yetkisi yok.


