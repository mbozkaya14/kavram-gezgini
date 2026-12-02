/* Kavram Gezgini: zero-backend Wikipedia explorer and 4-Click Challenge.
   All data comes live from the MediaWiki Action API (no key, CORS via origin=*). */
{
'use strict';

/* ---------- settings ---------- */
const CLICK_LIMIT = 4;            // hard limit for the challenge
const CARD_COUNT = 8;             // linked-concept cards in explore mode
const SITE_URL = 'https://mbozkaya14.github.io/kavram-gezgini/';
const API_AGENT = 'KavramGezgini/1.0 (' + SITE_URL + ')';
// Supabase: günün meydan okuması ve skor tablosu. Publishable anahtar herkese açıktır;
// RLS kuralları tarayıcıya yalnızca okuma izni verir, skorları Edge Function doğrulayıp yazar.
const SUPABASE_URL = 'https://xstmadrbpbomkuiopxmu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_JPHOwMKG1zz236gARWMXPQ_wqaHncYm';

/* ---------- interface text ---------- */
const STR = {
  tr: {
    appName: 'Kavram Gezgini', tabExplore: 'Keşif', tabGame: '4 Tık Meydan Okuması', tabGameShort: '4 Tık',
    heroTitle: 'Bir kavramla başla, bağlantıları takip et',
    heroText: 'Özetler, görseller ve bağlantılar her tıklamada Wikipedia’dan canlı gelir. Fikirden fikre geç, rotan haritada çizilsin.',
    searchPh: 'Bir kavram yaz: Espresso, Kara delik…', searchBtn: 'Keşfet', searchLabel: 'Kavram ara',
    random: 'Rastgele kavram', startGame: '4 Tık Meydan Okuması',
    tryThese: 'Bir istasyon seç ve oradan başla.',
    trail: 'Düşünce rotan', copyTrail: 'Rotayı kopyala', clearTrail: 'Temizle',
    copied: 'Kopyalandı', copyFail: 'Kopyalanamadı',
    related: 'Bağlantılı kavramlar', relatedHint: 'Makalenin giriş bölümünde geçen kavramlar. Birini seç, rotan uzasın.',
    relatedNone: 'Bu makalenin girişinde başka bir kavrama bağlantı yok.',
    readOn: 'Wikipedia’da oku', playFrom: 'Buradan meydan okuma başlat',
    disambig: 'Anlam ayrımı sayfası', disambigText: 'Bu ad birden çok şeyi anlatıyor. Aşağıdan birini seç.',
    loading: 'Yükleniyor…', notFound: '“{t}” adlı bir sayfa bulunamadı.', didYouMean: 'Bunlardan biri olabilir mi?',
    netErr: 'Wikipedia’ya ulaşılamadı. Bağlantını kontrol edip tekrar dene.',
    rateErr: 'Kısa sürede çok fazla istek gönderildi. Biraz bekleyip tekrar dene.',
    retry: 'Tekrar dene', home: 'Ana sayfaya dön',
    langMissing: 'Bu kavramın İngilizce karşılığı yok; ana sayfaya dönüldü.',
    credit: 'Metin ve görseller Wikipedia’dan, CC BY-SA lisansıyla.',
    creditApi: 'Kavramlar her tıklamada Wikipedia API’sinden canlı gelir; günün meydan okuması ve skorlar Supabase’te tutulur.',
    gameIntro: 'Başlangıçtan hedefe en fazla {n} tıkla ulaş. Yalnızca sayfadaki gerçek bağlantıları kullanabilirsin.',
    start: 'Başlangıç', target: 'Hedef', click: '{n}. tık', left: 'Kalan tık', here: 'Şu an buradasın',
    leadLinks: 'Girişte geçen bağlantılar', allLinks: 'Tüm bağlantılar', filterPh: 'Bağlantılarda ara…',
    nLinks: '{n} bağlantı', showMore: 'Daha fazla göster', noMatch: 'Eşleşen bağlantı yok.', noLinks: 'Bu sayfada başka makaleye bağlantı yok. Yeni bir tur dene.',
    newRound: 'Yeni tur', skip: 'Bu çifti geç', retryPair: 'Aynı çifti tekrar dene', share: 'Turun bağlantısını kopyala',
    hint: 'İpucu: hedefe bağlanan sayfalar', hintText: 'Bu sayfalar hedefe bağlantı veriyor. Sarı işaretli bağlantılar şu anki sayfada da var.', hintNone: 'Hedefe bağlanan sayfa bulunamadı.',
    win: 'Başardın! {n} tıkta hedefe ulaştın.', lose: 'Tıkların bitti. Hedef “{t}” idi.',
    route: 'Rotan', exploreTarget: 'Hedefi keşfet', hintUsed: 'İpucu kullanıldı.',
    stats: 'Skorun', played: 'Oynanan', won: 'Kazanılan', streak: 'Seri', best: 'En az tık',
    pairLoading: 'Rastgele iki kavram seçiliyor…', pairFail: 'Uygun bir çift bulunamadı. Tekrar dene.',
    modeRandom: 'Rastgele tur', modeDaily: 'Günün meydan okuması',
    dailyIntro: 'Bugün herkes aynı çifti oynuyor. Tek hakkın var: en fazla {n} tıkla hedefe ulaş, takma adınla skor tablosuna gir.',
    dailyLoading: 'Günün çifti getiriliyor…', dailyErr: 'Günün meydan okuması şu an yüklenemedi. Rastgele bir tur oynayabilirsin.',
    dailyDone: 'Bugünün meydan okumasını oynadın. Yarın yeni bir çift var.', playRandom: 'Rastgele tur oyna',
    board: 'Bugünün skor tablosu', boardEmpty: 'Henüz kimse skor göndermedi. İlk sen ol!', boardErr: 'Skor tablosu yüklenemedi.',
    routeHidden: 'Rotalar, bugünkü turunu bitirince görünür.', clicksN: '{n} tık', hintTag: 'ipucu',
    nickLabel: 'Takma adın', nickPh: 'ör. Gezgin_34', submit: 'Skoru gönder', submitting: 'Rotan Wikipedia’da doğrulanıyor…',
    submitted: 'Skor tablosunda {n}. sıradasın!', errNickTaken: 'Bu takma ad bugün zaten kullanıldı. Başka bir ad dene.',
    errNick: 'Takma ad 2–24 karakter olmalı; harf, rakam, boşluk ve _ . - kullanabilirsin.',
    errStep: 'Rotan doğrulanamadı ({n}. adım). Sayfa bu arada değişmiş olabilir.', errSubmit: 'Skor gönderilemedi. Biraz sonra tekrar dene.',
    shareDaily: 'Günün meydan okumasını paylaş',
    crumbs: 'Kurduğun bağlantı zinciri', allHere: 'Bu sayfadaki tüm bağlantılar',
    huntName: 'Rota Avı', huntStart: 'Rota Avı başlat', huntStop: 'Rota Avını bitir', huntNew: 'Yeni çift',
    huntIntro: '“{a}” sayfasından başla, yalnızca bağlantılara tıklayarak “{b}” sayfasına ulaş. Tık sınırı yok; zincirin ne kadar kısa olursa o kadar iyi.',
    huntPicking: 'İki kavram seçiliyor…', huntFail: 'Çift hazırlanamadı. Tekrar dene.',
    huntSoFar: 'Şu ana kadar {n} tık', huntBest: 'Bu çiftte en iyin: {n} tık', backToStart: 'Başlangıca dön',
    found: 'Yol bulundu!', foundText: '“{a}” ile “{b}” arasını {n} tıkta bağladın.', foundTime: 'Süre: {t}',
    copyPath: 'Yolu kopyala', keepExploring: 'Keşfe devam et',
    account: 'Hesap', signIn: 'Giriş yap', signUp: 'Kayıt ol', signOut: 'Çıkış yap',
    acctTitle: 'Rotalarını sakla, her cihazda devam et',
    acctText: 'Hesap açmak isteğe bağlı; site hesapsız da tam çalışır. Giriş yaparsan:',
    perk1: 'Keşif rotalarını kaydeder, istediğin zaman kaldığın yerden açarsın.',
    perk2: 'Rota Avı’nda bulduğun yollar tık sayılarıyla birlikte saklanır.',
    perk3: 'Kayıtların, aynı hesapla girdiğin her cihazda görünür.',
    email: 'E-posta', password: 'Şifre', pwHint: 'En az 8 karakter.', forgot: 'Şifremi unuttum', sendReset: 'Sıfırlama bağlantısı gönder',
    checkMail: 'Doğrulama bağlantısını {e} adresine gönderdik. Bağlantıya tıklayınca giriş yapmış olursun.',
    resetSent: '{e} adresine bir hesap kayıtlıysa şifre sıfırlama bağlantısı gönderildi.',
    newPw: 'Yeni şifreni belirle', savePw: 'Şifreyi kaydet', pwSaved: 'Şifren güncellendi.',
    welcome: 'Hoş geldin! Giriş yaptın.', signedInAs: '{e} olarak giriş yaptın.',
    authErrCreds: 'E-posta ya da şifre hatalı.', authErrConfirm: 'E-postanı henüz doğrulamadın. Gelen kutundaki bağlantıya tıkla.',
    authErrExists: 'Bu e-postayla zaten bir hesap var. Giriş yapmayı dene.', authErrWeak: 'Şifre en az 8 karakter olmalı.',
    authErrEmail: 'Geçerli bir e-posta adresi yaz.', authErrRate: 'Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.',
    authErr: 'İşlem tamamlanamadı. Biraz sonra tekrar dene.', sessionGone: 'Oturumun sona erdi. Tekrar giriş yap.',
    saved: 'Kayıtlı rotaların', savedEmpty: 'Henüz kayıtlı rotan yok. Keşifte “Rotayı kaydet”e bas.', savedErr: 'Kayıtlar yüklenemedi.',
    open: 'Aç', del: 'Sil', saveTrail: 'Rotayı kaydet', savePath: 'Yolu kaydet', saving: 'Kaydediliyor…', savedOk: 'Kaydedildi',
    saveFail: 'Kaydedilemedi', saveLimit: 'Kayıt sınırına (200) ulaştın; eskilerden birkaçını sil.', loginToSave: 'Kaydetmek için giriş yap',
    kindTrail: 'Keşif rotası', kindHunt: 'Rota Avı',
    tabGames: 'Oyunlar', gamesIntro: 'Üç oyunun fikri aynı: bir kavramdan diğerine yalnızca Wikipedia bağlantılarıyla git. Nereden başlayacağını bilmiyorsan Rota Avı ile başla.',
    tagHunt: 'Rahat · ilk kez oynayanlara', gHuntText: 'İki tanıdık kavram arasında yol bul. Tık sınırı yok, acele yok; zincirin ne kadar kısaysa o kadar iyi.', gHuntMeta: 'Sınırsız tık · yaklaşık 5 dakika', playHunt: 'Rota Avı başlat',
    tagDaily: 'Herkesle aynı çift', gDailyText: 'Her gün herkes aynı çifti oynar. Tek hakkın var; kazanırsan takma adınla skor tablosuna girersin.', gDailyMeta: 'En fazla {n} tık · günde 1 hak', playDaily: 'Bugünün çiftini oyna',
    tagClick: 'Hızlı · sınırlı tık', gClickText: 'İki kavram, sınırlı tık. Zorluğu sen seç; her zorluğun skoru ayrı tutulur.', gClickMeta: 'Bir tur 1–3 dakika', playClick: 'Oyna',
    difficulty: 'Zorluk', diff_kolay: 'Kolay', diff_normal: 'Normal', diff_zor: 'Zor',
    diffText_kolay: 'Bilinen kavramlar, 6 tık hakkı, 3 kez geri alma.', diffText_normal: 'Tanıdık konulardan kavramlar, 4 tık.', diffText_zor: 'Tamamen rastgele makaleler, 4 tık. Bazen çözülemeyecek kadar zor.',
    statLine: 'Oynanan {p} · Kazanılan {w} · En az tık {b}', changeDiff: 'Zorluğu değiştir',
    howTo: 'Nasıl oynanır?', helpGo: 'Anladım, başlayalım', helpExample: 'Örnek bir zincir, 3 tık:',
    help_click_title: '4 Tık Meydan Okuması nasıl oynanır?',
    help_click_1: 'Bir başlangıç ve bir hedef kavram görürsün. Oyuna başlangıç sayfasında başlarsın.',
    help_click_2: 'Sayfadaki bağlantılardan birine tıkla. Her tık bir hakkını harcar ve seni o sayfaya götürür. Kolay’da 6, Normal ve Zor’da 4 hakkın var.',
    help_click_3: 'Hakların bitmeden hedef sayfaya ulaşırsan kazanırsın. Takılırsan ipuçlarını sırayla aç; bağlantıların ne olduğu da kartlarda yazar.',
    help_hunt_title: 'Rota Avı nasıl oynanır?',
    help_hunt_1: 'Sana iki kavram verilir: başlangıç ve hedef. Başlangıç sayfasından yola çıkarsın.',
    help_hunt_2: 'Bağlantılı kavram kartlarına ya da “Bu sayfadaki tüm bağlantılar” listesine tıklayarak ilerle. Tık sınırı yok; yanlış yola saparsan üstteki zincirden geri dön.',
    help_hunt_3: 'Hedefe ulaşınca “Yol bulundu!” ekranı zincirini gösterir; daha kısa bir yol varsa onu da söyler.',
    help_daily_title: 'Günün meydan okuması nasıl oynanır?',
    help_daily_1: 'Bugün herkes aynı başlangıç ve hedefle oynuyor.',
    help_daily_2: 'Kurallar 4 Tık ile aynı: en fazla 4 tıkla, yalnızca sayfadaki bağlantıları kullanarak hedefe ulaş.',
    help_daily_3: 'Tek hakkın var. Kazanırsan takma adınla skor tablosuna gir; başkalarının rotaları sen bitirince görünür.',
    leadHelp: 'Önce bunlara bak: makalenin girişinde geçen kavramlar ve ne oldukları.',
    previewHint: 'Bir bağlantının üzerine gel ya da sekmeyle seç; ne olduğu burada görünür.', noDesc: 'açıklama yok',
    hints: 'İpuçları', hintNext1: 'İpucu 1: Hedef hangi konularda?', hintNext2: 'İpucu 2: Hedefe hangi sayfalar bağlanıyor?', hintNext3: 'İpucu 3: Buradan nereye gitmeliyim?',
    hint1: 'Hedefin konuları', hint1Text: 'Hedef bu kategorilerde. Bu konulara yakın bir kavrama gitmeye çalış.', hint1None: 'Bu hedefin kategorisi bulunamadı.',
    hint2: 'Hedefe bağlanan sayfalar', hint3: 'Buradan nereye?',
    hint3Here: 'Hedef bu sayfada! Doğrudan tıklayabilirsin:', hint3Yes: 'Bu sayfadaki şu bağlantılar, hedefe bağlanan bir sayfaya götürüyor:',
    hint3No: 'Bu sayfadan hedefe bağlanan bir sayfaya doğrudan geçilemiyor. Önce daha genel bir kavrama git: bir ülke, bir bilim dalı ya da bir dönem.',
    hintDailyNote: 'İpucu kullanırsan skorun tabloda “ipucu” etiketiyle görünür.',
    undo: 'Son tıkı geri al ({n} hak)', undoText: 'Kolay modda yanlış bir tıkı geri alabilirsin; harcanan tık geri gelir.',
    shortTitle: 'En kısa yol', shortLoading: 'Daha kısa bir yol var mı diye bakılıyor…', shortYou: 'En kısa yollardan birini buldun ({n} tık).',
    shortCould: 'Bu çift {n} tıkta da çözülebiliyordu: {p}', shortNone: '2 tıkta giden bir yol bulunamadı; bu çift en az 3 tık istiyor olabilir.',
    shortBoard: 'Bugünün en kısa rotası ({who}, {n} tık): {p}',
    shareResult: 'Sonucu paylaş', shareTitleDaily: 'Kavram Gezgini · Günün meydan okuması #{n} ({d})', shareTitleClick: 'Kavram Gezgini · 4 Tık ({d})',
    shareTitleHunt: 'Kavram Gezgini · Rota Avı', shareHuntLine: '🧭 {a} → {b}: {n} tık',
    tagCls: 'Öğretmenler ve sınıflar', clsTitle: 'Sınıf modu', clsText: 'Öğretmen bir sınıf açar, branşını seçer ve bir tur başlatır. Öğrenciler sınıf koduyla, hesap açmadan aynı turu oynar; sonuçlar öğretmenin paneline düşer.',
    clsCodeLabel: 'Sınıf kodu', clsCodePh: 'ör. K7M2QX', clsJoin: 'Sınıfa katıl', clsTeacherLink: 'Öğretmen paneli',
    branch_ingilizce: 'İngilizce', branch_edebiyat: 'Türkçe / Edebiyat',
    branchText_ingilizce: 'İngilizce Wikipedia’da gündelik kavramlar: aile, hava durumu, okul, yemek, ulaşım…', branchText_edebiyat: 'Türkçe Wikipedia’da yazarlar, şairler, eserler ve edebî dönemler.',
    tpTitle: 'Öğretmen paneli', tpIntro: 'Bir sınıf açın, branşını seçin ve bir tur başlatın. Öğrenciler sınıf koduyla katılır; hesap açmaları ya da e-posta vermeleri gerekmez. Branş, başlangıç ve hedefin seçildiği kavram havuzunu belirler; öğrenciler aradaki bağlantılarda serbesttir.',
    tpLogin: 'Sınıf açmak için giriş yapın. Öğrencilerin hesap açmasına gerek yok.',
    tpNew: 'Yeni sınıf', tpName: 'Sınıfın adı', tpNamePh: 'ör. 9-A İngilizce', tpBranch: 'Branş', tpLimit: 'Tık hakkı', tpCreate: 'Sınıfı aç',
    tpMine: 'Sınıflarım', tpNone: 'Henüz sınıfınız yok. Yukarıdan bir tane açın.', tpClicks: '{n} tık hakkı',
    tpCode: 'Sınıf kodu', tpCodeHelp: 'Öğrenciler bu kodu Oyunlar ekranındaki “Sınıfa katıl” kutusuna yazar ya da şu bağlantıyı açar:', tpCopyLink: 'Bağlantıyı kopyala',
    tpRound: 'Şu anki tur', tpNoRound: 'Henüz tur yok. Öğrenciler oynayabilsin diye bir tur başlatın.', tpNewRound: 'Yeni tur başlat',
    tpAuto: 'Rastgele çift (branş listesinden)', tpManual: 'Çifti ben seçeyim', tpStartRound: 'Turu başlat',
    tpRoundStarted: 'Yeni tur başladı. Öğrenciler sayfayı yenileyince yeni çifti görür.', tpRoundNote: 'Yeni tur başlayınca önceki tura artık sonuç gönderilemez.',
    tpResults: 'Bu turun sonuçları', tpRefresh: 'Yenile', tpNoResults: 'Henüz kimse bitirmedi.', tpNick: 'Takma ad', tpResult: 'Sonuç', tpRoute: 'Rota',
    tpWon: 'Ulaştı · {n} tık', tpLost: 'Ulaşamadı', tpDelete: 'Sınıfı sil', tpDeleteSure: 'Evet, tüm turlar ve sonuçlarla birlikte sil',
    tpDeleteNote: 'Bu işlem geri alınamaz.', tpErr: 'İşlem tamamlanamadı. Biraz sonra tekrar deneyin.', tpLimitErr: 'En fazla 50 sınıf açabilirsiniz.',
    tpPairErr: 'Bu kavramlardan biri Wikipedia’da bulunamadı; başka bir çift seçin.', tpSame: 'Başlangıç ve hedef farklı olmalı.', tpNameErr: 'Sınıfa 2–60 karakterlik bir ad verin.',
    csJoinTitle: 'Sınıfa katıl', csCodeErr: 'Bu kodla bir sınıf bulunamadı. Kodu öğretmeninden kontrol et.', csNoRound: 'Öğretmenin henüz bir tur başlatmadı. Biraz sonra yenile.',
    csRefresh: 'Yenile', csNick: 'Takma adın', csNickHelp: 'Sınıf listesinde bu adla görüneceksin. Gerçek adını yazmak zorunda değilsin.', csPlay: 'Oyna',
    csIntro: '{b} · en fazla {n} tık', csSent: 'Sonucun öğretmenine gönderildi.', csSentRank: 'Sonucun gönderildi; sınıfta {n}. sıradasın.',
    csSending: 'Sonuç gönderiliyor…', csSendErr: 'Sonuç gönderilemedi.', csRetrySend: 'Tekrar gönder', csResend: 'Bu adla gönder',
    csRoundClosed: 'Öğretmenin bu arada yeni bir tur başlattı; bu sonuç kaydedilemedi.',
    cancel: 'Vazgeç',
    csDone: 'Bu turu zaten oynadın. Öğretmenin yeni bir tur başlatınca yeniden oynayabilirsin.', csBoard: 'Sınıf sıralaması', csBoardEmpty: 'Henüz kimse bitirmedi.'
  },
  en: {
    appName: 'Concept Explorer', tabExplore: 'Explore', tabGame: '4-Click Challenge', tabGameShort: '4 Clicks',
    heroTitle: 'Start with one idea and follow where it leads',
    heroText: 'Summaries, images and links come live from Wikipedia on every click. Hop from idea to idea and watch your trail drawn on the map.',
    searchPh: 'Type a concept: Espresso, Black hole…', searchBtn: 'Explore', searchLabel: 'Search for a concept',
    random: 'Random concept', startGame: '4-Click Challenge',
    tryThese: 'Pick a station to start from.',
    trail: 'Your trail', copyTrail: 'Copy trail', clearTrail: 'Clear',
    copied: 'Copied', copyFail: 'Couldn’t copy',
    related: 'Linked concepts', relatedHint: 'Concepts mentioned in the article’s introduction. Pick one to extend your trail.',
    relatedNone: 'This article’s introduction doesn’t link to any other concept.',
    readOn: 'Read on Wikipedia', playFrom: 'Start a challenge from here',
    disambig: 'Disambiguation page', disambigText: 'This name means several things. Pick one below.',
    loading: 'Loading…', notFound: 'No page called “{t}” was found.', didYouMean: 'Did you mean one of these?',
    netErr: 'Couldn’t reach Wikipedia. Check your connection and try again.',
    rateErr: 'Too many requests in a short time. Wait a moment and try again.',
    retry: 'Try again', home: 'Back to home',
    langMissing: 'This concept has no Turkish article, so you’re back on the home page.',
    credit: 'Text and images from Wikipedia, under CC BY-SA.',
    creditApi: 'Concepts come live from the Wikipedia API on every click; today’s challenge and scores are kept in Supabase.',
    gameIntro: 'Get from the start to the target in at most {n} clicks, using only the real links on each page.',
    start: 'Start', target: 'Target', click: 'Click {n}', left: 'Clicks left', here: 'You are here',
    leadLinks: 'Links in the introduction', allLinks: 'All links', filterPh: 'Filter links…',
    nLinks: '{n} links', showMore: 'Show more', noMatch: 'No matching links.', noLinks: 'This page links to no other article. Try a new round.',
    newRound: 'New round', skip: 'Skip this pair', retryPair: 'Retry this pair', share: 'Copy link to this round',
    hint: 'Hint: pages that link to the target', hintText: 'These pages link to the target. Links marked in yellow are also on your current page.', hintNone: 'No pages linking to the target were found.',
    win: 'You made it in {n} clicks!', lose: 'Out of clicks. The target was “{t}”.',
    route: 'Your route', exploreTarget: 'Explore the target', hintUsed: 'Hint used.',
    stats: 'Your record', played: 'Played', won: 'Won', streak: 'Streak', best: 'Fewest clicks',
    pairLoading: 'Picking two random concepts…', pairFail: 'Couldn’t find a usable pair. Try again.',
    modeRandom: 'Random round', modeDaily: 'Today’s challenge',
    dailyIntro: 'Everyone plays the same pair today. You get one try: reach the target in at most {n} clicks and put your nickname on the leaderboard.',
    dailyLoading: 'Fetching today’s pair…', dailyErr: 'Today’s challenge couldn’t load right now. You can play a random round instead.',
    dailyDone: 'You’ve played today’s challenge. A new pair comes tomorrow.', playRandom: 'Play a random round',
    board: 'Today’s leaderboard', boardEmpty: 'No scores yet. Be the first!', boardErr: 'The leaderboard couldn’t load.',
    routeHidden: 'Routes appear once you finish today’s round.', clicksN: '{n} clicks', hintTag: 'hint',
    nickLabel: 'Your nickname', nickPh: 'e.g. Explorer_34', submit: 'Submit score', submitting: 'Checking your route on Wikipedia…',
    submitted: 'You’re number {n} on the leaderboard!', errNickTaken: 'That nickname was already used today. Try another.',
    errNick: 'Nicknames are 2–24 characters: letters, digits, spaces and _ . -',
    errStep: 'Your route couldn’t be verified (step {n}). The page may have changed meanwhile.', errSubmit: 'Couldn’t submit the score. Try again shortly.',
    shareDaily: 'Share today’s challenge',
    crumbs: 'Your chain of associations', allHere: 'All links on this page',
    huntName: 'Path Hunt', huntStart: 'Start a Path Hunt', huntStop: 'End the Path Hunt', huntNew: 'New pair',
    huntIntro: 'Start at “{a}” and reach “{b}” by clicking links only. No click limit, but the shorter your chain, the better.',
    huntPicking: 'Picking two concepts…', huntFail: 'Couldn’t set up a pair. Try again.',
    huntSoFar: '{n} clicks so far', huntBest: 'Your best for this pair: {n} clicks', backToStart: 'Back to start',
    found: 'Path Found!', foundText: 'You linked “{a}” to “{b}” in {n} clicks.', foundTime: 'Time: {t}',
    copyPath: 'Copy the path', keepExploring: 'Keep exploring',
    account: 'Account', signIn: 'Sign in', signUp: 'Sign up', signOut: 'Sign out',
    acctTitle: 'Keep your trails and pick up on any device',
    acctText: 'An account is optional; the site works fully without one. If you sign in:',
    perk1: 'Save your exploration trails and reopen them where you left off.',
    perk2: 'Paths you find in Path Hunt are kept with their click counts.',
    perk3: 'Your saves show up on every device you sign in on.',
    email: 'Email', password: 'Password', pwHint: 'At least 8 characters.', forgot: 'Forgot password', sendReset: 'Send reset link',
    checkMail: 'We sent a confirmation link to {e}. Click it and you’re signed in.',
    resetSent: 'If {e} has an account, a password reset link is on its way.',
    newPw: 'Set a new password', savePw: 'Save password', pwSaved: 'Your password was updated.',
    welcome: 'Welcome! You’re signed in.', signedInAs: 'Signed in as {e}.',
    authErrCreds: 'Wrong email or password.', authErrConfirm: 'You haven’t confirmed your email yet. Click the link in your inbox.',
    authErrExists: 'An account with this email already exists. Try signing in.', authErrWeak: 'Passwords need at least 8 characters.',
    authErrEmail: 'Enter a valid email address.', authErrRate: 'Too many attempts. Wait a moment and try again.',
    authErr: 'That didn’t work. Try again shortly.', sessionGone: 'Your session ended. Sign in again.',
    saved: 'Your saved trails', savedEmpty: 'No saved trails yet. Press “Save trail” while exploring.', savedErr: 'Your saves couldn’t load.',
    open: 'Open', del: 'Delete', saveTrail: 'Save trail', savePath: 'Save path', saving: 'Saving…', savedOk: 'Saved',
    saveFail: 'Couldn’t save', saveLimit: 'You’ve hit the 200-save limit; delete a few old ones.', loginToSave: 'Sign in to save',
    kindTrail: 'Exploration trail', kindHunt: 'Path Hunt',
    tabGames: 'Games', gamesIntro: 'All three games share one idea: get from one concept to another using only Wikipedia’s links. Not sure where to start? Try Path Hunt.',
    tagHunt: 'Relaxed · great for a first game', gHuntText: 'Find a path between two familiar concepts. No click limit, no rush; the shorter your chain, the better.', gHuntMeta: 'Unlimited clicks · about 5 minutes', playHunt: 'Start a Path Hunt',
    tagDaily: 'Same pair for everyone', gDailyText: 'Everyone plays the same pair each day. You get one try; win and your nickname goes on the leaderboard.', gDailyMeta: 'At most {n} clicks · 1 try a day', playDaily: 'Play today’s pair',
    tagClick: 'Quick · limited clicks', gClickText: 'Two concepts, a few clicks. Pick a difficulty; each one keeps its own record.', gClickMeta: 'A round takes 1–3 minutes', playClick: 'Play',
    difficulty: 'Difficulty', diff_kolay: 'Easy', diff_normal: 'Normal', diff_zor: 'Hard',
    diffText_kolay: 'Well-known concepts, 6 clicks, 3 undos.', diffText_normal: 'Concepts from familiar topics, 4 clicks.', diffText_zor: 'Completely random articles, 4 clicks. Sometimes close to impossible.',
    statLine: 'Played {p} · Won {w} · Fewest clicks {b}', changeDiff: 'Change difficulty',
    howTo: 'How to play', helpGo: 'Got it, let’s play', helpExample: 'An example chain, 3 clicks:',
    help_click_title: 'How to play the 4-Click Challenge',
    help_click_1: 'You get a start concept and a target. You begin on the start page.',
    help_click_2: 'Click one of the links on the page. Each click uses up one move and takes you to that page. You get 6 moves on Easy, 4 on Normal and Hard.',
    help_click_3: 'Reach the target page before your moves run out and you win. Stuck? Open the hints one by one; the link cards also tell you what each link is.',
    help_hunt_title: 'How to play Path Hunt',
    help_hunt_1: 'You get two concepts: a start and a target. You set off from the start page.',
    help_hunt_2: 'Move on by clicking the linked-concept cards or the “All links on this page” list. There’s no click limit; if you go the wrong way, step back using the chain at the top.',
    help_hunt_3: 'When you reach the target, “Path Found!” shows your chain and tells you if a shorter one exists.',
    help_daily_title: 'How to play today’s challenge',
    help_daily_1: 'Everyone plays the same start and target today.',
    help_daily_2: 'The rules match the 4-Click Challenge: reach the target in at most 4 clicks, using only the links on each page.',
    help_daily_3: 'You get one try. Win and put your nickname on the leaderboard; other people’s routes appear once you finish.',
    leadHelp: 'Start here: concepts from the article’s introduction, with what each one is.',
    previewHint: 'Hover over a link or tab to it to see what it is here.', noDesc: 'no description',
    hints: 'Hints', hintNext1: 'Hint 1: What topics is the target in?', hintNext2: 'Hint 2: Which pages link to the target?', hintNext3: 'Hint 3: Where should I go from here?',
    hint1: 'The target’s topics', hint1Text: 'The target is in these categories. Head for a concept close to them.', hint1None: 'No categories were found for this target.',
    hint2: 'Pages linking to the target', hint3: 'Where to from here?',
    hint3Here: 'The target is on this page! You can click it directly:', hint3Yes: 'These links on this page lead straight to a page that links to the target:',
    hint3No: 'Nothing on this page leads straight to a page linking to the target. Go somewhere more general first: a country, a field of science or a period.',
    hintDailyNote: 'If you use a hint, your score shows a “hint” tag on the leaderboard.',
    undo: 'Undo last click ({n} left)', undoText: 'On Easy you can take back a wrong click; you get the move back.',
    shortTitle: 'Shortest path', shortLoading: 'Checking for a shorter path…', shortYou: 'You found one of the shortest paths ({n} clicks).',
    shortCould: 'This pair could be solved in {n} clicks: {p}', shortNone: 'No 2-click path turned up; this pair may need at least 3 clicks.',
    shortBoard: 'Today’s shortest route ({who}, {n} clicks): {p}',
    shareResult: 'Share result', shareTitleDaily: 'Kavram Gezgini · Daily challenge #{n} ({d})', shareTitleClick: 'Kavram Gezgini · 4 Clicks ({d})',
    shareTitleHunt: 'Kavram Gezgini · Path Hunt', shareHuntLine: '🧭 {a} → {b}: {n} clicks',
    tagCls: 'Teachers and classes', clsTitle: 'Class mode', clsText: 'A teacher opens a class, picks a subject and starts a round. Students join with the class code, without accounts, and play the same round; results land in the teacher’s panel.',
    clsCodeLabel: 'Class code', clsCodePh: 'e.g. K7M2QX', clsJoin: 'Join class', clsTeacherLink: 'Teacher panel',
    branch_ingilizce: 'English', branch_edebiyat: 'Turkish literature',
    branchText_ingilizce: 'Everyday concepts on English Wikipedia: family, weather, school, food, transport…', branchText_edebiyat: 'Writers, poets, works and literary periods on Turkish Wikipedia.',
    tpTitle: 'Teacher panel', tpIntro: 'Open a class, pick its subject and start a round. Students join with the class code; they don’t need an account or an email address. The subject sets the pool the start and target come from; students are free to use any links in between.',
    tpLogin: 'Sign in to open a class. Students don’t need accounts.',
    tpNew: 'New class', tpName: 'Class name', tpNamePh: 'e.g. 9-A English', tpBranch: 'Subject', tpLimit: 'Clicks allowed', tpCreate: 'Open class',
    tpMine: 'My classes', tpNone: 'You have no classes yet. Open one above.', tpClicks: '{n} clicks allowed',
    tpCode: 'Class code', tpCodeHelp: 'Students type this code into “Join class” on the Games page, or open this link:', tpCopyLink: 'Copy link',
    tpRound: 'Current round', tpNoRound: 'No round yet. Start one so students can play.', tpNewRound: 'Start a new round',
    tpAuto: 'Random pair (from the subject list)', tpManual: 'Let me pick the pair', tpStartRound: 'Start round',
    tpRoundStarted: 'New round started. Students see the new pair when they refresh.', tpRoundNote: 'Once a new round starts, results can no longer be sent for the previous one.',
    tpResults: 'Results for this round', tpRefresh: 'Refresh', tpNoResults: 'Nobody has finished yet.', tpNick: 'Nickname', tpResult: 'Result', tpRoute: 'Route',
    tpWon: 'Reached · {n} clicks', tpLost: 'Didn’t reach', tpDelete: 'Delete class', tpDeleteSure: 'Yes, delete it with all rounds and results',
    tpDeleteNote: 'This can’t be undone.', tpErr: 'That didn’t work. Try again shortly.', tpLimitErr: 'You can open at most 50 classes.',
    tpPairErr: 'One of these concepts wasn’t found on Wikipedia; pick another pair.', tpSame: 'Start and target must be different.', tpNameErr: 'Give the class a name of 2–60 characters.',
    csJoinTitle: 'Join a class', csCodeErr: 'No class has this code. Check it with your teacher.', csNoRound: 'Your teacher hasn’t started a round yet. Refresh in a bit.',
    csRefresh: 'Refresh', csNick: 'Your nickname', csNickHelp: 'You’ll appear on the class list under this name. It doesn’t have to be your real name.', csPlay: 'Play',
    csIntro: '{b} · at most {n} clicks', csSent: 'Your result was sent to your teacher.', csSentRank: 'Result sent; you’re number {n} in the class.',
    csSending: 'Sending your result…', csSendErr: 'Your result couldn’t be sent.', csRetrySend: 'Send again', csResend: 'Send with this name',
    csRoundClosed: 'Your teacher started a new round in the meantime; this result couldn’t be saved.',
    cancel: 'Cancel',
    csDone: 'You’ve already played this round. You can play again when your teacher starts a new one.', csBoard: 'Class ranking', csBoardEmpty: 'Nobody has finished yet.'
  }
};
const EXAMPLES = {
  tr: [['Espresso', 'Kahve', 'Kafein', 'Uyku'], ['Ay', 'Apollo 11', 'Neil Armstrong', 'Kara delik'], ['Mimar Sinan', 'Süleymaniye Camii', 'Lale Devri', 'Fotosentez']],
  en: [['Espresso', 'Coffee', 'Caffeine', 'Sleep'], ['Moon', 'Apollo 11', 'Neil Armstrong', 'Black hole'], ['Sourdough', 'Bread', 'Tulip mania', 'Photosynthesis']]
};
// Rota Avı (Path Hunt): 30 eğlenceli kavram; her turda bunlardan rastgele ikisi seçilir.
// Başlıklar o dildeki Wikipedia makalesinin adıdır; yönlendirmeler çözülür, bulunamayan ya da anlam ayrımı olan atlanır.
const CURATED = [
  ['VII. Kleopatra', 'Cleopatra'], ['Caz', 'Jazz'], ['Fotosentez', 'Photosynthesis'], ['Ramen', 'Ramen'], ['Tetris', 'Tetris'],
  ['Yanardağ', 'Volcano'], ['Pizza', 'Pizza'], ['Ahtapot', 'Octopus'], ['Mona Lisa', 'Mona Lisa'], ['Satranç', 'Chess'],
  ['Kara delik', 'Black hole'], ['Kahve', 'Coffee'], ['Dinozor', 'Dinosaur'], ['Ay', 'Moon'], ['Leonardo da Vinci', 'Leonardo da Vinci'],
  ['Çikolata', 'Chocolate'], ['Olimpiyat Oyunları', 'Olympic Games'], ['Mısır piramitleri', 'Egyptian pyramids'], ['Samuray', 'Samurai'], ['Vikingler', 'Vikings'],
  ['Bal arısı', 'Western honey bee'], ['İnternet', 'Internet'], ['Lale', 'Tulip'], ['Penguen', 'Penguin'], ['The Beatles', 'The Beatles'],
  ['Elektrik', 'Electricity'], ['İpek Yolu', 'Silk Road'], ['Futbol', 'Association football'], ['Wolfgang Amadeus Mozart', 'Wolfgang Amadeus Mozart'], ['Gökkuşağı', 'Rainbow']
].map(([tr, en]) => ({ tr, en }));
// Sınıf modu branşları: başlangıç ve hedef bu listelerden seçilir. Branş, Wikipedia dilini de belirler.
const BRANCHES = {
  ingilizce: { lang: 'en', list: [
    'Family', 'Breakfast', 'Weather', 'Association football', 'Dog', 'Cat', 'School', 'Teacher', 'Hospital', 'Airport',
    'Train', 'Bicycle', 'Birthday', 'Christmas', 'Pizza', 'Coffee', 'Rain', 'Winter', 'Beach', 'Mountain',
    'Library', 'Music', 'Guitar', 'Film', 'Television', 'Smartphone', 'Supermarket', 'Restaurant', 'Zoo', 'Sun'
  ] },
  edebiyat: { lang: 'tr', list: [
    'Yunus Emre', 'Fuzûlî', 'Bâkî', 'Karacaoğlan', 'Âşık Veysel', 'Namık Kemal', 'Şinasi', 'Tevfik Fikret', 'Halit Ziya Uşaklıgil', 'Mehmet Âkif Ersoy',
    'Ömer Seyfettin', 'Ziya Gökalp', 'Halide Edib Adıvar', 'Reşat Nuri Güntekin', 'Yahya Kemal Beyatlı', 'Nâzım Hikmet', 'Sabahattin Ali', 'Sait Faik Abasıyanık', 'Orhan Veli Kanık', 'Ahmet Hamdi Tanpınar',
    'Cahit Sıtkı Tarancı', 'Yaşar Kemal', 'Oğuz Atay', 'Orhan Pamuk', 'Kürk Mantolu Madonna', 'İnce Memed', 'Kutadgu Bilig', 'Divan edebiyatı', 'İkinci Yeni', 'Peyami Safa'
  ] }
};
const NS = new Set(['dosya','file','image','resim','kategori','category','vikipedi','wikipedia','şablon','template','yardım','help','portal','özel','special','kullanıcı','user','tartışma','talk','modül','module','taslak','draft','mediawiki','vikisözlük','wiktionary']);
const MONTHS = /^(\d{1,2} (ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)|(january|february|march|april|may|june|july|august|september|october|november|december) \d{1,2})$/i;

/* ---------- small helpers ---------- */
const $ = s => document.querySelector(s);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
// Wikipedia dili normalde arayüz dilidir; sınıf modunda sınıfın branşı belirler (ör. İngilizce sınıfı, Türkçe arayüz).
let wikiLang = null;
const wl = () => wikiLang || lang;
// Pulse state: while any fetch() is in flight, <body> gets .loading (a moving bar under the header, pulsing skeletons).
let inFlight = 0;
function busy(on) {
  inFlight = Math.max(0, inFlight + (on ? 1 : -1));
  document.body.classList.toggle('loading', inFlight > 0);
}
let lang = STR[store.get('kg_lang', 'tr')] ? store.get('kg_lang', 'tr') : 'tr';
const t = (k, v = {}) => (STR[lang][k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');

// Build DOM without innerHTML: every Wikipedia string goes in as text.
function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) n.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return n;
}
const SVGNS = 'http://www.w3.org/2000/svg';
function sv(tag, attrs = {}, text) {
  const n = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  return n;
}
const safeImg = s => (typeof s === 'string' && s.startsWith('https://')) ? s : null;
const wikiUrl = (title, L = wl()) => `https://${L}.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;
function clip(text, max) {
  if (!text) return '';
  const s = text.replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  return end > max * 0.5 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + '…';
}
async function copyText(text, btn) {
  const label = btn.textContent;
  try { await navigator.clipboard.writeText(text); btn.textContent = t('copied'); }
  catch (e) { btn.textContent = t('copyFail'); }
  setTimeout(() => { btn.textContent = label; }, 1600);
}
// Wordle tarzı sonuç: rotayı açık etmeden yalnızca kareler.
//   kazanınca: her ara tık 🟦, hedefe varış 🟩, kullanılmayan haklar ⬜   ·   kaybedince: 🟦…🟥
const LAUNCH_DAY = '2026-12-01';
const dayNumber = day => Math.round((Date.parse(day + 'T00:00:00Z') - Date.parse(LAUNCH_DAY + 'T00:00:00Z')) / 864e5) + 1;
const fmtDay = day => new Date(day + 'T12:00:00Z').toLocaleDateString(lang, { day: 'numeric', month: 'long', timeZone: 'UTC' });
const resultGrid = (won, clicks, limit) => won
  ? '🟦'.repeat(Math.max(0, clicks - 1)) + '🟩' + '⬜'.repeat(Math.max(0, limit - clicks))
  : '🟦'.repeat(Math.max(0, limit - 1)) + '🟥';
async function shareResultText(text, btn) {
  // Telefonda sistemin paylaşım menüsü, masaüstünde panoya kopyalama
  if (navigator.share && matchMedia('(hover: none)').matches) {
    try { await navigator.share({ text }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  copyText(text, btn);
}
const isDisambig = p => !!(p && p.pageprops && 'disambiguation' in p.pageprops);

/* ---------- Wikipedia API ---------- */
class ApiError extends Error { constructor(kind, msg) { super(msg || kind); this.kind = kind; } }
const cache = new Map();
let agentOk = true; // drop the Api-User-Agent header if a browser or proxy rejects it

async function api(params, { L = wl(), fresh = false } = {}) {
  const url = new URL(`https://${L}.wikipedia.org/w/api.php`);
  for (const [k, v] of Object.entries({ format: 'json', formatversion: '2', origin: '*', ...params })) url.searchParams.set(k, v);
  const key = url.toString();
  if (!fresh && cache.has(key)) return cache.get(key);
  const job = (async () => {
    let res;
    busy(true);
    try {
      try { res = await fetch(key, agentOk ? { headers: { 'Api-User-Agent': API_AGENT } } : {}); }
      catch (e) {
        if (!agentOk) throw new ApiError('net');
        agentOk = false;
        try { res = await fetch(key); } catch (e2) { throw new ApiError('net'); }
      }
    } finally { busy(false); }
    if (res.status === 429) throw new ApiError('rate');
    if (!res.ok) throw new ApiError('net', 'HTTP ' + res.status);
    const j = await res.json();
    if (j.error) {
      if (j.error.code === 'missingtitle' || j.error.code === 'invalidtitle') throw new ApiError('missing');
      if (j.error.code === 'ratelimited') throw new ApiError('rate');
      throw new ApiError('net', j.error.info);
    }
    return j;
  })();
  if (!fresh) { cache.set(key, job); job.catch(() => cache.delete(key)); }
  return job;
}

// Summaries for up to 20 titles in one request. Returns a lookup that follows normalisation and redirects.
async function summaries(titles, L = wl()) {
  const list = [...new Set(titles.filter(Boolean))].slice(0, 20);
  if (!list.length) return () => null;
  const j = await api({
    action: 'query', prop: 'extracts|pageimages|description|pageprops', titles: list.join('|'), redirects: '1',
    exintro: '1', explaintext: '1', exlimit: 'max', piprop: 'thumbnail', pithumbsize: '480', ppprop: 'disambiguation'
  }, { L });
  const q = j.query || {};
  const map = new Map((q.pages || []).map(p => [p.title, p]));
  const norm = new Map((q.normalized || []).map(x => [x.from, x.to]));
  const redir = new Map((q.redirects || []).map(x => [x.from, x.to]));
  return title => {
    let n = norm.get(title) || title;
    n = redir.get(n) || n;
    const p = map.get(n);
    return p && !p.missing && !p.invalid ? p : null;
  };
}

// Links in the opening section, in the order they appear in the text.
async function leadLinks(title, L = wl()) {
  const j = await api({ action: 'parse', page: title, prop: 'text', section: '0', redirects: '1', disableeditsection: '1' }, { L });
  const resolved = j.parse.title;
  const doc = new DOMParser().parseFromString(j.parse.text || '', 'text/html'); // parsed only, never inserted or executed
  const root = doc.querySelector('.mw-parser-output') || doc.body;
  const out = [], seen = new Set([resolved]);
  const take = sel => {
    for (const a of root.querySelectorAll(sel)) {
      if (a.closest('table, .infobox, .hatnote, .dablink, .navbox, sup, .reference, figure, .thumb, .mw-empty-elt, .noprint')) continue;
      if (a.classList.contains('new') || a.classList.contains('mw-selflink')) continue;
      const href = a.getAttribute('href') || '';
      if (!href.startsWith('/wiki/')) continue;
      let name;
      try { name = decodeURIComponent(href.slice(6).split('#')[0]).replace(/_/g, ' '); } catch (e) { continue; }
      if (!name || seen.has(name) || badTitle(name)) continue;
      seen.add(name); out.push(name);
    }
  };
  take(':scope > p a');
  if (out.length < 12) take(':scope > ul a, :scope > ol a, :scope > dl a');
  return { title: resolved, links: out };
}
function badTitle(name) {
  const i = name.indexOf(':');
  if (i > 0) {
    const pre = name.slice(0, i).trim().toLowerCase();
    if (NS.has(pre) || /^[a-z-]{1,12}$/.test(pre)) return true; // namespaces and interwiki prefixes
  }
  return /^\d{1,4}$/.test(name) || /^\d{3,4}'?(ler|lar|s)$/i.test(name) || MONTHS.test(name);
}

// Every article link on the page (for the challenge), alphabetical.
async function allLinks(title, L = wl()) {
  const j = await api({ action: 'parse', page: title, prop: 'links', redirects: '1' }, { L });
  const names = (j.parse.links || []).filter(x => x.ns === 0 && x.exists !== false).map(x => x.title);
  return [...new Set(names)].sort((a, b) => a.localeCompare(b, L));
}
async function randomTitles(n, L = wl()) {
  const j = await api({ action: 'query', list: 'random', rnnamespace: '0', rnlimit: String(n) }, { L, fresh: true });
  return (j.query.random || []).map(r => r.title);
}
async function prefixSearch(q, L = wl()) {
  const j = await api({ action: 'query', list: 'prefixsearch', pssearch: q, pslimit: '7', psnamespace: '0' }, { L });
  return (j.query.prefixsearch || []).map(r => r.title);
}
async function fullSearch(q, L = wl()) {
  const j = await api({ action: 'query', list: 'search', srsearch: q, srlimit: '6', srnamespace: '0', srprop: '' }, { L });
  return (j.query.search || []).map(r => r.title);
}
async function langLink(title, from, to) {
  const j = await api({ action: 'query', prop: 'langlinks', titles: title, redirects: '1', lllang: to }, { L: from });
  const p = (j.query.pages || [])[0];
  return p && p.langlinks && p.langlinks[0] ? p.langlinks[0].title : null;
}
async function backlinks(title, L = wl(), n = 30) {
  const j = await api({ action: 'query', list: 'backlinks', bltitle: title, blnamespace: '0', bllimit: String(n), blfilterredir: 'nonredirects' }, { L });
  return (j.query.backlinks || []).map(b => b.title);
}
// Görünür (gizli olmayan) kategoriler, önek olmadan: "Kategori:Video oyunları" -> "Video oyunları"
async function categories(title, L = wl()) {
  const j = await api({ action: 'query', prop: 'categories', titles: title, redirects: '1', clshow: '!hidden', cllimit: '30' }, { L });
  const p = (j.query.pages || [])[0];
  return ((p && p.categories) || []).map(c => String(c.title).replace(/^[^:]+:/, ''));
}

/* ---------- Supabase ---------- */
async function fnCall(path, body) {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/kavram-gezgini/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: body ? { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' } : { apikey: SUPABASE_KEY },
    body: body ? JSON.stringify(body) : undefined
  });
  let data = {};
  try { data = await res.json(); } catch (e) {}
  if (!res.ok) { const err = new ApiError('fn', data.error); err.code = data.error; err.data = data; throw err; }
  return data;
}
async function leaderboard(day, L = lang) {
  const u = new URL(SUPABASE_URL + '/rest/v1/scores');
  const q = { select: 'nickname,clicks,used_hint,path,created_at', lang: 'eq.' + L, mode: 'eq.daily', day: 'eq.' + day, order: 'clicks.asc,created_at.asc', limit: '20' };
  for (const [k, v] of Object.entries(q)) u.searchParams.set(k, v);
  const res = await fetch(u, { headers: { apikey: SUPABASE_KEY } });
  if (!res.ok) throw new ApiError('net');
  return res.json();
}
const dailyKey = (day, L = lang) => `kg_daily_${L}_${day}`;
function dailyRecord(day, L = lang) { try { return JSON.parse(store.get(dailyKey(day, L), 'null')); } catch (e) { return null; } }

/* ---------- isteğe bağlı hesap: Supabase Auth (REST, kütüphanesiz) ---------- */
// Oturum localStorage'da durur (supabase-js de aynısını yapar). Erişim anahtarı süresi dolunca yenilenir.
const auth = {
  s: null,
  load() {
    try {
      const v = JSON.parse(store.get('kg_session', 'null'));
      if (v && typeof v.access_token === 'string' && typeof v.refresh_token === 'string' && v.user && v.user.id) this.s = v;
    } catch (e) { this.s = null; }
  },
  save(s) {
    this.s = s || null;
    if (this.s) store.set('kg_session', JSON.stringify(this.s)); else store.del('kg_session');
    renderAcct();
  },
  get user() { return this.s ? this.s.user : null; }
};
const authRedirect = () => /^https?:$/.test(location.protocol) ? location.origin + location.pathname : SITE_URL;
async function authReq(path, body, bearer, method = 'POST') {
  busy(true);
  try {
    const headers = { apikey: SUPABASE_KEY };
    if (body) headers['Content-Type'] = 'application/json';
    if (bearer) headers.Authorization = 'Bearer ' + bearer;
    const res = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
    let data = {};
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) {
      const err = new ApiError('auth', data.msg || data.error_description || data.message);
      err.status = res.status; err.code = data.error_code || data.code || data.error || '';
      throw err;
    }
    return data;
  } catch (e) { throw e instanceof ApiError ? e : new ApiError('net'); }
  finally { busy(false); }
}
const toSession = d => (d && d.access_token && d.user) ? {
  access_token: d.access_token, refresh_token: d.refresh_token,
  expires_at: Number(d.expires_at) || Math.floor(Date.now() / 1000) + (Number(d.expires_in) || 3600),
  user: { id: String(d.user.id), email: String(d.user.email || '') }
} : null;
let refreshing = null;
async function accessToken() {
  const s = auth.s;
  if (!s) return null;
  if (s.expires_at - 60 > Date.now() / 1000) return s.access_token;
  refreshing = refreshing || authReq('token?grant_type=refresh_token', { refresh_token: s.refresh_token })
    .then(d => { auth.save(toSession(d)); return auth.s && auth.s.access_token; })
    .catch(e => { if (e.kind === 'auth') auth.save(null); return null; })
    .finally(() => { refreshing = null; });
  return refreshing;
}
function authMessage(e) {
  const c = String(e && e.code || '');
  if (e && e.kind === 'net') return t('netErr');
  if (e && e.status === 429 || c.startsWith('over_')) return t('authErrRate');
  if (c === 'invalid_credentials' || c === 'invalid_grant') return t('authErrCreds');
  if (c === 'email_not_confirmed') return t('authErrConfirm');
  if (c === 'user_already_exists' || c === 'email_exists') return t('authErrExists');
  if (c === 'weak_password') return t('authErrWeak');
  if (c === 'email_address_invalid' || c === 'validation_failed') return t('authErrEmail');
  return t('authErr');
}
// Kayıtlı rotalar: PostgREST üzerinden, kullanıcının kendi anahtarıyla. RLS yalnızca kendi satırlarını gösterir.
async function rest(path, { method = 'GET', body, prefer = 'return=minimal' } = {}) {
  const tok = await accessToken();
  if (!tok) throw new ApiError('noauth');
  busy(true);
  try {
    const headers = { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + tok };
    if (body) { headers['Content-Type'] = 'application/json'; headers.Prefer = prefer; }
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
    if (res.status === 401) { auth.save(null); throw new ApiError('noauth'); }
    if (!res.ok) {
      let d = {};
      try { d = await res.json(); } catch (e) {}
      const err = new ApiError('net', 'HTTP ' + res.status); err.code = String(d.message || '');
      throw err;
    }
    return method === 'GET' || prefer === 'return=representation' ? res.json() : null;
  } catch (e) { throw e instanceof ApiError ? e : new ApiError('net'); }
  finally { busy(false); }
}
const savedTrails = () => rest('saved_trails?select=id,created_at,lang,kind,path,start_title,target_title,clicks&order=created_at.desc&limit=200');
const saveTrailRow = row => rest('saved_trails', { method: 'POST', body: row });
const deleteTrailRow = id => rest('saved_trails?id=eq.' + encodeURIComponent(id), { method: 'DELETE' });

// "Rotayı kaydet" düğmesi: girişliyse kaydeder, değilse hesap sayfasına götürür.
function saveButton(labelKey, getRow) {
  if (!auth.user) return el('a', { class: 'btn', href: '#hesap', text: t('loginToSave') });
  const b = el('button', { class: 'btn', type: 'button', text: t(labelKey) });
  b.addEventListener('click', async () => {
    b.disabled = true; b.textContent = t('saving');
    try { await saveTrailRow(getRow()); b.textContent = t('savedOk'); }
    catch (e) {
      b.disabled = false;
      b.textContent = e.kind === 'noauth' ? t('sessionGone') : /saved_trails_limit/.test(e.code || '') ? t('saveLimit') : t('saveFail');
      if (e.kind !== 'noauth') setTimeout(() => { b.textContent = t(labelKey); }, 2400);
    }
  });
  return b;
}

/* ---------- shared pieces ---------- */
const view = $('#view');
let navTok = 0;
function mount(...nodes) { view.replaceChildren(...nodes); }
function errorBox(e, retry, title) {
  const kind = e && e.kind;
  const box = el('div', { class: 'msg', role: 'alert' },
    el('p', { text: kind === 'missing' ? t('notFound', { t: title }) : kind === 'rate' ? t('rateErr') : t('netErr') }));
  const row = el('div', { class: 'row' });
  if (kind !== 'missing') row.append(el('button', { class: 'btn red', type: 'button', text: t('retry'), onclick: retry }));
  row.append(el('a', { class: 'btn', href: '#', text: t('home') }));
  box.append(row);
  if (kind === 'missing' && title) {
    const tok = navTok;
    fullSearch(title).then(list => {
      if (tok !== navTok || !list.length) return;
      box.append(el('p', { class: 'small', text: t('didYouMean') }),
        el('div', { class: 'row' }, list.map(x => el('a', { class: 'btn', href: exploreHash([x]), text: x }))));
    }).catch(() => {});
  }
  return box;
}
function searchForm(compact) {
  const input = el('input', { type: 'search', placeholder: t('searchPh'), 'aria-label': t('searchLabel'), autocomplete: 'off', id: compact ? 'q2' : 'q' });
  const list = el('ul', { class: 'sugg', hidden: true, role: 'listbox' });
  let timer, seq = 0;
  const close = () => { list.hidden = true; };
  input.addEventListener('input', () => {
    clearTimeout(timer);
    const q = input.value.trim();
    if (q.length < 2) { close(); return; }
    timer = setTimeout(async () => {
      const my = ++seq;
      try {
        const res = await prefixSearch(q);
        if (my !== seq) return;
        list.replaceChildren(...res.map(x => el('li', {}, el('button', { type: 'button', text: x, onclick: () => { close(); location.hash = exploreHash([x]); } }))));
        list.hidden = !res.length;
      } catch (e) { close(); }
    }, 250);
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowDown' && !list.hidden) { e.preventDefault(); list.querySelector('button')?.focus(); }
  });
  list.addEventListener('keydown', e => {
    const items = [...list.querySelectorAll('button')], i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[Math.min(items.length - 1, i + 1)]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); (i <= 0 ? input : items[i - 1]).focus(); }
    if (e.key === 'Escape') { close(); input.focus(); }
  });
  const form = el('form', { class: 'search' + (compact ? ' compact' : ''), role: 'search', onsubmit: e => {
    e.preventDefault(); const q = input.value.trim(); if (!q) return; close(); location.hash = exploreHash([q]);
  } }, input, el('button', { class: 'btn red', type: 'submit', text: t('searchBtn') }), list);
  form.addEventListener('focusout', e => { if (!form.contains(e.relatedTarget)) close(); });
  return form;
}
async function goRandom(btn) {
  if (btn) btn.disabled = true;
  try { const [x] = await randomTitles(1); location.hash = exploreHash([x]); }
  catch (e) { mount(el('div', { class: 'band' }, errorBox(e, () => goRandom()))); }
  finally { if (btn) btn.disabled = false; }
}

/* ---------- metro map (trail and home picture) ---------- */
const LINE_COLORS = ['var(--red)', 'var(--blue)', '#7a3fc1', '#e07800', '#0d8a8a'];
// roots: [{title, kids:[...]}]. onPick(node). current: node or null.
function drawMap(svg, roots, { current = null, onPick, minH = 120 } = {}) {
  const rowH = 70, pad = 22;
  let row = 0, maxD = 0;
  const all = [];
  const place = (n, d, color) => {
    n._d = d; n._c = color; maxD = Math.max(maxD, d); all.push(n);
    if (!n.kids.length) { n._r = row++; return; }
    n.kids.forEach(k => place(k, d + 1, color));
    n._r = n.kids[0]._r;
  };
  roots.forEach((r, i) => place(r, 0, LINE_COLORS[i % LINE_COLORS.length]));
  const avail = svg.parentElement.clientWidth || 600;
  const colW = Math.max(132, Math.min(190, (avail - pad * 2) / Math.max(1, maxD + 0.6)));
  const W = Math.max(avail, pad * 2 + maxD * colW + 120);
  const H = Math.max(minH, pad + row * rowH + 18);
  const X = n => pad + 40 + n._d * colW, Y = n => pad + 8 + n._r * rowH;
  svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.replaceChildren();
  const lines = sv('g'), stations = sv('g');
  svg.append(lines, stations);
  for (const n of all) for (const k of n.kids) {
    const x1 = X(n), y1 = Y(n), x2 = X(k), y2 = Y(k);
    const d = y1 === y2 ? `M${x1},${y1}H${x2}` : `M${x1},${y1}H${x1 + 20}V${y2 - 18}Q${x1 + 20},${y2} ${x1 + 38},${y2}H${x2}`;
    lines.append(sv('path', { d, fill: 'none', stroke: n._c, 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  }
  const maxChars = Math.floor((colW - 14) / 7.6);
  let curX = 0;
  for (const n of all) {
    const x = X(n), y = Y(n), cur = n === current;
    if (cur) curX = x;
    const label = n.title.length > maxChars ? n.title.slice(0, maxChars - 1) + '…' : n.title;
    const g = sv('g', { class: 'stn', tabindex: '0', role: 'link', 'aria-label': n.title });
    g.append(sv('title', {}, n.title),
      sv('rect', { x: x - colW / 2 + 6, y: y - 18, width: colW - 12, height: 58, rx: 8, fill: 'transparent' }),
      sv('circle', { class: 'dot', cx: x, cy: y, r: cur ? 13 : 10, fill: cur ? 'var(--ink)' : 'var(--bg)', stroke: n._c, 'stroke-width': cur ? 5 : 4 }),
      sv('text', { x, y: y + 31, 'text-anchor': 'middle', 'font-weight': cur ? 800 : 600 }, label));
    const pick = () => onPick && onPick(n);
    g.addEventListener('click', pick);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    stations.append(g);
  }
  if (current && svg.parentElement.scrollWidth > svg.parentElement.clientWidth) svg.parentElement.scrollLeft = Math.max(0, curX - svg.parentElement.clientWidth / 2);
}

/* ---------- state and routing ---------- */
// history: the chain of topics the user clicked through, from the first one to the current one.
// hunt: the active Path Hunt ({ L, start, target, t0 }) or null.
const S = { mode: 'home', roots: [], cur: null, seq: 0, lastExplore: '', game: null, history: [], hunt: null, flash: null, recovery: false };
// The hash always carries the chain, so the current topic is its last item.
// Explore: #kesif/tr/A|B|C   Path Hunt: #av/tr/Start|Target/A|B|C   Shortcut: #Kara_delik (opens that topic)
const enc = titles => titles.map(encodeURIComponent).join('|');
function exploreHash(titles, L = lang) {
  const h = S.hunt;
  if (h && h.L === L && titles[0] === h.start) return `#av/${L}/${enc([h.start, h.target])}/${enc(titles)}`;
  return '#kesif/' + L + '/' + enc(titles);
}
const nodePath = n => { const p = []; while (n) { p.unshift(n.title); n = n.parent; } return p; };
// Find or create the metro-map node for a chain, so branches stay on the map.
function treeNode(chain) {
  let parent = null, pool = S.roots;
  for (const title of chain) {
    let n = pool.find(x => x.title === title);
    if (!n) { n = { id: S.seq++, title, kids: [], parent }; pool.push(n); }
    parent = n; pool = n.kids;
  }
  return parent;
}

function setLang(L, rerenderStatic = true) {
  if (!STR[L]) return;
  lang = L; store.set('kg_lang', L);
  document.documentElement.lang = L;
  document.title = t('appName');
  if (rerenderStatic) applyStatic();
}
function applyStatic() {
  document.querySelectorAll('[data-i18n]').forEach(n => { n.textContent = t(n.dataset.i18n); });
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  $('#tabGame').setAttribute('href', '#oyunlar/' + lang);
  $('#tabExplore').setAttribute('href', S.lastExplore && /^#(kesif|av)\//.test(S.lastExplore) && S.lastExplore.split('/')[1] === lang ? S.lastExplore : '#');
  renderAcct();
}
function setMode(m) {
  S.mode = m;
  for (const id of ['#tabGame', '#tabExplore', '#acct']) $(id).removeAttribute('aria-current');
  const on = m === 'explore' && S.hunt ? '#tabGame' : { game: '#tabGame', games: '#tabGame', classes: '#tabGame', explore: '#tabExplore', home: '#tabExplore', account: '#acct' }[m];
  if (on) $(on).setAttribute('aria-current', 'page');
  if (m === 'game') document.title = t('tabGame') + ' · ' + t('appName');
  if (m === 'games') document.title = t('tabGames') + ' · ' + t('appName');
  if (m === 'classes') document.title = t('tpTitle') + ' · ' + t('appName');
  if (m === 'home') document.title = t('appName');
  if (m === 'account') document.title = t('account') + ' · ' + t('appName');
}
function renderAcct() {
  const a = $('#acct');
  if (!a) return;
  const u = auth.user;
  const label = u ? (u.email.split('@')[0] || t('account')) : t('signIn');
  const icon = sv('svg', { viewBox: '0 0 24 24', width: '22', height: '22', 'aria-hidden': 'true' });
  icon.append(sv('circle', { cx: 12, cy: 8, r: 4, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5 }),
    sv('path', { d: 'M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
  a.replaceChildren(icon, el('span', { class: 'lbl', text: label }));
  a.title = u ? u.email : t('signIn');
  a.setAttribute('aria-label', u ? t('account') + ': ' + u.email : t('signIn'));
  a.classList.toggle('in', !!u);
}
function parts() {
  const raw = location.hash.slice(1);
  const [m, L, ...rest] = raw.split('/');
  let list = [];
  try { list = rest.join('/').split('|').filter(Boolean).map(decodeURIComponent); } catch (e) { list = []; }
  return { m, L, list };
}
const MODES = new Set(['', 'kesif', 'av', 'oyun', 'oyunlar', 'gunluk', 'hesap', 'sinif']);
function route() {
  wikiLang = null;
  if (consumeAuthHash()) return;
  const { m, L, list } = parts();
  if (L && STR[L] && L !== lang) { setLang(L); if (m === 'kesif' || m === 'av') { S.roots = []; S.cur = null; S.hunt = null; } }
  applyStatic();
  if (m === 'kesif' && list.length) { S.hunt = null; return openPath(list); }
  if (m === 'av') return openHunt();
  if (m === 'hesap') return showAccount();
  if (m === 'gunluk') return startDaily();
  if (m === 'oyunlar') return showGames();
  if (m === 'sinif') { const code = location.hash.slice(1).split('/')[1]; return code ? openClass(code) : showTeacher(); }
  if (m === 'oyun') return openGame();
  // A bare topic in the hash (#Ramen, #Black_hole) boots straight into that topic.
  const raw = location.hash.slice(1);
  if (raw && !MODES.has(m) && !raw.includes('/')) {
    let title = '';
    try { title = decodeURIComponent(raw).replace(/_/g, ' ').trim(); } catch (e) {}
    if (title && title.length <= 255) {
      S.hunt = null;
      history.replaceState(null, '', exploreHash([title]));
      return openPath([title]);
    }
  }
  showHome();
}
// Path Hunt from the hash: #av/tr/Start|Target/A|B|C
function openHunt() {
  const seg = location.hash.slice(1).split('/');
  let pair = [], chain = [];
  try {
    pair = (seg[2] || '').split('|').map(decodeURIComponent);
    chain = seg.slice(3).join('/').split('|').filter(Boolean).map(decodeURIComponent);
  } catch (e) { pair = []; }
  if (pair.length !== 2 || !pair[0] || !pair[1] || pair[0] === pair[1]) return showHome();
  const h = S.hunt;
  if (!h || h.L !== lang || h.start !== pair[0] || h.target !== pair[1]) {
    S.hunt = { L: lang, start: pair[0], target: pair[1], t0: Date.now() };
    S.roots = []; S.cur = null;
    maybeHelp('hunt');
  }
  if (chain[0] !== pair[0]) chain = [pair[0]];
  openPath(chain);
}
window.addEventListener('hashchange', route);

document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => switchLang(b.dataset.lang)));
async function switchLang(L) {
  if (L === lang) return;
  const old = lang, cur = S.mode === 'explore' && S.cur ? S.cur.title : null;
  setLang(L);
  if (S.mode === 'games') { location.hash = '#oyunlar/' + L; return; }
  if (S.mode === 'classes' || (S.mode === 'game' && S.game && S.game.cls) || location.hash.startsWith('#sinif')) { route(); return; }
  if (S.mode === 'game') { location.hash = S.game && S.game.daily ? '#gunluk/' + L : `#oyun/${L}/${(S.game && S.game.diff) || 'normal'}`; return; }
  if (S.mode === 'account') { showAccount(); return; }
  S.hunt = null;
  if (!cur) { showHome(); return; }
  S.roots = []; S.cur = null;
  try {
    const other = await langLink(cur, old, L);
    if (other) { location.hash = exploreHash([other], L); return; }
  } catch (e) {}
  if (location.hash.length > 1) history.pushState(null, '', location.pathname + location.search);
  showHome(t('langMissing'));
}

/* ---------- home ---------- */
function showHome(note) {
  setMode('home'); navTok++;
  const svg = sv('svg', { class: 'map', role: 'img', 'aria-label': t('tryThese') });
  const wrap = el('div', { class: 'scroll' }, svg);
  const roots = EXAMPLES[lang].map(line => {
    let root = null, prev = null;
    for (const title of line) { const n = { title, kids: [], parent: prev }; if (prev) prev.kids.push(n); else root = n; prev = n; }
    return root;
  });
  const rndBtn = el('button', { class: 'btn', type: 'button', text: t('random') });
  rndBtn.addEventListener('click', () => goRandom(rndBtn));
  S.hunt = null;
  mount(el('section', { class: 'band home' },
    el('div', {},
      note ? el('p', { class: 'badge', text: note }) : null,
      el('h1', { text: t('heroTitle') }),
      el('p', { class: 'lead', text: t('heroText') }),
      searchForm(false),
      el('div', { class: 'row', style: 'margin-top:12px' }, rndBtn, huntToggle(), el('a', { class: 'btn blue', href: '#oyunlar/' + lang, text: t('tabGames') }))
    ),
    el('div', { class: 'mapcard' }, el('p', { class: 'small', text: t('tryThese') }), wrap)
  ));
  const draw = () => drawMap(svg, roots, { onPick: n => { location.hash = exploreHash([n.title]); }, minH: 220 });
  requestAnimationFrame(draw);
  homeRO.disconnect(); homeRO.observe(wrap); homeDraw = draw;
}
let homeDraw = null;
const homeRO = new ResizeObserver(() => homeDraw && S.mode === 'home' && homeDraw());

/* ---------- explore ---------- */
function openPath(titles) {
  setMode('explore');
  S.history = titles.slice(0, -1);       // loadTopic pushes the last one
  return loadTopic(titles[titles.length - 1]);
}
const trailSvg = sv('svg', { class: 'map', role: 'img' });
const trailWrap = el('div', { class: 'scroll' }, trailSvg);
const trailRO = new ResizeObserver(() => { if (S.mode === 'explore') drawTrail(); });
trailRO.observe(trailWrap);
const crumbBox = el('nav', { class: 'crumbs' });
function drawTrail() {
  trailSvg.setAttribute('aria-label', t('trail') + ': ' + S.history.join(' → '));
  drawMap(trailSvg, S.roots, { current: S.cur, onPick: n => { location.hash = exploreHash(nodePath(n)); } });
}
// Breadcrumb: the exact chain, every earlier step is a link back to it.
function renderCrumbs() {
  const last = S.history.length - 1;
  crumbBox.setAttribute('aria-label', t('crumbs'));
  crumbBox.replaceChildren(el('ol', {}, S.history.map((title, i) => el('li', {},
    i === last ? el('span', { 'aria-current': 'page', text: title })
      : el('a', { href: exploreHash(S.history.slice(0, i + 1)), text: title })))));
}
// Keep the address bar in step with the chain (replaceState: no hashchange, no reload loop).
function syncHash() {
  const h = exploreHash(S.history);
  if (location.hash !== h) history.replaceState(null, '', h);
  S.lastExplore = h;
  applyStatic();
}
function trailBand() {
  const copyBtn = el('button', { class: 'btn', type: 'button', text: t('copyTrail') });
  copyBtn.addEventListener('click', () => copyText(S.history.join(' → ') + '\n' + location.href, copyBtn));
  const clearBtn = S.hunt ? null : el('button', { class: 'btn', type: 'button', text: t('clearTrail'), onclick: () => {
    const n = S.cur; n.parent = null; n.kids = []; S.roots = [n]; S.history = [n.title];
    syncHash(); renderCrumbs(); drawTrail();
  } });
  const save = saveButton('saveTrail', () => ({ lang, kind: 'trail', path: S.history.slice() }));
  return el('section', { class: 'trail', 'aria-label': t('trail') },
    el('div', { class: 'trailhead' }, el('h2', { text: t('trail') }), el('div', { class: 'row' }, huntToggle(), save, copyBtn, clearBtn)),
    crumbBox, trailWrap);
}
function skeleton() {
  return el('div', { class: 'explore' },
    el('div', { class: 'concept' }, el('div', {}, el('div', { class: 'sk', style: 'height:44px;width:60%' }), el('div', { class: 'sk', style: 'height:16px;margin-top:20px' }), el('div', { class: 'sk', style: 'height:16px;margin-top:10px;width:90%' }), el('div', { class: 'sk', style: 'height:16px;margin-top:10px;width:75%' })), el('div', { class: 'sk', style: 'height:220px' })),
    el('div', { class: 'cards' }, Array.from({ length: CARD_COUNT }, () => el('div', { class: 'sk', style: 'height:200px' }))));
}

/* loadTopic(title): the one entry point for showing a concept.
   1. Path tracking: pushes the topic onto S.history and re-renders the breadcrumb and metro map.
   2. Path Hunt: if the chain started at the hunt's start and this topic is its target, shows "Path Found!".
   3. Loading skeletons: the page is drawn as pulsing placeholders while fetch() runs.
   4. URL hash sync: the hash is rewritten so a copied link reopens this exact topic (and chain). */
async function loadTopic(title) {
  const tok = ++navTok;
  setMode('explore');
  // 1) path tracking
  if (S.history[S.history.length - 1] !== title) S.history.push(title);
  S.cur = treeNode(S.history);
  // 4) hash sync
  syncHash();
  // 3) skeleton
  const body = el('div', { class: 'explore' }, skeleton());
  mount(el('div', { class: 'band explore' },
    el('div', { class: 'topbar' + (S.hunt ? ' solo' : '') }, trailBand(), S.hunt ? null : searchForm(true)),
    S.hunt ? huntBanner() : null,
    body));
  renderCrumbs(); drawTrail();
  try {
    const lead = await leadLinks(title);
    if (tok !== navTok) return;
    if (lead.title !== title) {            // redirect or different spelling: keep the canonical title everywhere
      if (S.hunt && S.history.length === 1 && S.hunt.start === title) S.hunt.start = lead.title;
      S.history[S.history.length - 1] = lead.title;
      S.cur.title = lead.title;
      syncHash(); renderCrumbs(); drawTrail();
    }
    const cand = lead.links.slice(0, 19);
    const get = await summaries([lead.title, ...cand]);
    if (tok !== navTok) return;
    const main = get(lead.title) || { title: lead.title };
    const seen = new Set([main.title]);
    const cards = [];
    for (const c of cand) {
      const p = get(c);
      if (!p || seen.has(p.title) || isDisambig(p)) continue;
      seen.add(p.title); cards.push(p);
      if (cards.length >= CARD_COUNT && !isDisambig(main)) break;
    }
    // 2) challenge check
    const found = huntReached(lead.title);
    body.replaceChildren(found ? foundPanel() : el('span'), conceptCard(main), relatedSection(S.cur, cards, isDisambig(main)), allLinksBox(lead.title));
    document.title = (found ? t('found') + ' · ' : '') + main.title + ' · ' + t('appName');
    if (found) body.firstChild.focus();
  } catch (e) {
    if (tok !== navTok) return;
    body.replaceChildren(errorBox(e, () => loadTopic(title), title));
  }
}
function conceptCard(p) {
  const img = safeImg(p.thumbnail && p.thumbnail.source);
  const dis = isDisambig(p);
  const playBtn = el('button', { class: 'btn blue', type: 'button', text: t('playFrom'), onclick: () => { location.hash = `#oyun/${lang}/normal/${encodeURIComponent(p.title)}`; } });
  return el('article', { class: 'concept' + (img ? '' : ' noimg') },
    el('div', {},
      dis ? el('span', { class: 'badge', text: t('disambig') }) : null,
      el('h1', { text: p.title }),
      p.description ? el('p', { class: 'desc', text: p.description }) : null,
      el('p', { class: 'ext', text: dis ? t('disambigText') : clip(p.extract, 760) }),
      el('div', { class: 'row', style: 'margin-top:16px' },
        el('a', { class: 'btn', href: wikiUrl(p.title), target: '_blank', rel: 'noopener', text: t('readOn') }),
        dis ? null : playBtn)),
    img ? el('figure', {}, el('img', { src: img, alt: p.title, loading: 'eager', referrerpolicy: 'no-referrer' })) : null);
}
function placeholderIcon() {
  const s = sv('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
  s.append(sv('circle', { cx: 12, cy: 12, r: 8, fill: 'none', stroke: 'currentColor', 'stroke-width': 3 }), sv('path', { d: 'M2 12h20', stroke: 'currentColor', 'stroke-width': 3 }));
  return s;
}
function relatedSection(node, cards, dis) {
  const sec = el('section', { 'aria-label': t('related') },
    el('h2', { text: t('related') }), el('p', { class: 'small', text: t('relatedHint') }));
  if (!cards.length) { sec.append(el('p', { class: 'muted', text: t('relatedNone') })); return sec; }
  sec.append(el('div', { class: 'cards' }, cards.map(p => {
    const img = safeImg(p.thumbnail && p.thumbnail.source);
    const isTarget = S.hunt && p.title === S.hunt.target;
    return el('button', { class: 'card' + (isTarget ? ' target' : ''), type: 'button', onclick: () => { location.hash = exploreHash([...nodePath(node), p.title]); } },
      el('div', { class: 'ph' }, img ? el('img', { src: img, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' }) : placeholderIcon()),
      el('div', { class: 'tx' }, el('h3', { text: p.title }), el('p', { text: p.description || clip(p.extract, dis ? 90 : 120) })));
  })));
  return sec;
}

// Every link on the page, behind a toggle, fetched only when opened. Handy for long hunts.
function allLinksBox(title) {
  const chain = S.history.slice();
  const box = el('details', { class: 'alllinks' }, el('summary', { text: t('allHere') }));
  let loaded = false;
  box.addEventListener('toggle', async () => {
    if (!box.open || loaded) return;
    loaded = true;
    const inner = el('div', { class: 'links' }, el('div', { class: 'sk', style: 'height:80px' }));
    box.append(inner);
    try {
      const links = await allLinks(title);
      const input = el('input', { type: 'search', placeholder: t('filterPh'), 'aria-label': t('filterPh') });
      const count = el('span', { class: 'small' });
      const list = el('div', { class: 'chips' });
      let shown = 150;
      const more = el('button', { class: 'btn', type: 'button', text: t('showMore') });
      const hot = S.hunt ? S.hunt.target : null;
      const fill = () => {
        const q = input.value.toLocaleLowerCase(lang);
        const hits = q ? links.filter(n => n.toLocaleLowerCase(lang).includes(q)) : links;
        count.textContent = t('nLinks', { n: hits.length });
        list.replaceChildren(...hits.slice(0, shown).map(n => el('a', { class: 'lk' + (n === hot ? ' hot' : ''), href: exploreHash([...chain, n]), text: n })));
        if (!hits.length) list.append(el('p', { class: 'muted', text: links.length ? t('noMatch') : t('relatedNone') }));
        more.hidden = hits.length <= shown;
      };
      input.addEventListener('input', () => { shown = 150; fill(); });
      more.addEventListener('click', () => { shown += 300; fill(); });
      inner.replaceChildren(el('div', { class: 'row', style: 'justify-content:space-between' }, input, count), list, more);
      fill();
    } catch (e) { loaded = false; inner.replaceChildren(errorBox(e, () => { box.open = false; box.open = true; }, title)); }
  });
  return box;
}

/* ---------- Rota Avı (Path Hunt) ---------- */
function huntToggle() {
  const on = !!S.hunt;
  const b = el('button', { class: 'btn' + (on ? ' on' : ' yel'), type: 'button', 'aria-pressed': String(on), text: t(on ? 'huntStop' : 'huntStart') });
  b.addEventListener('click', () => on ? stopHunt() : startHunt(b));
  return b;
}
// Pick two different concepts from CURATED, check both exist (and aren't disambiguation pages) in this language.
async function startHunt(btn) {
  const label = btn ? btn.textContent : '';
  if (btn) { btn.disabled = true; btn.textContent = t('huntPicking'); }
  try {
    const L = lang;
    for (let attempt = 0; attempt < 6; attempt++) {
      const i = Math.floor(Math.random() * CURATED.length);
      let j = Math.floor(Math.random() * (CURATED.length - 1));
      if (j >= i) j += 1;
      const a = CURATED[i][L], b = CURATED[j][L];
      const get = await summaries([a, b], L);
      const pa = get(a), pb = get(b);
      if (!pa || !pb || isDisambig(pa) || isDisambig(pb) || pa.title === pb.title) continue;
      S.hunt = null;                      // openHunt sets it from the hash, with a fresh timer
      location.hash = `#av/${L}/${enc([pa.title, pb.title])}/${enc([pa.title])}`;
      return;
    }
    throw new ApiError('pair');
  } catch (e) {
    if (btn) { btn.textContent = e.kind === 'rate' ? t('rateErr') : t('huntFail'); setTimeout(() => { btn.textContent = label; btn.disabled = false; }, 2200); }
    return;
  }
}
function stopHunt() {
  const chain = S.history.slice();
  S.hunt = null;
  location.hash = chain.length ? exploreHash(chain) : '#';
}
const huntKey = h => `kg_hunt_${h.L}_${h.start}|${h.target}`;
function huntReached(title) {
  const h = S.hunt;
  if (!h || title !== h.target || S.history[0] !== h.start) return false;
  const clicks = S.history.length - 1;
  const best = Number(store.get(huntKey(h), 0)) || 0;
  if (!best || clicks < best) store.set(huntKey(h), clicks);
  return true;
}
function fmtTime(ms) {
  const s = Math.max(1, Math.round(ms / 1000)), m = Math.floor(s / 60);
  return m ? `${m}:${String(s % 60).padStart(2, '0')}` : s + (lang === 'tr' ? ' sn' : ' s');
}
function huntBanner() {
  const h = S.hunt;
  const clicks = Math.max(0, S.history.length - 1);
  const best = Number(store.get(huntKey(h), 0)) || 0;
  const tImg = el('div', { class: 'ph' }, placeholderIcon());
  const tDesc = el('p', { class: 'small' });
  const newBtn = el('button', { class: 'btn', type: 'button', text: t('huntNew') });
  newBtn.addEventListener('click', () => startHunt(newBtn));
  const box = el('section', { class: 'hunt', 'aria-label': t('huntName') },
    el('div', { class: 'huntpair' },
      el('div', {}, el('span', { class: 'small', text: t('start') }), el('b', { text: h.start })),
      el('span', { class: 'arrow', 'aria-hidden': 'true', text: '→' }),
      el('div', { class: 'tgt' }, tImg, el('div', {}, el('span', { class: 'small', text: t('target') }), el('b', { text: h.target }), tDesc))),
    el('p', { class: 'small', text: t('huntIntro', { a: h.start, b: h.target }) }),
    el('div', { class: 'row' },
      el('span', { class: 'pill', text: t('huntSoFar', { n: clicks }) }),
      best ? el('span', { class: 'pill', text: t('huntBest', { n: best }) }) : null,
      clicks ? el('a', { class: 'btn', href: exploreHash([h.start]), text: t('backToStart') }) : null,
      newBtn,
      el('button', { class: 'btn help', type: 'button', 'aria-label': t('howTo'), title: t('howTo'), text: '?', onclick: () => showHelp('hunt') })));
  // Target picture and short description (cached after startHunt). Also fixes a hand-typed target to its canonical title.
  summaries([h.target]).then(get => {
    const p = get(h.target);
    if (!p || S.hunt !== h) return;
    if (p.title !== h.target) h.target = p.title;
    const img = safeImg(p.thumbnail && p.thumbnail.source);
    if (img) tImg.replaceChildren(el('img', { src: img, alt: '', referrerpolicy: 'no-referrer' }));
    tDesc.textContent = clip(p.description || p.extract, 110);
  }).catch(() => {});
  return box;
}
function foundPanel() {
  const h = S.hunt, chain = S.history.slice(), clicks = chain.length - 1;
  const copyBtn = el('button', { class: 'btn', type: 'button', text: t('copyPath') });
  copyBtn.addEventListener('click', () => copyText(`${t('found')} ${chain.join(' → ')} (${t('clicksN', { n: clicks })})\n${location.href}`, copyBtn));
  const newBtn = el('button', { class: 'btn solid', type: 'button', text: t('huntNew') });
  newBtn.addEventListener('click', () => startHunt(newBtn));
  const save = saveButton('savePath', () => ({ lang: h.L, kind: 'hunt', path: chain, start_title: h.start, target_title: h.target }));
  const shareBtn = el('button', { class: 'btn share', type: 'button', text: t('shareResult') });
  shareBtn.addEventListener('click', () => shareResultText([t('shareTitleHunt'), t('shareHuntLine', { a: h.start, b: h.target, n: clicks }),
    SITE_URL + `#av/${h.L}/${enc([h.start, h.target])}/${enc([h.start])}`].join('\n'), shareBtn));
  return el('div', { class: 'result found', role: 'status', tabindex: '-1' },
    el('h2', { text: t('found') }),
    el('p', { text: t('foundText', { a: h.start, b: h.target, n: clicks }) }),
    el('ol', { class: 'chain', 'aria-label': t('route') }, chain.map((x, i) => el('li', { class: i === 0 ? 'first' : i === clicks ? 'last' : '' }, el('span', { text: x })))),
    h.t0 ? el('p', { class: 'small', style: 'color:#fff', text: t('foundTime', { t: fmtTime(Date.now() - h.t0) }) }) : null,
    shortestBox({ start: h.start, target: h.target, clicks, won: true, L: h.L }),
    el('div', { class: 'row' }, newBtn, shareBtn, save, copyBtn,
      el('button', { class: 'btn', type: 'button', text: t('keepExploring'), onclick: stopHunt })));
}

/* ---------- hesap sayfası ---------- */
// After email confirmation or a password reset link, Supabase sends the user back with tokens in the hash.
function consumeAuthHash() {
  const raw = location.hash.slice(1);
  if (!/(^|&)(access_token|error|error_description)=/.test(raw)) return false;
  const q = new URLSearchParams(raw);
  history.replaceState(null, '', location.pathname + location.search + '#hesap');
  setMode('account');
  if (!q.get('access_token')) { S.flash = q.get('error_description') || t('authErr'); showAccount(); return true; }
  mount(el('section', { class: 'band' }, el('p', { class: 'muted', text: t('loading') }), el('div', { class: 'sk', style: 'height:120px' })));
  const d = { access_token: q.get('access_token'), refresh_token: q.get('refresh_token'), expires_at: q.get('expires_at'), expires_in: q.get('expires_in') };
  authReq('user', null, d.access_token, 'GET')
    .then(u => { auth.save(toSession({ ...d, user: u })); S.recovery = q.get('type') === 'recovery'; S.flash = S.recovery ? null : t('welcome'); })
    .catch(() => { S.flash = t('authErr'); })
    .finally(() => { if (S.mode === 'account') showAccount(); });
  return true;
}
function field(id, label, attrs) {
  return el('div', { class: 'field' }, el('label', { for: id, text: label }), el('input', { id, ...attrs }));
}
function showAccount() {
  setMode('account'); navTok++;
  S.hunt = null;
  const flash = S.flash; S.flash = null;
  const note = flash ? el('p', { class: 'badge', role: 'status', text: flash }) : null;
  if (!auth.user) return mount(el('section', { class: 'band acct' }, el('div', { class: 'acctgrid' },
    el('div', {}, note, el('h1', { text: t('acctTitle') }), el('p', { class: 'lead', text: t('acctText') }),
      el('ul', { class: 'perks' }, ['perk1', 'perk2', 'perk3'].map(k => el('li', { text: t(k) })))),
    authCard())));
  const out = el('button', { class: 'btn', type: 'button', text: t('signOut') });
  out.addEventListener('click', async () => {
    out.disabled = true;
    const tok = await accessToken();
    if (tok) await authReq('logout', null, tok).catch(() => {});
    auth.save(null); S.recovery = false; showAccount();
  });
  const list = el('ol', { class: 'savedlist' });
  const listNote = el('p', { class: 'small', text: t('loading') });
  mount(el('section', { class: 'band acct' },
    note,
    el('div', { class: 'row', style: 'justify-content:space-between' },
      el('div', {}, el('h1', { text: t('account') }), el('p', { class: 'muted', text: t('signedInAs', { e: auth.user.email }) })), out),
    S.recovery ? newPasswordForm() : null,
    el('section', { class: 'saved', 'aria-label': t('saved') }, el('h2', { text: t('saved') }), listNote, list)));
  const tok = navTok;
  const fill = async () => {
    try {
      const rows = await savedTrails();
      if (tok !== navTok) return;
      listNote.textContent = rows.length ? '' : t('savedEmpty'); listNote.hidden = rows.length > 0;
      list.replaceChildren(...rows.map(r => {
        const path = Array.isArray(r.path) ? r.path.map(String) : [];
        const L = STR[r.lang] ? r.lang : lang;
        const del = el('button', { class: 'btn', type: 'button', text: t('del') });
        del.addEventListener('click', async () => {
          del.disabled = true;
          try { await deleteTrailRow(r.id); fill(); } catch (e) { del.disabled = false; del.textContent = t('saveFail'); }
        });
        const when = new Date(r.created_at);
        return el('li', {},
          el('div', {},
            el('span', { class: 'badge' + (r.kind === 'hunt' ? ' blue' : ''), text: t(r.kind === 'hunt' ? 'kindHunt' : 'kindTrail') + ' · ' + L.toUpperCase() }),
            el('p', { class: 'chaintext', text: path.join(' → ') }),
            el('p', { class: 'small', text: (isNaN(when) ? '' : when.toLocaleDateString(lang) + ' · ') + t('clicksN', { n: Number(r.clicks) || 0 }) })),
          el('div', { class: 'row' }, el('a', { class: 'btn', href: '#kesif/' + L + '/' + enc(path), text: t('open') }), del));
      }));
    } catch (e) {
      if (tok !== navTok) return;
      if (e.kind === 'noauth') { S.flash = t('sessionGone'); showAccount(); return; }
      listNote.hidden = false; listNote.textContent = t('savedErr');
    }
  };
  fill();
}
function authCard() {
  let modeUp = false, forgot = false;
  const card = el('div', { class: 'authcard' });
  const draw = () => {
    const tabs = el('div', { class: 'modesw', role: 'group' },
      el('button', { type: 'button', 'aria-pressed': String(!modeUp), text: t('signIn'), onclick: () => { modeUp = false; forgot = false; draw(); } }),
      el('button', { type: 'button', 'aria-pressed': String(modeUp), text: t('signUp'), onclick: () => { modeUp = true; forgot = false; draw(); } }));
    const msg = el('p', { class: 'subnote', 'aria-live': 'polite' });
    const email = field('authEmail', t('email'), { type: 'email', autocomplete: 'email', required: true, maxlength: '254' });
    const pw = forgot ? null : field('authPw', t('password'), { type: 'password', autocomplete: modeUp ? 'new-password' : 'current-password', required: true, minlength: '8', maxlength: '72' });
    const btn = el('button', { class: 'btn red', type: 'submit', text: forgot ? t('sendReset') : t(modeUp ? 'signUp' : 'signIn') });
    const form = el('form', { class: 'authform', novalidate: true }, email, pw, modeUp && pw ? el('p', { class: 'small', text: t('pwHint') }) : null, btn, msg);
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const em = form.querySelector('#authEmail').value.trim();
      const pv = pw ? form.querySelector('#authPw').value : '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { msg.textContent = t('authErrEmail'); return; }
      if (pw && pv.length < 8) { msg.textContent = t('authErrWeak'); return; }
      btn.disabled = true; msg.textContent = t('loading');
      try {
        if (forgot) {
          await authReq('recover?redirect_to=' + encodeURIComponent(authRedirect()), { email: em });
          msg.textContent = t('resetSent', { e: em });
        } else if (modeUp) {
          const d = await authReq('signup?redirect_to=' + encodeURIComponent(authRedirect()), { email: em, password: pv, data: { app: 'kavram-gezgini' } });
          const s = toSession(d);
          if (s) { auth.save(s); S.flash = t('welcome'); showAccount(); return; }
          msg.textContent = t('checkMail', { e: em });
        } else {
          auth.save(toSession(await authReq('token?grant_type=password', { email: em, password: pv })));
          S.flash = t('welcome'); showAccount(); return;
        }
      } catch (err) { msg.textContent = authMessage(err); }
      btn.disabled = false;
    });
    const forgotBtn = !modeUp && !forgot ? el('button', { class: 'linkbtn', type: 'button', text: t('forgot'), onclick: () => { forgot = true; draw(); } }) : null;
    card.replaceChildren(tabs, form, forgotBtn);
  };
  draw();
  return card;
}
function newPasswordForm() {
  const msg = el('p', { class: 'subnote', 'aria-live': 'polite' });
  const pw = field('newPw', t('newPw'), { type: 'password', autocomplete: 'new-password', minlength: '8', maxlength: '72', required: true });
  const btn = el('button', { class: 'btn red', type: 'submit', text: t('savePw') });
  const form = el('form', { class: 'authform authcard', novalidate: true }, el('h2', { text: t('newPw') }), pw, el('p', { class: 'small', text: t('pwHint') }), btn, msg);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const v = form.querySelector('#newPw').value;
    if (v.length < 8) { msg.textContent = t('authErrWeak'); return; }
    btn.disabled = true;
    try {
      const tok = await accessToken();
      if (!tok) throw new ApiError('noauth');
      await authReq('user', { password: v }, tok, 'PUT');
      S.recovery = false; form.replaceChildren(el('p', { class: 'subnote', text: t('pwSaved') }));
    } catch (err) { btn.disabled = false; msg.textContent = err.kind === 'noauth' ? t('sessionGone') : authMessage(err); }
  });
  return form;
}

/* ---------- 4 Tık Meydan Okuması ---------- */
// Zorluklar. Normal ve Zor, eski skor anahtarlarıyla uyumlu kalsın diye Normal'in anahtarlarında ek yok.
const DIFFS = {
  kolay: { limit: 6, undo: 3 },
  normal: { limit: CLICK_LIMIT, undo: 0 },
  zor: { limit: CLICK_LIMIT, undo: 0 }
};
const diffName = d => t('diff_' + d);
const randFrom = arr => arr.length ? arr[Math.floor(Math.random() * arr.length)] : undefined;
function statsFor(diff = 'normal') {
  const k = n => 'kg_' + n + (diff === 'normal' ? '' : '_' + diff);
  const num = n => Number(store.get(k(n), 0)) || 0;
  return {
    read() { return { played: num('played'), won: num('won'), streak: num('streak'), best: num('best') }; },
    record(win, clicks) {
      const s = this.read();
      s.played += 1;
      if (win) { s.won += 1; s.streak += 1; s.best = s.best ? Math.min(s.best, clicks) : clicks; } else s.streak = 0;
      for (const n of ['played', 'won', 'streak', 'best']) store.set(k(n), s[n]);
    }
  };
}
// Çift seçimi zorluğa göre:
//   kolay  -> CURATED listesinden iki kavram
//   normal -> iki CURATED kavramın girişindeki bağlantılardan birer tane (tanıdık ama tahmin edilemez)
//   zor    -> tamamen rastgele makaleler
async function pickPair(diff, fixedTitle, tok) {
  const L = lang;
  let fixed = null;
  if (fixedTitle) { fixed = (await summaries([fixedTitle]))(fixedTitle); if (!fixed) throw new ApiError('missing'); }
  const usable = p => p && !isDisambig(p) && (!fixed || p.title !== fixed.title);
  for (let attempt = 0; attempt < 6; attempt++) {
    if (tok !== navTok) return null;
    let names;
    if (diff === 'kolay') names = (fixed ? [randFrom(CURATED)] : [randFrom(CURATED), randFrom(CURATED)]).map(c => c[L]);
    else if (diff === 'normal') {
      const seeds = (fixed ? [randFrom(CURATED)] : [randFrom(CURATED), randFrom(CURATED)]).map(c => c[L]);
      const leads = await Promise.all(seeds.map(x => leadLinks(x, L).catch(() => ({ links: [] }))));
      names = leads.map(x => randFrom(x.links.slice(0, 15))).filter(Boolean);
    } else names = await randomTitles(fixed ? 3 : 4, L);
    if (!names.length) continue;
    const get = await summaries(names, L);
    const pages = names.map(get).filter(usable);
    if (fixed && pages[0]) return [fixed, pages[0]];
    if (!fixed && pages.length >= 2 && pages[0].title !== pages[1].title) return [pages[0], pages[1]];
  }
  throw new ApiError('pair');
}
// #oyun/tr/kolay  ·  #oyun/tr/normal/Başlangıç|Hedef  ·  #oyun/tr/zor/Başlangıç  ·  eski biçim: #oyun/tr/Başlangıç|Hedef
function openGame() {
  const seg = location.hash.slice(1).split('/');
  let rest = seg.slice(2), diff = 'normal';
  if (DIFFS[rest[0]]) { diff = rest[0]; rest = rest.slice(1); }
  let list = [];
  try { list = rest.join('/').split('|').filter(Boolean).map(decodeURIComponent); } catch (e) { list = []; }
  startGame(list.length >= 2 ? list.slice(0, 2) : list.length === 1 ? [list[0], null] : null, { diff });
}
async function startGame(pair, opts = {}) {
  setMode('game');
  const tok = ++navTok;
  const daily = opts.daily || null;
  const cls = opts.cls || null;
  const diff = daily || cls ? 'normal' : (DIFFS[opts.diff] ? opts.diff : 'normal');
  const limit = daily ? CLICK_LIMIT : cls ? cls.limit : DIFFS[diff].limit;
  const G = S.game = { lang: wl(), daily, cls, diff, limit, undos: daily || cls ? 0 : DIFFS[diff].undo, start: null, target: null, path: [], left: limit, state: 'loading',
    hintLevel: 0, hint: null, cats: null, links: [], lead: [], desc: new Map(), here: null, filter: '', shown: 150 };
  if (!daily && !cls) store.set('kg_diff', diff);
  mount(el('section', { class: 'band' }, gameHead(), el('p', { class: 'muted', text: t(daily ? 'dailyLoading' : 'pairLoading') }), el('div', { class: 'sk', style: 'height:110px' })));
  maybeHelp(daily ? 'daily' : 'click');
  try {
    let start = null, target = null;
    if (pair && pair[0] && pair[1]) {
      const get = await summaries(pair);
      start = get(pair[0]); target = get(pair[1]);
      if (!start || !target) throw new ApiError('missing');
    } else {
      const r = await pickPair(diff, pair && pair[0], tok);
      if (!r) return;
      [start, target] = r;
    }
    if (tok !== navTok) return;
    if (!start || !target || start.title === target.title) throw new ApiError('pair');
    G.start = start; G.target = target; G.path = [start.title];
    history.replaceState(null, '', daily ? '#gunluk/' + lang : cls ? '#sinif/' + cls.code : `#oyun/${lang}/${diff}/${enc([start.title, target.title])}`);
    await enterPage(start.title, false, tok);
  } catch (e) {
    if (tok !== navTok) return;
    const again = () => startGame(pair, opts);
    mount(el('section', { class: 'band' }, gameHead(), e.kind === 'pair'
      ? el('div', { class: 'msg' }, el('p', { text: t('pairFail') }), el('button', { class: 'btn red', type: 'button', text: t('retry'), onclick: again }))
      : errorBox(e, again, pair && pair[0])));
  }
}
async function enterPage(title, isClick, tok = navTok) {
  const G = S.game;
  G.state = 'loading'; renderGame();
  try {
    const [lead, links] = await Promise.all([leadLinks(title), allLinks(title)]);
    const get = await summaries([lead.title]);
    if (tok !== navTok || G !== S.game) return;
    G.here = get(lead.title) || { title: lead.title };
    G.links = links; G.lead = lead.links.filter(x => links.includes(x)); G.filter = ''; G.shown = 150;
    if (isClick) { G.path.push(lead.title); G.left -= 1; }
    const st = G.cls ? { record() {} } : statsFor(G.diff); // sınıf turları kişisel istatistiğe sayılmaz
    if (lead.title === G.target.title) { G.state = 'won'; st.record(true, G.path.length - 1); }
    else if (G.left <= 0) { G.state = 'lost'; st.record(false, G.limit); }
    else G.state = 'playing';
    if (G.cls && (G.state === 'won' || G.state === 'lost')) saveClsRecord(G.cls.round.id, { state: G.state, path: G.path, hint: !!G.hint, nick: G.cls.nick });
    if (G.daily && (G.state === 'won' || G.state === 'lost')) store.set(dailyKey(G.daily.day), JSON.stringify({ state: G.state, path: G.path, hint: !!G.hint, rank: null }));
    renderGame();
    if (G.state === 'playing') leadDescriptions(G);
  } catch (e) {
    if (tok !== navTok || G !== S.game) return;
    G.state = 'playing';
    renderGame(errorBox(e, () => enterPage(title, isClick), title));
  }
}
// Girişteki bağlantıların bir satırlık açıklamaları: 20 başlık tek istekte.
async function leadDescriptions(G) {
  const names = G.lead.slice(0, 20).filter(n => !G.desc.has(n));
  if (!names.length) return;
  try {
    const get = await summaries(names);
    for (const n of names) { const p = get(n); G.desc.set(n, p ? (p.description || clip(p.extract, 90)) : ''); }
    if (S.game !== G) return;
    view.querySelectorAll('.lk.lead[data-t]').forEach(b => {
      const d = G.desc.get(b.dataset.t);
      if (d && !b.querySelector('.ds')) b.append(el('span', { class: 'ds', text: d }));
    });
  } catch (e) {}
}
function gameHead() {
  const G = S.game;
  if (G && G.cls) return classHead(G.cls);
  const daily = !!(G && G.daily);
  const diff = (G && G.diff) || 'normal';
  const limit = (G && G.limit) || CLICK_LIMIT;
  const s = statsFor(diff).read();
  const skipBtn = el('button', { class: 'btn', type: 'button', text: t('skip'), onclick: () => startGame(null, { diff }) });
  const helpBtn = el('button', { class: 'btn help', type: 'button', 'aria-label': t('howTo'), title: t('howTo'), text: '?', onclick: () => showHelp(daily ? 'daily' : 'click') });
  return el('div', { class: 'ghead' },
    el('div', {},
      el('a', { class: 'back', href: '#oyunlar/' + lang, text: '← ' + t('tabGames') }),
      el('div', { class: 'row titlerow' }, el('h1', { text: daily ? t('modeDaily') : t('tabGame') }),
        daily ? null : el('span', { class: 'badge diff ' + diff, text: diffName(diff) }), helpBtn),
      el('p', { text: daily ? t('dailyIntro', { n: limit }) : t('gameIntro', { n: limit }) })),
    el('div', { class: 'row', style: 'gap:24px' },
      el('div', { class: 'stats', 'aria-label': t('stats') + (daily ? '' : ' · ' + diffName(diff)) },
        [['played', s.played], ['won', s.won], ['streak', s.streak], ['best', s.best || '–']].map(([k, v]) => el('div', {}, el('b', { text: v }), el('span', { text: t(k) })))),
      G && !daily && (G.state === 'playing' || G.state === 'loading') && G.target ? skipBtn : null));
}
function routeStrip(G) {
  const items = [];
  const over = G.state === 'won' || G.state === 'lost';
  const limit = G.limit || CLICK_LIMIT;
  for (let i = 0; i <= limit; i++) {
    const name = G.path[i];
    const isCur = i === G.path.length - 1;
    const cls = [name ? 'done' : '', isCur && !over ? 'cur' : ''].join(' ');
    items.push(el('li', { class: cls },
      el('span', { class: 'dot', text: i === 0 ? '' : String(i) }),
      el('span', { class: 'lbl' }, el('span', { class: 'nm', text: name || '' }), el('span', { class: 'lb', text: i === 0 ? t('start') : t('click', { n: i }) }))));
  }
  const won = G.state === 'won';
  items.push(el('li', { class: 'tgt' + (won ? ' won' : '') + (won && G.path.length - 1 === limit ? ' done' : '') },
    el('span', { class: 'dot' }),
    el('span', { class: 'lbl' }, el('span', { class: 'nm', text: G.target.title }), el('span', { class: 'lb', text: t('target') }))));
  const ol = el('ol', { class: 'route', 'aria-label': t('route') }, items);
  ol.style.setProperty('--n', limit + 2);
  return ol;
}
function renderGame(errNode) {
  const G = S.game;
  if (!G || !G.target) return;
  const busy = G.state === 'loading';
  const over = G.state === 'won' || G.state === 'lost';
  const top = el('section', { class: 'band' }, gameHead(), routeStrip(G));
  if (over) top.append(resultPanel(G));
  if (errNode) top.append(errNode);
  const leftN = el('div', {}, el('div', { class: 'small', text: t('left') }), el('div', { class: 'left-n' + (G.left === 0 ? ' zero' : ''), text: String(G.left) }));
  const main = el('div', { class: 'here' });
  if (G.here) {
    const img = safeImg(G.here.thumbnail && G.here.thumbnail.source);
    main.append(el('div', { class: 'hd' },
      img ? el('img', { src: img, alt: '', referrerpolicy: 'no-referrer' }) : null,
      el('div', {}, el('div', { class: 'small', text: t('here') }), el('h2', { text: G.here.title }), el('p', { class: 'ext', text: clip(G.here.description || G.here.extract, 220) }))));
    if (!over) main.append(linksPanel(G, busy));
  } else main.append(el('div', { class: 'sk', style: 'height:160px' }));
  const side = el('aside', { class: 'side' }, leftN, undoBox(G), targetCard(G), over ? null : hintBox(G), G.daily ? boardBox(G.daily.day, over) : null,
    G.cls && over ? classBoard(G.cls.code, G.cls.round.id) : null);
  top.append(el('div', { class: 'ggrid' }, main, side));
  mount(top);
}
function pickLink(G, name) {
  if (S.game !== G || G.state !== 'playing') return;
  G.state = 'loading';
  view.querySelectorAll('.lk').forEach(b => { b.disabled = true; });
  enterPage(name, true);
}
function linksPanel(G, busy) {
  const hot = new Set(G.hint || []);
  const chip = name => el('button', { class: 'lk' + (hot.has(name) ? ' hot' : ''), type: 'button', 'data-t': name, text: name, disabled: busy, onclick: () => pickLink(G, name) });
  const leadCard = name => {
    const d = G.desc.get(name);
    return el('button', { class: 'lk lead' + (hot.has(name) ? ' hot' : ''), type: 'button', 'data-t': name, disabled: busy, onclick: () => pickLink(G, name) },
      el('span', { class: 'nm', text: name }), d ? el('span', { class: 'ds', text: d }) : null);
  };
  const panel = el('div', { class: 'links' });
  if (!G.links.length) { panel.append(el('p', { class: 'muted', text: t('noLinks') })); return panel; }
  if (G.lead.length) panel.append(el('h3', { text: t('leadLinks') }), el('p', { class: 'small', text: t('leadHelp') }), el('div', { class: 'leadgrid' }, G.lead.slice(0, 20).map(leadCard)));
  const input = el('input', { type: 'search', id: 'linkFilter', placeholder: t('filterPh'), 'aria-label': t('filterPh'), value: G.filter });
  const count = el('span', { class: 'small' });
  const pv = el('p', { class: 'preview', 'aria-live': 'polite', text: t('previewHint') });
  const list = el('div', { class: 'chips' });
  const more = el('button', { class: 'btn', type: 'button', text: t('showMore') });
  const fill = () => {
    const q = G.filter.toLocaleLowerCase(lang);
    const hits = q ? G.links.filter(n => n.toLocaleLowerCase(lang).includes(q)) : G.links;
    count.textContent = t('nLinks', { n: hits.length });
    list.replaceChildren(...hits.slice(0, G.shown).map(chip));
    if (!hits.length) list.append(el('p', { class: 'muted', text: t('noMatch') }));
    more.hidden = hits.length <= G.shown;
  };
  // Önizleme: üzerine gelince ya da sekmeyle odaklanınca, kısa bir gecikmeyle tek başlığın özeti.
  let pvTimer = 0, pvSeq = 0;
  const preview = e => {
    const b = e.target.closest && e.target.closest('.lk[data-t]');
    if (!b) return;
    const name = b.dataset.t;
    clearTimeout(pvTimer);
    pvTimer = setTimeout(async () => {
      const my = ++pvSeq;
      let d = G.desc.get(name);
      if (d === undefined) {
        try { const p = (await summaries([name]))(name); d = p ? (p.description || clip(p.extract, 140)) : ''; G.desc.set(name, d); }
        catch (err) { return; }
      }
      if (my !== pvSeq || S.game !== G) return;
      pv.replaceChildren(el('b', { text: name }), ' — ' + (d || t('noDesc')));
    }, 280);
  };
  list.addEventListener('pointerover', preview);
  list.addEventListener('focusin', preview);
  input.addEventListener('input', () => { G.filter = input.value; G.shown = 150; fill(); });
  more.addEventListener('click', () => { G.shown += 300; fill(); });
  panel.append(el('div', { class: 'row', style: 'justify-content:space-between' }, el('h3', { text: t('allLinks') }), count), input, pv, list, more);
  fill();
  return panel;
}
function targetCard(G) {
  const p = G.target, img = safeImg(p.thumbnail && p.thumbnail.source);
  return el('div', { class: 'tcard' },
    el('span', { class: 'small', text: t('target') }),
    img ? el('img', { src: img, alt: '', referrerpolicy: 'no-referrer' }) : null,
    el('h2', { text: p.title }),
    el('p', { text: clip(p.description ? p.description + '. ' + (p.extract || '') : p.extract, 260) }),
    el('a', { href: wikiUrl(p.title), target: '_blank', rel: 'noopener', class: 'small', text: t('readOn') }));
}
function undoBox(G) {
  if (G.diff !== 'kolay' || G.daily || G.state === 'won' || G.state === 'lost') return null;
  const can = G.state === 'playing' && G.path.length > 1 && G.undos > 0;
  const b = el('button', { class: 'btn', type: 'button', disabled: !can, text: t('undo', { n: G.undos }) });
  b.addEventListener('click', () => {
    if (S.game !== G || G.state !== 'playing' || G.path.length < 2 || G.undos < 1) return;
    G.path.pop(); G.left += 1; G.undos -= 1;
    enterPage(G.path[G.path.length - 1], false);
  });
  return el('div', { class: 'undobox' }, b, el('p', { class: 'small', text: t('undoText') }));
}
// Kademeli ipuçları: 1) hedefin kategorileri 2) hedefe bağlanan sayfalar 3) bu sayfadan nereye gidilmeli.
function hintBox(G) {
  const box = el('div', { class: 'hintbox' }, el('h3', { text: t('hints') }));
  const lvl = G.hintLevel || 0;
  const playing = G.state === 'playing';
  if (lvl >= 1) {
    const cats = G.cats || [];
    box.append(el('div', { class: 'tier' }, el('b', { text: t('hint1') }),
      el('p', { class: 'small', text: cats.length ? t('hint1Text') : t('hint1None') }),
      cats.length ? el('div', { class: 'chips' }, cats.map(c => el('span', { class: 'tag', text: c }))) : null));
  }
  if (lvl >= 2) {
    const back = G.hint || [];
    const here = back.filter(n => G.links.includes(n));
    const sorted = [...here, ...back.filter(n => !G.links.includes(n))];
    box.append(el('div', { class: 'tier' }, el('b', { text: t('hint2') }),
      el('p', { class: 'small', text: back.length ? t('hintText') : t('hintNone') }),
      el('div', { class: 'chips' }, sorted.slice(0, 14).map(n => el('span', { class: 'tag' + (G.links.includes(n) ? ' hot' : ''), text: n })))));
  }
  if (lvl >= 3) {
    const onPage = G.links.includes(G.target.title);
    const direct = onPage ? [G.target.title] : (G.hint || []).filter(n => G.links.includes(n));
    box.append(el('div', { class: 'tier' }, el('b', { text: t('hint3') }),
      el('p', { class: 'small', text: onPage ? t('hint3Here') : direct.length ? t('hint3Yes') : t('hint3No') }),
      direct.length ? el('div', { class: 'chips' }, direct.slice(0, 6).map(n => el('button', { class: 'lk hot', type: 'button', disabled: !playing, text: n, onclick: () => pickLink(G, n) }))) : null));
  }
  if (lvl < 3) {
    const b = el('button', { class: 'btn', type: 'button', text: t('hintNext' + (lvl + 1)) });
    b.addEventListener('click', async () => {
      b.disabled = true;
      try {
        if (lvl === 0) { G.cats = (await categories(G.target.title)).slice(0, 6); G.hint = G.hint || []; }
        if (lvl === 1) G.hint = await backlinks(G.target.title, G.lang, 500);
        G.hintLevel = lvl + 1;
        if (S.game === G) renderGame();
        if (S.game === G && G.state === 'playing') leadDescriptions(G);
      } catch (e) { b.disabled = false; }
    });
    box.append(b);
    if (lvl === 0 && G.daily) box.append(el('p', { class: 'small', text: t('hintDailyNote') }));
  }
  return box;
}
// Bitiş ekranı için: 1 ya da 2 tıklık bir yol var mı? (başlangıcın bağlantıları ∩ hedefe bağlananlar)
async function shortPath(start, target, L = lang) {
  const links = await allLinks(start, L);
  if (links.includes(target)) return [start, target];
  const back = new Set(await backlinks(target, L, 500));
  const lead = (await leadLinks(start, L)).links;
  const mid = lead.find(x => back.has(x)) || links.find(x => back.has(x));
  return mid ? [start, mid, target] : null;
}
function shortestBox({ start, target, clicks, won, L = lang, day = null }) {
  const p = el('p', { text: t('shortLoading') });
  const box = el('div', { class: 'shortest' }, el('h3', { text: t('shortTitle') }), p);
  (async () => {
    try {
      const path = await shortPath(start, target, L);
      if (path) {
        const n = path.length - 1;
        p.textContent = won && clicks <= n ? t('shortYou', { n: clicks }) : t('shortCould', { n, p: path.join(' → ') });
      } else p.textContent = t('shortNone');
      if (day) {
        const rows = await leaderboard(day, L).catch(() => []);
        const best = rows[0];
        if (best && Array.isArray(best.path)) box.append(el('p', { text: t('shortBoard', { who: String(best.nickname), n: Number(best.clicks), p: best.path.map(String).join(' → ') }) }));
      }
    } catch (e) { box.remove(); }
  })();
  return box;
}
function gameShareText(G) {
  const won = G.state === 'won', clicks = G.path.length - 1, limit = G.limit || CLICK_LIMIT;
  const score = `${resultGrid(won, clicks, limit)} ${won ? clicks : 'X'}/${limit}${G.hint ? ' 💡' : ''}`;
  if (G.daily) return [t('shareTitleDaily', { n: dayNumber(G.daily.day), d: fmtDay(G.daily.day) }), score, SITE_URL + '#gunluk/' + G.lang].join('\n');
  return [t('shareTitleClick', { d: diffName(G.diff) }), score, SITE_URL + `#oyun/${G.lang}/${G.diff}/${enc([G.start.title, G.target.title])}`].join('\n');
}
function resultPanel(G) {
  const won = G.state === 'won';
  const clicks = G.path.length - 1;
  const shareBtn = el('button', { class: 'btn share', type: 'button', text: t('shareResult') });
  shareBtn.addEventListener('click', () => shareResultText(gameShareText(G), shareBtn));
  const head = [
    el('h2', { text: won ? t('win', { n: clicks }) : t('lose', { t: G.target.title }) }),
    el('p', { text: t('route') + ': ' + G.path.join(' → ') + (won ? '' : ' ✕ ' + G.target.title) }),
    G.hint ? el('p', { class: 'small', style: 'color:#fff', text: t('hintUsed') }) : null,
    shortestBox({ start: G.start.title, target: G.target.title, clicks, won, L: G.lang, day: G.daily ? G.daily.day : null })
  ];
  if (G.cls) {
    return el('div', { class: 'result' + (won ? '' : ' lost'), role: 'status' }, ...head,
      classSubmitBox(G),
      el('div', { class: 'row' }, el('a', { class: 'btn solid', href: '#oyunlar/' + lang, text: t('tabGames') })));
  }
  if (G.daily) {
    return el('div', { class: 'result' + (won ? '' : ' lost'), role: 'status' }, ...head,
      won ? submitForm(G) : null,
      el('div', { class: 'row' },
        el('a', { class: 'btn solid', href: '#oyunlar/' + lang, text: t('tabGames') }),
        el('a', { class: 'btn', href: exploreHash([G.target.title]), text: t('exploreTarget') }),
        shareBtn));
  }
  return el('div', { class: 'result' + (won ? '' : ' lost'), role: 'status' }, ...head,
    el('div', { class: 'row' },
      el('button', { class: 'btn solid', type: 'button', text: t('newRound'), onclick: () => startGame(null, { diff: G.diff }) }),
      el('button', { class: 'btn', type: 'button', text: t('retryPair'), onclick: () => startGame([G.start.title, G.target.title], { diff: G.diff }) }),
      el('a', { class: 'btn', href: '#oyunlar/' + lang, text: t('changeDiff') }),
      el('a', { class: 'btn', href: exploreHash([G.target.title]), text: t('exploreTarget') }),
      shareBtn));
}

/* ---------- Oyunlar ekranı ---------- */
function showGames() {
  setMode('games'); navTok++;
  S.hunt = null; S.game = null;
  const saved = store.get('kg_diff', 'normal');
  let diff = DIFFS[saved] ? saved : 'normal';
  const statLine = d => { const s = statsFor(d).read(); return t('statLine', { p: s.played, w: s.won, b: s.best || '–' }); };
  const huntBtn = el('button', { class: 'btn yel', type: 'button', text: t('playHunt') });
  huntBtn.addEventListener('click', () => startHunt(huntBtn));
  const playClick = el('a', { class: 'btn blue', href: `#oyun/${lang}/${diff}`, text: t('playClick') + ' · ' + diffName(diff) });
  const stat = el('p', { class: 'small', text: statLine(diff) });
  const diffs = el('fieldset', { class: 'diffs' }, el('legend', { text: t('difficulty') }), Object.keys(DIFFS).map(d => {
    const id = 'diff-' + d;
    const input = el('input', { type: 'radio', name: 'diff', id, value: d, checked: d === diff });
    input.addEventListener('change', () => {
      diff = d; store.set('kg_diff', d);
      playClick.href = `#oyun/${lang}/${d}`; playClick.textContent = t('playClick') + ' · ' + diffName(d);
      stat.textContent = statLine(d);
    });
    return el('label', { for: id, class: 'diffopt' }, input, el('span', {}, el('b', { text: diffName(d) }), el('span', { class: 'small', text: t('diffText_' + d) })));
  }));
  const card = (cls, tag, title, text, meta, body, kind) => el('article', { class: 'gcard ' + cls },
    el('span', { class: 'badge', text: tag }), el('h2', { text: title }), el('p', { text }), el('p', { class: 'meta', text: meta }),
    ...body, el('button', { class: 'linkbtn', type: 'button', text: t('howTo'), onclick: () => showHelp(kind) }));
  mount(el('section', { class: 'band' },
    el('h1', { text: t('tabGames') }), el('p', { class: 'gintro', text: t('gamesIntro') }),
    el('div', { class: 'games' },
      card('hunt', t('tagHunt'), t('huntName'), t('gHuntText'), t('gHuntMeta'), [el('div', { class: 'row' }, huntBtn)], 'hunt'),
      card('daily', t('tagDaily'), t('modeDaily'), t('gDailyText'), t('gDailyMeta', { n: CLICK_LIMIT }), [el('div', { class: 'row' }, el('a', { class: 'btn red', href: '#gunluk/' + lang, text: t('playDaily') }))], 'daily'),
      card('click', t('tagClick'), t('tabGame'), t('gClickText'), t('gClickMeta'), [diffs, stat, el('div', { class: 'row' }, playClick)], 'click'),
      el('article', { class: 'gcard cls' },
        el('div', {}, el('span', { class: 'badge', text: t('tagCls') }), el('h2', { text: t('clsTitle') }), el('p', { text: t('clsText') })),
        el('div', { class: 'clsactions' }, joinForm(), el('a', { class: 'btn', href: '#sinif', text: t('clsTeacherLink') }))))));
}

/* ---------- Sınıf modu ---------- */
const CODE_RE = /^[A-HJKMNP-Z2-9]{6}$/;
const normCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
const clsKey = id => 'kg_cls_' + id;
function clsRecord(id) { try { return JSON.parse(store.get(clsKey(id), 'null')); } catch (e) { return null; } }
function saveClsRecord(id, patch) { store.set(clsKey(id), JSON.stringify({ ...(clsRecord(id) || {}), ...patch })); }
const classLink = code => SITE_URL + '#sinif/' + code;

function classHead(c) {
  return el('div', { class: 'ghead' },
    el('div', {},
      el('a', { class: 'back', href: '#oyunlar/' + lang, text: '← ' + t('tabGames') }),
      el('div', { class: 'row titlerow' }, el('h1', { text: c ? c.name : t('csJoinTitle') }),
        c ? el('span', { class: 'badge diff normal', text: t('branch_' + c.branch) }) : null,
        c ? el('button', { class: 'btn help', type: 'button', 'aria-label': t('howTo'), title: t('howTo'), text: '?', onclick: () => showHelp('click') }) : null),
      c ? el('p', { text: t('csIntro', { b: t('branch_' + c.branch), n: c.limit }) }) : null));
}
function joinForm(prefill = '') {
  const input = el('input', { type: 'text', id: 'clsCode', maxlength: '8', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: t('clsCodePh'), value: prefill, 'aria-label': t('clsCodeLabel') });
  const form = el('form', { class: 'joinform' }, el('label', { for: 'clsCode', text: t('clsCodeLabel') }),
    el('div', { class: 'row' }, input, el('button', { class: 'btn blue', type: 'submit', text: t('clsJoin') })));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const code = normCode(input.value);
    if (!CODE_RE.test(code)) { input.focus(); input.setAttribute('aria-invalid', 'true'); return; }
    location.hash = '#sinif/' + code;
  });
  return form;
}
// Öğrenci: #sinif/KOD
async function openClass(rawCode) {
  setMode('game');
  const tok = ++navTok;
  S.hunt = null; S.game = null;
  const code = normCode(rawCode);
  mount(el('section', { class: 'band' }, classHead(null), el('p', { class: 'muted', text: t('loading') }), el('div', { class: 'sk', style: 'height:110px' })));
  let info;
  try { info = await fnCall('sinif?code=' + encodeURIComponent(code)); }
  catch (e) {
    if (tok !== navTok) return;
    mount(el('section', { class: 'band' }, classHead(null),
      el('div', { class: 'msg', role: 'alert' }, el('p', { text: e.code === 'class_not_found' ? t('csCodeErr') : t('netErr') }), joinForm(code))));
    return;
  }
  if (tok !== navTok) return;
  const c = { code, name: String(info.name), branch: info.branch, L: info.lang === 'en' ? 'en' : 'tr', limit: Number(info.click_limit) || 6, round: info.round };
  if (!c.round) {
    mount(el('section', { class: 'band' }, classHead(c), el('div', { class: 'msg' }, el('p', { text: t('csNoRound') }),
      el('button', { class: 'btn red', type: 'button', text: t('csRefresh'), onclick: () => openClass(code) }))));
    return;
  }
  wikiLang = c.L;
  const rec = clsRecord(c.round.id);
  if (rec && (rec.state === 'won' || rec.state === 'lost') && Array.isArray(rec.path)) return showClassDone(c, rec);
  // takma ad
  const input = el('input', { type: 'text', id: 'clsNick', maxlength: '24', autocomplete: 'nickname', value: store.get('kg_nick', ''), 'aria-describedby': 'clsNickHelp' });
  const msg = el('p', { class: 'subnote', 'aria-live': 'polite' });
  const form = el('form', { class: 'authform authcard nickcard' },
    el('div', { class: 'pairline' }, el('span', { class: 'small', text: t('start') }), el('b', { text: c.round.start_title }), el('span', { class: 'arrow', 'aria-hidden': 'true', text: '→' }),
      el('span', { class: 'small', text: t('target') }), el('b', { text: c.round.target_title })),
    el('div', { class: 'field' }, el('label', { for: 'clsNick', text: t('csNick') }), input),
    el('p', { class: 'small', id: 'clsNickHelp', text: t('csNickHelp') }),
    el('button', { class: 'btn red', type: 'submit', text: t('csPlay') }), msg);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const nick = input.value.trim().replace(/\s+/g, ' ');
    if (!/^[A-Za-z0-9çğıöşüÇĞİÖŞÜ _.-]{2,24}$/.test(nick)) { msg.textContent = t('errNick'); input.focus(); return; }
    store.set('kg_nick', nick);
    startGame([c.round.start_title, c.round.target_title], { cls: { ...c, nick } });
  });
  mount(el('section', { class: 'band' }, classHead(c), form));
  input.focus();
}
function showClassDone(c, rec) {
  const G = S.game = { lang: c.L, cls: { ...c, nick: rec.nick || store.get('kg_nick', '') }, diff: 'normal', limit: c.limit, start: { title: c.round.start_title }, target: { title: c.round.target_title },
    path: rec.path.map(String), left: 0, state: rec.state, hint: rec.hint ? [] : null, hintLevel: 0, links: [], lead: [], desc: new Map(), here: null };
  mount(el('section', { class: 'band' }, classHead(G.cls), routeStrip(G),
    el('p', { class: 'badge', text: t('csDone') }), resultPanel(G), classBoard(c.code, c.round.id)));
}
// Sonucu gönder: otomatik; takma ad alınmışsa yeni ad sorar.
function classSubmitBox(G) {
  const box = el('div', { class: 'subform' });
  const msg = el('p', { class: 'subnote', 'aria-live': 'polite' });
  box.append(msg);
  const id = G.cls.round.id;
  const done = r => box.replaceChildren(el('p', { class: 'subnote', text: r && r.rank ? t('csSentRank', { n: r.rank }) : t('csSent') }));
  const askNick = text => {
    const input = el('input', { type: 'text', id: 'clsNick2', maxlength: '24', autocomplete: 'nickname', 'aria-label': t('csNick'), value: '' });
    const f = el('form', { class: 'row' }, input, el('button', { class: 'btn solid', type: 'submit', text: t('csResend') }));
    f.addEventListener('submit', e => {
      e.preventDefault();
      const nick = input.value.trim().replace(/\s+/g, ' ');
      if (!/^[A-Za-z0-9çğıöşüÇĞİÖŞÜ _.-]{2,24}$/.test(nick)) { msg.textContent = t('errNick'); return; }
      box.replaceChildren(msg); send(nick);
    });
    msg.textContent = text;
    box.append(f);
    input.focus();
  };
  const send = async nick => {
    if (G.sending) return;
    G.sending = true; msg.textContent = t('csSending');
    try {
      const r = await fnCall('sinif-skor', { code: G.cls.code, round_id: id, nickname: nick, path: G.path, used_hint: !!G.hint });
      saveClsRecord(id, { sent: true, rank: r.rank, nick });
      G.cls.nick = nick; store.set('kg_nick', nick);
      done(r);
      document.querySelectorAll('.board').forEach(b => b.dispatchEvent(new Event('refresh')));
    } catch (err) {
      if (err.code === 'nickname_taken') askNick(t('errNickTaken'));
      else if (err.code === 'bad_nickname') askNick(t('errNick'));
      else if (err.code === 'round_closed') msg.textContent = t('csRoundClosed');
      else if (err.code === 'invalid_step') msg.textContent = t('errStep', { n: err.data && err.data.step });
      else { msg.textContent = t('csSendErr'); box.append(el('button', { class: 'btn', type: 'button', text: t('csRetrySend'), onclick: e => { e.target.remove(); send(nick); } })); }
    } finally { G.sending = false; }
  };
  const rec = clsRecord(id) || {};
  if (rec.sent) done(rec);
  else send(G.cls.nick || rec.nick || store.get('kg_nick', ''));
  return box;
}
function classBoard(code, roundId) {
  const list = el('ol', { class: 'boardlist' });
  const note = el('p', { class: 'small', text: t('loading') });
  const box = el('section', { class: 'board', 'aria-label': t('csBoard') }, el('h3', { text: t('csBoard') }), note, list);
  const fill = async () => {
    try {
      const rows = await fnCall(`sinif-skorlar?code=${encodeURIComponent(code)}&round=${encodeURIComponent(roundId)}`);
      note.textContent = rows.length ? '' : t('csBoardEmpty'); note.hidden = !note.textContent;
      let rank = 0;
      list.replaceChildren(...rows.map(r => el('li', { class: r.won ? '' : 'lostrow' },
        el('span', { class: 'rk', text: r.won ? String(++rank) : '✕' }),
        el('span', { class: 'nk' }, el('b', { text: String(r.nickname) }), Array.isArray(r.path) ? el('span', { class: 'rt', text: r.path.map(String).join(' → ') }) : null),
        el('span', { class: 'ck', text: (r.won ? t('clicksN', { n: Number(r.clicks) }) : t('tpLost')) + (r.used_hint ? ' · ' + t('hintTag') : '') }))));
    } catch (e) { note.hidden = false; note.textContent = t('boardErr'); }
  };
  box.addEventListener('refresh', fill);
  fill();
  return box;
}

// Öğretmen: #sinif
function showTeacher() {
  setMode('classes');
  const tok = ++navTok;
  S.hunt = null; S.game = null;
  const head = [el('a', { class: 'back', href: '#oyunlar/' + lang, text: '← ' + t('tabGames') }), el('h1', { text: t('tpTitle') }), el('p', { class: 'gintro', text: t('tpIntro') })];
  if (!auth.user) {
    mount(el('section', { class: 'band' }, ...head, el('div', { class: 'msg' }, el('p', { text: t('tpLogin') }),
      el('div', { class: 'row' }, el('a', { class: 'btn red', href: '#hesap', text: t('signIn') })))));
    return;
  }
  const list = el('div', { class: 'classes' }, el('div', { class: 'sk', style: 'height:140px' }));
  const fill = async () => {
    try {
      const rows = await rest('kg_classes?select=id,name,code,branch,lang,click_limit,created_at&order=created_at.desc');
      if (tok !== navTok) return;
      list.replaceChildren(...(rows.length ? rows.map(c => classCard(c, fill)) : [el('p', { class: 'muted', text: t('tpNone') })]));
    } catch (e) {
      if (tok !== navTok) return;
      if (e.kind === 'noauth') { S.flash = t('sessionGone'); location.hash = '#hesap'; return; }
      list.replaceChildren(el('p', { class: 'muted', text: t('tpErr') }));
    }
  };
  mount(el('section', { class: 'band' }, ...head, newClassForm(fill), el('h2', { class: 'tphead', text: t('tpMine') }), list));
  fill();
}
function newClassForm(onDone) {
  const name = el('input', { id: 'tpName', type: 'text', maxlength: '60', required: true, placeholder: t('tpNamePh') });
  const branches = el('fieldset', { class: 'diffs' }, el('legend', { text: t('tpBranch') }), Object.keys(BRANCHES).map((b, i) =>
    el('label', { class: 'diffopt', for: 'br-' + b }, el('input', { type: 'radio', name: 'branch', id: 'br-' + b, value: b, checked: i === 0 }),
      el('span', {}, el('b', { text: t('branch_' + b) }), el('span', { class: 'small', text: t('branchText_' + b) })))));
  const limit = el('select', { id: 'tpLimit' }, [4, 5, 6, 8].map(n => el('option', { value: String(n), selected: n === 6, text: String(n) })));
  const msg = el('p', { class: 'subnote', 'aria-live': 'polite' });
  const btn = el('button', { class: 'btn red', type: 'submit', text: t('tpCreate') });
  const form = el('form', { class: 'authform authcard newclass', novalidate: true }, el('h2', { text: t('tpNew') }),
    el('div', { class: 'field' }, el('label', { for: 'tpName', text: t('tpName') }), name), branches,
    el('div', { class: 'field small-field' }, el('label', { for: 'tpLimit', text: t('tpLimit') }), limit), btn, msg);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const n = name.value.trim().replace(/\s+/g, ' ');
    if (n.length < 2 || n.length > 60) { msg.textContent = t('tpNameErr'); name.focus(); return; }
    const branch = form.querySelector('input[name=branch]:checked').value;
    btn.disabled = true; msg.textContent = t('saving');
    try {
      await rest('kg_classes', { method: 'POST', body: { name: n, branch, click_limit: Number(limit.value) }, prefer: 'return=representation' });
      name.value = ''; msg.textContent = '';
      onDone();
    } catch (err) { msg.textContent = /kg_classes_limit/.test(err.code || '') ? t('tpLimitErr') : err.kind === 'noauth' ? t('sessionGone') : t('tpErr'); }
    btn.disabled = false;
  });
  return form;
}
// Branş listesinden geçerli bir çift: rastgele ya da öğretmenin seçtiği
async function branchPair(c, a, b) {
  const L = c.lang, list = BRANCHES[c.branch].list;
  const tries = a && b ? [[a, b]] : Array.from({ length: 6 }, () => { const i = Math.floor(Math.random() * list.length); let j = Math.floor(Math.random() * (list.length - 1)); if (j >= i) j += 1; return [list[i], list[j]]; });
  for (const [x, y] of tries) {
    if (x === y) throw new ApiError('same');
    const get = await summaries([x, y], L);
    const px = get(x), py = get(y);
    if (px && py && !isDisambig(px) && !isDisambig(py) && px.title !== py.title) return [px.title, py.title];
  }
  throw new ApiError('pair');
}
function classCard(c, refresh) {
  const branch = BRANCHES[c.branch] ? c.branch : 'ingilizce';
  const link = classLink(c.code);
  const copyBtn = el('button', { class: 'btn', type: 'button', text: t('tpCopyLink') });
  copyBtn.addEventListener('click', () => copyText(link, copyBtn));
  const roundBox = el('div', { class: 'roundbox' }, el('div', { class: 'sk', style: 'height:40px' }));
  const results = el('div', { class: 'results' });
  let round = null;
  const loadScores = async () => {
    if (!round) { results.replaceChildren(); return; }
    results.replaceChildren(el('div', { class: 'sk', style: 'height:60px' }));
    try {
      const rows = await rest(`kg_class_scores?select=nickname,clicks,won,used_hint,path,created_at&round_id=eq.${round.id}&order=won.desc,clicks.asc,created_at.asc`);
      const refreshBtn = el('button', { class: 'btn', type: 'button', text: t('tpRefresh'), onclick: loadScores });
      let rank = 0;
      results.replaceChildren(el('div', { class: 'row', style: 'justify-content:space-between' }, el('h4', { text: t('tpResults') + ' (' + rows.length + ')' }), refreshBtn),
        rows.length ? el('div', { class: 'tablewrap' }, el('table', { class: 'restable' },
          el('thead', {}, el('tr', {}, ['#', t('tpNick'), t('tpResult'), t('tpRoute')].map(h => el('th', { scope: 'col', text: h })))),
          el('tbody', {}, rows.map(r => el('tr', { class: r.won ? '' : 'lostrow' },
            el('td', { text: r.won ? String(++rank) : '–' }),
            el('td', { text: String(r.nickname) }),
            el('td', { text: (r.won ? t('tpWon', { n: Number(r.clicks) }) : t('tpLost')) + (r.used_hint ? ' · ' + t('hintTag') : '') }),
            el('td', { class: 'rt', text: (Array.isArray(r.path) ? r.path : []).map(String).join(' → ') }))))))
          : el('p', { class: 'muted', text: t('tpNoResults') }));
    } catch (e) { results.replaceChildren(el('p', { class: 'muted', text: t('tpErr') })); }
  };
  const loadRound = async () => {
    try {
      const rows = await rest(`kg_class_rounds?select=id,start_title,target_title,created_at&class_id=eq.${c.id}&order=created_at.desc,id.desc&limit=1`);
      round = rows[0] || null;
      roundBox.replaceChildren(el('h4', { text: t('tpRound') }), round
        ? el('p', { class: 'pairline' }, el('b', { text: round.start_title }), el('span', { class: 'arrow', 'aria-hidden': 'true', text: '→' }), el('b', { text: round.target_title }))
        : el('p', { class: 'muted', text: t('tpNoRound') }));
      loadScores();
    } catch (e) { roundBox.replaceChildren(el('p', { class: 'muted', text: t('tpErr') })); }
  };
  // yeni tur
  const opts = BRANCHES[branch].list.map(x => el('option', { value: x, text: x }));
  const selA = el('select', { 'aria-label': t('start') }, opts.map(o => o.cloneNode(true)));
  const selB = el('select', { 'aria-label': t('target') }, opts.map(o => o.cloneNode(true)));
  selB.selectedIndex = 1;
  const manualRow = el('div', { class: 'row manualrow', hidden: true }, el('span', { class: 'small', text: t('start') }), selA, el('span', { class: 'small', text: t('target') }), selB);
  const rid = 'm-' + c.id;
  const modeAuto = el('input', { type: 'radio', name: rid, id: rid + 'a', value: 'auto', checked: true });
  const modeMan = el('input', { type: 'radio', name: rid, id: rid + 'm', value: 'manual' });
  for (const r of [modeAuto, modeMan]) r.addEventListener('change', () => { manualRow.hidden = !modeMan.checked; });
  const rmsg = el('p', { class: 'subnote', 'aria-live': 'polite' });
  const startBtn = el('button', { class: 'btn red', type: 'button', text: t('tpStartRound') });
  startBtn.addEventListener('click', async () => {
    startBtn.disabled = true; rmsg.textContent = t('loading');
    try {
      const [a, b] = await branchPair(c, ...(modeMan.checked ? [selA.value, selB.value] : []));
      await rest('kg_class_rounds', { method: 'POST', body: { class_id: c.id, start_title: a, target_title: b } });
      rmsg.textContent = t('tpRoundStarted');
      await loadRound();
    } catch (e) { rmsg.textContent = e.kind === 'same' ? t('tpSame') : e.kind === 'pair' ? t('tpPairErr') : e.kind === 'noauth' ? t('sessionGone') : t('tpErr'); }
    startBtn.disabled = false;
  });
  const newRound = el('details', { class: 'newround' }, el('summary', { text: t('tpNewRound') }),
    el('div', { class: 'diffs' },
      el('label', { class: 'diffopt', for: rid + 'a' }, modeAuto, el('span', {}, el('b', { text: t('tpAuto') }))),
      el('label', { class: 'diffopt', for: rid + 'm' }, modeMan, el('span', {}, el('b', { text: t('tpManual') })))),
    manualRow, el('p', { class: 'small', text: t('tpRoundNote') }), startBtn, rmsg);
  // sil (iki adımlı)
  const delBox = el('div', { class: 'row delbox' });
  const delBtn = el('button', { class: 'btn', type: 'button', text: t('tpDelete') });
  delBtn.addEventListener('click', () => {
    const sure = el('button', { class: 'btn red', type: 'button', text: t('tpDeleteSure') });
    sure.addEventListener('click', async () => {
      sure.disabled = true;
      try { await rest('kg_classes?id=eq.' + encodeURIComponent(c.id), { method: 'DELETE' }); refresh(); }
      catch (e) { sure.disabled = false; sure.textContent = t('tpErr'); }
    });
    delBox.replaceChildren(sure, el('button', { class: 'btn', type: 'button', text: t('cancel'), onclick: () => delBox.replaceChildren(delBtn) }), el('span', { class: 'small', text: t('tpDeleteNote') }));
  });
  delBox.append(delBtn);
  const card = el('article', { class: 'clscard' },
    el('div', { class: 'clshead' }, el('h3', { text: c.name }), el('span', { class: 'badge diff normal', text: t('branch_' + branch) }), el('span', { class: 'small', text: t('tpClicks', { n: c.click_limit }) })),
    el('div', { class: 'codebox' }, el('span', { class: 'small', text: t('tpCode') }), el('b', { class: 'code', text: c.code }),
      el('p', { class: 'small', text: t('tpCodeHelp') }), el('div', { class: 'row' }, el('code', { class: 'linktext', text: link }), copyBtn)),
    roundBox, newRound, results, delBox);
  loadRound();
  return card;
}

/* ---------- Nasıl oynanır? ---------- */
let helpDlg = null;
function showHelp(kind) {
  if (!helpDlg) {
    helpDlg = el('dialog', { class: 'helpdlg', 'aria-labelledby': 'helpTitle' });
    document.body.append(helpDlg);
    helpDlg.addEventListener('close', () => store.set('kg_help_' + helpDlg.dataset.kind, '1'));
    helpDlg.addEventListener('click', e => { if (e.target === helpDlg) helpDlg.close(); }); // dışına tıklayınca kapanır
  }
  helpDlg.dataset.kind = kind;
  const ex = EXAMPLES[lang][0];
  helpDlg.replaceChildren(el('form', { method: 'dialog' },
    el('h2', { id: 'helpTitle', text: t('help_' + kind + '_title') }),
    el('ol', { class: 'steps' }, [1, 2, 3].map(i => el('li', {}, el('span', { class: 'num', 'aria-hidden': 'true', text: String(i) }), el('p', { text: t(`help_${kind}_${i}`) })))),
    el('div', { class: 'example' }, el('p', { class: 'small', text: t('helpExample') }),
      el('ol', { class: 'chain' }, ex.map((x, i) => el('li', { class: i === 0 ? 'first' : i === ex.length - 1 ? 'last' : '' }, el('span', { text: x }))))),
    el('div', { class: 'row' }, el('button', { class: 'btn red', value: 'ok', text: t('helpGo') }))));
  if (!helpDlg.open) helpDlg.showModal();
  helpDlg.querySelector('button').focus();
}
function maybeHelp(kind) { if (!store.get('kg_help_' + kind, '')) showHelp(kind); }

/* ---------- günün meydan okuması ---------- */
async function startDaily() {
  setMode('game');
  const tok = ++navTok;
  S.game = { lang, daily: {}, state: 'loading', limit: CLICK_LIMIT };
  maybeHelp('daily');
  mount(el('section', { class: 'band' }, gameHead(), el('p', { class: 'muted', text: t('dailyLoading') }), el('div', { class: 'sk', style: 'height:110px' })));
  let pair;
  try { pair = await fnCall('gunluk?lang=' + lang); }
  catch (e) {
    if (tok !== navTok) return;
    mount(el('section', { class: 'band' }, gameHead(), el('div', { class: 'msg', role: 'alert' }, el('p', { text: t('dailyErr') }),
      el('div', { class: 'row' }, el('button', { class: 'btn red', type: 'button', text: t('retry'), onclick: startDaily }), el('a', { class: 'btn', href: '#oyunlar/' + lang, text: t('tabGames') })))));
    return;
  }
  if (tok !== navTok) return;
  const rec = dailyRecord(pair.day);
  if (rec && (rec.state === 'won' || rec.state === 'lost') && Array.isArray(rec.path)) return showDailyDone(pair, rec);
  startGame([pair.start_title, pair.target_title], { daily: pair });
}
function showDailyDone(pair, rec) {
  const G = S.game = { lang, daily: pair, diff: 'normal', limit: CLICK_LIMIT, start: { title: pair.start_title }, target: { title: pair.target_title }, path: rec.path.map(String), left: 0, state: rec.state, hint: rec.hint ? [] : null, hintLevel: 0, links: [], lead: [], desc: new Map(), here: null, submitted: rec.rank || null };
  mount(el('section', { class: 'band' }, gameHead(), routeStrip(G),
    el('p', { class: 'badge', text: t('dailyDone') }),
    resultPanel(G),
    boardBox(pair.day, true)));
}
function submitForm(G) {
  const rec = dailyRecord(G.daily.day) || {};
  const done = G.submitted || rec.rank;
  const msg = el('p', { class: 'subnote', 'aria-live': 'polite', text: done ? t('submitted', { n: done }) : '' });
  if (done) return el('div', { class: 'subform' }, msg);
  const input = el('input', { type: 'text', id: 'nick', maxlength: '24', autocomplete: 'nickname', placeholder: t('nickPh'), value: store.get('kg_nick', '') });
  const btn = el('button', { class: 'btn solid', type: 'submit', text: t('submit') });
  const form = el('form', { class: 'subform' },
    el('label', { for: 'nick', text: t('nickLabel') }),
    el('div', { class: 'row' }, input, btn), msg);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const nickname = input.value.trim().replace(/\s+/g, ' ');
    if (!/^[A-Za-z0-9çğıöşüÇĞİÖŞÜ _.-]{2,24}$/.test(nickname)) { msg.textContent = t('errNick'); input.focus(); return; }
    btn.disabled = true; input.disabled = true; msg.textContent = t('submitting');
    try {
      const r = await fnCall('skor', { lang: G.lang, nickname, path: G.path, used_hint: !!G.hint });
      store.set('kg_nick', nickname);
      G.submitted = r.rank;
      const cur = dailyRecord(G.daily.day) || { state: G.state, path: G.path, hint: !!G.hint };
      cur.rank = r.rank; store.set(dailyKey(G.daily.day, G.lang), JSON.stringify(cur));
      form.replaceChildren(el('p', { class: 'subnote', text: t('submitted', { n: r.rank }) }));
      document.querySelectorAll('.board').forEach(b => b.dispatchEvent(new Event('refresh')));
    } catch (err) {
      btn.disabled = false; input.disabled = false;
      msg.textContent = err.code === 'nickname_taken' ? t('errNickTaken') : err.code === 'bad_nickname' ? t('errNick')
        : err.code === 'invalid_step' ? t('errStep', { n: err.data && err.data.step }) : t('errSubmit');
    }
  });
  return form;
}
function boardBox(day, reveal) {
  const list = el('ol', { class: 'boardlist' });
  const note = el('p', { class: 'small', text: t('loading') });
  const box = el('section', { class: 'board', 'aria-label': t('board') }, el('h3', { text: t('board') }), note, list);
  const fill = async () => {
    try {
      const rows = await leaderboard(day);
      note.textContent = rows.length ? (reveal ? '' : t('routeHidden')) : t('boardEmpty');
      note.hidden = !note.textContent;
      list.replaceChildren(...rows.map((r, i) => el('li', {},
        el('span', { class: 'rk', text: String(i + 1) }),
        el('span', { class: 'nk' }, el('b', { text: String(r.nickname) }), reveal && Array.isArray(r.path) ? el('span', { class: 'rt', text: r.path.map(String).join(' → ') }) : null),
        el('span', { class: 'ck', text: t('clicksN', { n: Number(r.clicks) }) + (r.used_hint ? ' · ' + t('hintTag') : '') }))));
    } catch (e) { note.hidden = false; note.textContent = t('boardErr'); }
  };
  box.addEventListener('refresh', fill);
  fill();
  return box;
}

/* ---------- boot ---------- */
auth.load();
setLang(lang, false);
applyStatic();
route();
}
