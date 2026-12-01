# Kavram Gezgini

Wikipedia'nın ücretsiz ve anahtarsız API'siyle çalışan bir keşif sitesi. Keşif ve rastgele turlar tamamen tarayıcıda çalışır; yalnızca günün meydan okuması ve skor tablosu Supabase kullanır. Bir kavramla başlarsınız; özeti, görseli ve bağlantılı kavramları her tıklamada Wikipedia'dan canlı gelir. Gezdiğiniz yol, metro haritası gibi çizilir. İsterseniz **Oyunlar ekranı** (`#oyunlar/tr`)
- Üç oyun tek ekranda, her biri bir cümlelik açıklama, süre ve zorlukla: Rota Avı (rahat, ilk kez oynayanlara), Günün meydan okuması (tek hak, skor tablosu), 4 Tık (hızlı, zorluk seçmeli).
- Her oyun ilk açıldığında 3 adımlık **"Nasıl oynanır?"** penceresi çıkar; sonra oyundaki **?** düğmesiyle yeniden açılır. Görüldü bilgisi tarayıcıda saklanır.

**4 Tık Meydan Okuması**
- Üç zorluk, her birinin skoru ayrı tutulur:
  - **Kolay:** Rota Avı'nın 30 bilinen kavramından iki tanesi, 6 tık hakkı, yanlış tıkı 3 kez geri alma.
  - **Normal:** bilinen bir kavramın girişindeki bağlantılardan seçilen tanıdık kavramlar, 4 tık.
  - **Zor:** tamamen rastgele makaleler, 4 tık (eski davranış).
- Girişteki bağlantılar, altlarında bir satırlık açıklamayla kart olarak gösterilir (20 başlık tek istekte). Tüm bağlantılar listesinde bir bağlantının üzerine gelince ya da sekmeyle seçince ne olduğu önizlemede görünür.
- **Kademeli ipuçları:** 1) hedefin kategorileri, 2) hedefe bağlanan sayfalar (bu sayfada olanlar sarı), 3) "Buradan nereye?": bu sayfadan hedefe bağlanan bir sayfaya giden bağlantılar ya da daha genel bir kavrama gitme önerisi.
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
| `kavram-gezgini` Edge Function | `supabase/functions/kavram-gezgini/` | `GET /gunluk`: günün çiftini verir, yoksa tanıdık kavramlardan seçip kaydeder. `POST /skor`: rotayı doğrulayıp skoru kaydeder. |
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
