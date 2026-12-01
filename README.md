# Kavram Gezgini

Wikipedia'nın ücretsiz ve anahtarsız API'siyle çalışan bir keşif sitesi. Keşif ve rastgele turlar tamamen tarayıcıda çalışır; yalnızca günün meydan okuması ve skor tablosu Supabase kullanır. Bir kavramla başlarsınız; özeti, görseli ve bağlantılı kavramları her tıklamada Wikipedia'dan canlı gelir. Gezdiğiniz yol, metro haritası gibi çizilir. İsterseniz **4 Tık Meydan Okuması**'nı oynarsınız: birbiriyle ilgisiz iki kavram arasında, yalnızca makalelerdeki gerçek bağlantıları kullanarak en fazla 4 tıkta köprü kurmaya çalışırsınız.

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

**Rota Avı**
- "Rota Avı başlat" düğmesi 30 eğlenceli kavramdan (Kleopatra, Caz, Fotosentez, Ramen, Tetris…) rastgele ikisini seçer.
- Başlangıçtan yalnızca bağlantılara tıklayarak hedefe ulaşmaya çalışırsın. Tık sınırı yoktur; ilerledikçe tık sayın görünür, hedef bağlantılı kavramlar arasında çıkarsa sarı çerçeveyle işaretlenir.
- Hedefe varınca **"Yol bulundu!"** ekranı çıkar: zincirin tamamı, tık sayısı ve süre. Yolu kopyalayabilir, kaydedebilir ya da yeni bir çift isteyebilirsin.
- Her çift için en iyi (en az tıklı) sonucun tarayıcıda saklanır. Av adres çubuğunda durur (`#av/tr/Caz|Tetris/Caz|Müzik`), yani paylaşılabilir.
- Arama kutusu av sırasında gizlenir; zincirin başlangıçtan kopmaması için.

**İsteğe bağlı hesap** (Supabase Auth)
- Site hesapsız tam çalışır. E-posta ve şifreyle kayıt olan kullanıcı keşif rotalarını ve Rota Avı yollarını kaydeder, **Hesap** sayfasından açar ya da siler; kayıtlar her cihazda görünür.
- Kayıt, giriş, şifre sıfırlama ve e-posta doğrulama dönüşü kütüphane kullanmadan Supabase Auth REST uç noktalarıyla yapılır.
- Anlam ayrımı sayfalarında seçenekler kart olarak gösterilir. Bulunamayan sayfalar için "Bunlardan biri olabilir mi?" önerileri çıkar.

**4 Tık Meydan Okuması**
- Tamamen rastgele iki makale seçilir (anlam ayrımı sayfaları elenir)
- En fazla 4 tık: dördüncü tıkta hedefte değilseniz tur biter
- Her sayfada önce girişteki bağlantılar, sonra aranabilir tam bağlantı listesi
- İsteğe bağlı ipucu: hedefe bağlantı veren sayfalar. Bunlardan şu anki sayfada olanlar sarıyla işaretlenir.
- "Bu çifti geç", "Aynı çifti tekrar dene", "Hedefi keşfet" ve turun bağlantısını kopyalama
- Oynanan, kazanılan, seri ve en az tık sayısı tarayıcıda (localStorage) saklanır

**Günün meydan okuması** (Supabase)
- Her gün herkes aynı çifti oynar; her dil (TR/EN) için ayrı bir çift vardır. Gün, İstanbul saatine göre değişir.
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
| İpucu: hedefe bağlanan sayfalar | `list=backlinks` |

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
| `kavram-gezgini` Edge Function | `supabase/functions/kavram-gezgini/` | `GET /gunluk`: günün çiftini verir, yoksa seçip kaydeder. `POST /skor`: rotayı doğrulayıp skoru kaydeder. |
| `saved_trails` tablosu | `supabase/migrations/20261201182042_kayitli_rotalar.sql` | Giriş yapan kullanıcının kaydettiği rotalar. Kullanıcı başına en fazla 200. |
| Supabase Auth | proje ayarları | E-posta + şifre ile isteğe bağlı hesap |

Güvenlik kuralları:
- İki tabloda da RLS açık. Tarayıcı rolleri (`anon`, `authenticated`) yalnızca okuyabilir; ekleme, güncelleme ve silme yetkileri hiç verilmedi.
- Veritabanına yalnızca Edge Function yazar. Gizli anahtar (secret key) yalnızca fonksiyonun ortam değişkenlerinde durur, depoda yoktur.
- `app.js` içindeki `SUPABASE_KEY` publishable anahtardır; herkese açık olması tasarım gereğidir.
- Tık sayısı rotadan veritabanında hesaplanır. Rota en fazla 4 tık olabilir, başlangıçla başlayıp hedefle bitmelidir.
- Aynı takma ad aynı günün meydan okumasına bir kez skor gönderebilir.
- Fonksiyon tarayıcı isteklerini (CORS) yalnızca `https://mbozkaya14.github.io` ve yerel deneme adreslerinden kabul eder.
- `saved_trails` tablosunda `anon` rolünün hiçbir yetkisi yok. `authenticated` yalnızca kendi satırlarını okur, ekler ve siler (RLS: `auth.uid() = user_id`); güncelleme yetkisi yok.

### Hesapları açmak için bir kerelik ayarlar

1. Göç dosyası (`20261201182042_kayitli_rotalar.sql`) projeye uygulandı; yeni bir projede `supabase db push` ile uygulanır.
2. **Authentication → Sign In / Providers** altında **Email** sağlayıcısının açık olduğundan emin olun. Minimum şifre uzunluğunu 8 yapın.
3. **Authentication → URL Configuration** altındaki **Redirect URLs** listesine `https://mbozkaya14.github.io/kavram-gezgini/**` ve yerel deneme için `http://localhost:8000/**` ekleyin. Doğrulama ve şifre sıfırlama e-postalarındaki bağlantılar bu adreslere döner. **Site URL'yi değiştirmeyin:** aynı Supabase projesini Listening Lab de kullanıyor.
   - Bu projede kullanıcı hesapları iki uygulama arasında ortaktır: aynı e-posta ve şifre iki sitede de çalışır. Kavram Gezgini kayıtları `app: kavram-gezgini` etiketiyle açılır; Listening Lab'in kayıt tetikleyicisi bu hesaplar için profil oluşturmaz.
4. Supabase'in yerleşik e-posta gönderimi saatte birkaç e-postayla sınırlıdır; gerçek kullanım için **Authentication → Emails → SMTP Settings** bölümünden kendi SMTP sağlayıcınızı bağlayın.

## Yerelde çalıştırma

`index.html` dosyasını tarayıcıda açmanız yeterli. Bazı tarayıcılar dosyadan açılan sayfalarda kısıtlama yapıyorsa klasörde basit bir sunucu başlatın:

```
python3 -m http.server 8000
```

Sonra `http://localhost:8000` adresine gidin.

## GitHub Pages ile yayınlama

1. GitHub'da yeni bir depo oluşturun ve `index.html`, `style.css`, `app.js` ile `README.md` dosyalarını yükleyin.
2. **Settings → Pages** bölümüne gidin.
3. **Build and deployment** altında **Source** için *Deploy from a branch* seçin, `main` dalını ve `/ (root)` klasörünü seçip **Save**'e basın.
4. Bir iki dakika sonra site `https://<kullanıcı-adınız>.github.io/<depo-adı>/` adresinde yayında olur.

## Özelleştirme

`app.js` dosyasının başındaki ayarlar:

- `CLICK_LIMIT`: oyundaki tık sınırı (varsayılan 4). Değiştirirseniz rota şeridi kendini uyarlar.
- `CARD_COUNT`: keşifte gösterilen bağlantılı kavram sayısı (varsayılan 8).
- `STR`: tüm arayüz metinleri, Türkçe ve İngilizce.
- `EXAMPLES`: ana sayfadaki örnek metro hatları.
- `CURATED`: Rota Avı'nın 30 kavramı, her biri Türkçe ve İngilizce makale adıyla. Bulunamayan ya da anlam ayrımı sayfası olan bir ad seçilirse otomatik olarak başka bir çift denenir.

Renkler ve yazı tipi `style.css` dosyasının başındaki değişkenlerdedir (`--red`, `--blue`, `--yel` vb.). Açık ve koyu tema aynı değişkenlerden `light-dark()` ile üretilir.

## Denetim listesi

- [x] Kodda gizli anahtar yok; Wikipedia anahtar istemiyor, tarayıcıda yalnızca Supabase publishable anahtarı var.
- [x] Her tabloda RLS açık; tarayıcı yalnızca okuyabiliyor. Yazma denemeleri "permission denied" ile reddediliyor.
- [x] Skorlar sunucuda, rotanın her adımı Wikipedia'da doğrulandıktan sonra kaydediliyor.
- [x] Wikipedia'dan gelen metinler sayfaya `innerHTML` ile değil `textContent` ile basılıyor.
- [x] localStorage'dan okunan skorlar `Number()` ile sayıya çevriliyor.
- [x] localStorage'da dil tercihi, oyun skorları ve Rota Avı rekorları var. Giriş yapan kullanıcının oturumu (erişim ve yenileme anahtarı, e-posta) da burada durur; supabase-js de aynı yöntemi kullanır. Çıkış yapınca silinir.
- [x] Kayıtlı rotalar RLS ile korunuyor; kullanıcı başkasının kaydını göremez ya da silemez.
- [x] Bağlantı kopması, bulunamayan sayfa, hız sınırı (HTTP 429) ve görseli olmayan makaleler için Türkçe mesajlar var.
- [x] Telefon genişliğinde (360–400 px) yatay kaydırma yok.

## Lisans ve kaynak gösterme

Kavram metinleri ve görseller Wikipedia'dan gelir ve [CC BY-SA](https://creativecommons.org/licenses/by-sa/4.0/) lisansıyla kullanılır. Site her sayfanın altında bunu belirtir ve her kavram için Wikipedia'daki asıl makaleye bağlantı verir.
