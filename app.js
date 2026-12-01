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
    kindTrail: 'Keşif rotası', kindHunt: 'Rota Avı'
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
    kindTrail: 'Exploration trail', kindHunt: 'Path Hunt'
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
const NS = new Set(['dosya','file','image','resim','kategori','category','vikipedi','wikipedia','şablon','template','yardım','help','portal','özel','special','kullanıcı','user','tartışma','talk','modül','module','taslak','draft','mediawiki','vikisözlük','wiktionary']);
const MONTHS = /^(\d{1,2} (ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)|(january|february|march|april|may|june|july|august|september|october|november|december) \d{1,2})$/i;

/* ---------- small helpers ---------- */
const $ = s => document.querySelector(s);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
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
const wikiUrl = (title, L = lang) => `https://${L}.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;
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
const isDisambig = p => !!(p && p.pageprops && 'disambiguation' in p.pageprops);

/* ---------- Wikipedia API ---------- */
class ApiError extends Error { constructor(kind, msg) { super(msg || kind); this.kind = kind; } }
const cache = new Map();
let agentOk = true; // drop the Api-User-Agent header if a browser or proxy rejects it

async function api(params, { L = lang, fresh = false } = {}) {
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
async function summaries(titles, L = lang) {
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
async function leadLinks(title, L = lang) {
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
async function allLinks(title, L = lang) {
  const j = await api({ action: 'parse', page: title, prop: 'links', redirects: '1' }, { L });
  const names = (j.parse.links || []).filter(x => x.ns === 0 && x.exists !== false).map(x => x.title);
  return [...new Set(names)].sort((a, b) => a.localeCompare(b, L));
}
async function randomTitles(n, L = lang) {
  const j = await api({ action: 'query', list: 'random', rnnamespace: '0', rnlimit: String(n) }, { L, fresh: true });
  return (j.query.random || []).map(r => r.title);
}
async function prefixSearch(q, L = lang) {
  const j = await api({ action: 'query', list: 'prefixsearch', pssearch: q, pslimit: '7', psnamespace: '0' }, { L });
  return (j.query.prefixsearch || []).map(r => r.title);
}
async function fullSearch(q, L = lang) {
  const j = await api({ action: 'query', list: 'search', srsearch: q, srlimit: '6', srnamespace: '0', srprop: '' }, { L });
  return (j.query.search || []).map(r => r.title);
}
async function langLink(title, from, to) {
  const j = await api({ action: 'query', prop: 'langlinks', titles: title, redirects: '1', lllang: to }, { L: from });
  const p = (j.query.pages || [])[0];
  return p && p.langlinks && p.langlinks[0] ? p.langlinks[0].title : null;
}
async function backlinks(title, L = lang) {
  const j = await api({ action: 'query', list: 'backlinks', bltitle: title, blnamespace: '0', bllimit: '30', blfilterredir: 'nonredirects' }, { L });
  return (j.query.backlinks || []).map(b => b.title);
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
async function rest(path, { method = 'GET', body } = {}) {
  const tok = await accessToken();
  if (!tok) throw new ApiError('noauth');
  busy(true);
  try {
    const headers = { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + tok };
    if (body) { headers['Content-Type'] = 'application/json'; headers.Prefer = 'return=minimal'; }
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
    if (res.status === 401) { auth.save(null); throw new ApiError('noauth'); }
    if (!res.ok) {
      let d = {};
      try { d = await res.json(); } catch (e) {}
      const err = new ApiError('net', 'HTTP ' + res.status); err.code = String(d.message || '');
      throw err;
    }
    return method === 'GET' ? res.json() : null;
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
  $('#tabGame').setAttribute('href', '#oyun/' + lang);
  $('#tabExplore').setAttribute('href', S.lastExplore && /^#(kesif|av)\//.test(S.lastExplore) && S.lastExplore.split('/')[1] === lang ? S.lastExplore : '#');
  renderAcct();
}
function setMode(m) {
  S.mode = m;
  for (const id of ['#tabGame', '#tabExplore', '#acct']) $(id).removeAttribute('aria-current');
  const on = { game: '#tabGame', explore: '#tabExplore', home: '#tabExplore', account: '#acct' }[m];
  if (on) $(on).setAttribute('aria-current', 'page');
  if (m === 'game') document.title = t('tabGame') + ' · ' + t('appName');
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
const MODES = new Set(['', 'kesif', 'av', 'oyun', 'gunluk', 'hesap']);
function route() {
  if (consumeAuthHash()) return;
  const { m, L, list } = parts();
  if (L && STR[L] && L !== lang) { setLang(L); if (m === 'kesif' || m === 'av') { S.roots = []; S.cur = null; S.hunt = null; } }
  applyStatic();
  if (m === 'kesif' && list.length) { S.hunt = null; return openPath(list); }
  if (m === 'av') return openHunt();
  if (m === 'hesap') return showAccount();
  if (m === 'gunluk') return startDaily();
  if (m === 'oyun') return startGame(list.length >= 2 ? list.slice(0, 2) : list.length === 1 ? [list[0], null] : null);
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
  if (S.mode === 'game') { location.hash = (S.game && S.game.daily ? '#gunluk/' : '#oyun/') + L; return; }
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
      el('div', { class: 'row', style: 'margin-top:12px' }, rndBtn, huntToggle(), el('a', { class: 'btn blue', href: '#oyun/' + lang, text: t('startGame') }))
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
  const playBtn = el('button', { class: 'btn blue', type: 'button', text: t('playFrom'), onclick: () => { location.hash = '#oyun/' + lang + '/' + encodeURIComponent(p.title); } });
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
      newBtn));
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
  return el('div', { class: 'result found', role: 'status', tabindex: '-1' },
    el('h2', { text: t('found') }),
    el('p', { text: t('foundText', { a: h.start, b: h.target, n: clicks }) }),
    el('ol', { class: 'chain', 'aria-label': t('route') }, chain.map((x, i) => el('li', { class: i === 0 ? 'first' : i === clicks ? 'last' : '' }, el('span', { text: x })))),
    h.t0 ? el('p', { class: 'small', style: 'color:#fff', text: t('foundTime', { t: fmtTime(Date.now() - h.t0) }) }) : null,
    el('div', { class: 'row' }, newBtn, save, copyBtn,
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

/* ---------- 4-Click Challenge ---------- */
const stats = {
  read() { return { played: Number(store.get('kg_played', 0)) || 0, won: Number(store.get('kg_won', 0)) || 0, streak: Number(store.get('kg_streak', 0)) || 0, best: Number(store.get('kg_best', 0)) || 0 }; },
  record(win, clicks) {
    const s = this.read();
    s.played += 1;
    if (win) { s.won += 1; s.streak += 1; s.best = s.best ? Math.min(s.best, clicks) : clicks; } else s.streak = 0;
    store.set('kg_played', s.played); store.set('kg_won', s.won); store.set('kg_streak', s.streak); store.set('kg_best', s.best);
  }
};
async function startGame(pair, opts = {}) {
  setMode('game');
  const tok = ++navTok;
  const G = S.game = { lang, daily: opts.daily || null, start: null, target: null, path: [], left: CLICK_LIMIT, state: 'loading', hint: null, links: [], lead: [], here: null, filter: '', shown: 150 };
  mount(el('section', { class: 'band' }, gameHead(), el('p', { class: 'muted', text: t(G.daily ? 'dailyLoading' : 'pairLoading') }), el('div', { class: 'sk', style: 'height:110px' })));
  try {
    let start = null, target = null;
    if (pair && pair[0] && pair[1]) {
      const get = await summaries(pair);
      start = get(pair[0]); target = get(pair[1]);
      if (!start || !target) throw new ApiError('missing');
    } else {
      let fixed = null;
      if (pair && pair[0]) { fixed = (await summaries([pair[0]]))(pair[0]); if (!fixed) throw new ApiError('missing'); }
      for (let attempt = 0; attempt < 5 && !target; attempt++) {
        const names = await randomTitles(fixed ? 3 : 4);
        const get = await summaries(names);
        if (tok !== navTok) return;
        const ok = names.map(get).filter(p => p && !isDisambig(p) && (!fixed || p.title !== fixed.title));
        if (fixed && ok[0]) { start = fixed; target = ok[0]; }
        else if (!fixed && ok.length >= 2 && ok[0].title !== ok[1].title) { start = ok[0]; target = ok[1]; }
      }
    }
    if (!start || !target || start.title === target.title) throw new ApiError('pair');
    G.start = start; G.target = target; G.path = [start.title];
    history.replaceState(null, '', G.daily ? '#gunluk/' + lang : '#oyun/' + lang + '/' + encodeURIComponent(start.title) + '|' + encodeURIComponent(target.title));
    await enterPage(start.title, false, tok);
  } catch (e) {
    if (tok !== navTok) return;
    mount(el('section', { class: 'band' }, gameHead(), e.kind === 'pair' ? el('div', { class: 'msg' }, el('p', { text: t('pairFail') }), el('button', { class: 'btn red', type: 'button', text: t('retry'), onclick: () => startGame(pair) })) : errorBox(e, () => startGame(pair), pair && pair[0])));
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
    if (lead.title === G.target.title) { G.state = 'won'; stats.record(true, G.path.length - 1); }
    else if (G.left <= 0) { G.state = 'lost'; stats.record(false, CLICK_LIMIT); }
    else G.state = 'playing';
    if (G.daily && (G.state === 'won' || G.state === 'lost')) store.set(dailyKey(G.daily.day), JSON.stringify({ state: G.state, path: G.path, hint: !!G.hint, rank: null }));
    renderGame();
  } catch (e) {
    if (tok !== navTok || G !== S.game) return;
    G.state = 'playing';
    renderGame(errorBox(e, () => enterPage(title, isClick), title));
  }
}
function gameHead() {
  const s = stats.read();
  const skipBtn = el('button', { class: 'btn', type: 'button', text: t('skip'), onclick: () => startGame(null) });
  const daily = !!(S.game && S.game.daily);
  const sw = el('nav', { class: 'modesw', 'aria-label': t('tabGame') },
    el('a', { href: '#oyun/' + lang, text: t('modeRandom'), 'aria-current': daily ? null : 'page' }),
    el('a', { href: '#gunluk/' + lang, text: t('modeDaily'), 'aria-current': daily ? 'page' : null }));
  return el('div', { class: 'ghead' },
    el('div', {}, el('h1', { text: t('tabGame') }), sw, el('p', { text: daily ? t('dailyIntro', { n: CLICK_LIMIT }) : t('gameIntro', { n: CLICK_LIMIT }) })),
    el('div', { class: 'row', style: 'gap:24px' },
      el('div', { class: 'stats', 'aria-label': t('stats') },
        [['played', s.played], ['won', s.won], ['streak', s.streak], ['best', s.best || '–']].map(([k, v]) => el('div', {}, el('b', { text: v }), el('span', { text: t(k) })))),
      S.game && !S.game.daily && (S.game.state === 'playing' || S.game.state === 'loading') && S.game.target ? skipBtn : null));
}
function routeStrip(G) {
  const items = [];
  const over = G.state === 'won' || G.state === 'lost';
  for (let i = 0; i <= CLICK_LIMIT; i++) {
    const name = G.path[i];
    const isCur = i === G.path.length - 1;
    const cls = [name ? 'done' : '', isCur && !over ? 'cur' : ''].join(' ');
    items.push(el('li', { class: cls },
      el('span', { class: 'dot', text: i === 0 ? '' : String(i) }),
      el('span', { class: 'lbl' }, el('span', { class: 'nm', text: name || '' }), el('span', { class: 'lb', text: i === 0 ? t('start') : t('click', { n: i }) }))));
  }
  const won = G.state === 'won';
  items.push(el('li', { class: 'tgt' + (won ? ' won' : '') + (won && G.path.length - 1 === CLICK_LIMIT ? ' done' : '') },
    el('span', { class: 'dot' }),
    el('span', { class: 'lbl' }, el('span', { class: 'nm', text: G.target.title }), el('span', { class: 'lb', text: t('target') }))));
  const ol = el('ol', { class: 'route', 'aria-label': t('route') }, items);
  ol.style.setProperty('--n', CLICK_LIMIT + 2);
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
  const side = el('aside', { class: 'side' }, leftN, targetCard(G), over ? null : hintBox(G), G.daily ? boardBox(G.daily.day, over) : null);
  top.append(el('div', { class: 'ggrid' }, main, side));
  mount(top);
}
function linksPanel(G, busy) {
  const hot = new Set(G.hint || []);
  const pick = name => () => {
    if (S.game !== G || G.state !== 'playing') return;
    G.state = 'loading';
    view.querySelectorAll('.lk').forEach(b => { b.disabled = true; });
    enterPage(name, true);
  };
  const chip = (name, extra = '') => el('button', { class: 'lk' + extra + (hot.has(name) ? ' hot' : ''), type: 'button', text: name, disabled: busy, onclick: pick(name) });
  const panel = el('div', { class: 'links' });
  if (!G.links.length) { panel.append(el('p', { class: 'muted', text: t('noLinks') })); return panel; }
  if (G.lead.length) panel.append(el('h3', { text: t('leadLinks') }), el('div', { class: 'chips' }, G.lead.slice(0, 24).map(n => chip(n, ' lead'))));
  const input = el('input', { type: 'search', id: 'linkFilter', placeholder: t('filterPh'), 'aria-label': t('filterPh'), value: G.filter });
  const count = el('span', { class: 'small' });
  const list = el('div', { class: 'chips' });
  const more = el('button', { class: 'btn', type: 'button', text: t('showMore') });
  const fill = () => {
    const q = G.filter.toLocaleLowerCase(lang);
    const hits = q ? G.links.filter(n => n.toLocaleLowerCase(lang).includes(q)) : G.links;
    count.textContent = t('nLinks', { n: hits.length });
    list.replaceChildren(...hits.slice(0, G.shown).map(n => chip(n)));
    if (!hits.length) list.append(el('p', { class: 'muted', text: t('noMatch') }));
    more.hidden = hits.length <= G.shown;
  };
  input.addEventListener('input', () => { G.filter = input.value; G.shown = 150; fill(); });
  more.addEventListener('click', () => { G.shown += 300; fill(); });
  panel.append(el('div', { class: 'row', style: 'justify-content:space-between' }, el('h3', { text: t('allLinks') }), count), input, list, more);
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
function hintBox(G) {
  const box = el('div', { class: 'hintbox' });
  if (G.hint) {
    box.append(el('h3', { text: t('hint') }), el('p', { class: 'small', text: G.hint.length ? t('hintText') : t('hintNone') }),
      el('div', { class: 'chips' }, G.hint.slice(0, 14).map(n => el('span', { class: 'lk' + (G.links.includes(n) ? ' hot' : ''), text: n }))));
    return box;
  }
  const b = el('button', { class: 'btn', type: 'button', text: t('hint') });
  b.addEventListener('click', async () => {
    b.disabled = true;
    try { G.hint = await backlinks(G.target.title); if (S.game === G) renderGame(); }
    catch (e) { b.disabled = false; }
  });
  box.append(b);
  return box;
}
function resultPanel(G) {
  const won = G.state === 'won';
  const shareUrl = G.daily ? SITE_URL + '#gunluk/' + lang : location.href;
  const shareBtn = el('button', { class: 'btn', type: 'button', text: t(G.daily ? 'shareDaily' : 'share') });
  shareBtn.addEventListener('click', () => copyText(shareUrl, shareBtn));
  if (G.daily) {
    return el('div', { class: 'result' + (won ? '' : ' lost'), role: 'status' },
      el('h2', { text: won ? t('win', { n: G.path.length - 1 }) : t('lose', { t: G.target.title }) }),
      el('p', { text: t('route') + ': ' + G.path.join(' → ') + (won ? '' : ' ✕ ' + G.target.title) }),
      G.hint ? el('p', { class: 'small', style: 'color:#fff', text: t('hintUsed') }) : null,
      won ? submitForm(G) : null,
      el('div', { class: 'row' },
        el('a', { class: 'btn solid', href: '#oyun/' + lang, text: t('playRandom') }),
        el('a', { class: 'btn', href: exploreHash([G.target.title]), text: t('exploreTarget') }),
        shareBtn));
  }
  return el('div', { class: 'result' + (won ? '' : ' lost'), role: 'status' },
    el('h2', { text: won ? t('win', { n: G.path.length - 1 }) : t('lose', { t: G.target.title }) }),
    el('p', { text: t('route') + ': ' + G.path.join(' → ') + (won ? '' : ' ✕ ' + G.target.title) }),
    G.hint ? el('p', { class: 'small', style: 'color:#fff', text: t('hintUsed') }) : null,
    el('div', { class: 'row' },
      el('button', { class: 'btn solid', type: 'button', text: t('newRound'), onclick: () => startGame(null) }),
      el('button', { class: 'btn', type: 'button', text: t('retryPair'), onclick: () => startGame([G.start.title, G.target.title]) }),
      el('a', { class: 'btn', href: exploreHash([G.target.title]), text: t('exploreTarget') }),
      shareBtn));
}

/* ---------- günün meydan okuması ---------- */
async function startDaily() {
  setMode('game');
  const tok = ++navTok;
  S.game = { lang, daily: {}, state: 'loading' };
  mount(el('section', { class: 'band' }, gameHead(), el('p', { class: 'muted', text: t('dailyLoading') }), el('div', { class: 'sk', style: 'height:110px' })));
  let pair;
  try { pair = await fnCall('gunluk?lang=' + lang); }
  catch (e) {
    if (tok !== navTok) return;
    mount(el('section', { class: 'band' }, gameHead(), el('div', { class: 'msg', role: 'alert' }, el('p', { text: t('dailyErr') }),
      el('div', { class: 'row' }, el('button', { class: 'btn red', type: 'button', text: t('retry'), onclick: startDaily }), el('a', { class: 'btn', href: '#oyun/' + lang, text: t('playRandom') })))));
    return;
  }
  if (tok !== navTok) return;
  const rec = dailyRecord(pair.day);
  if (rec && (rec.state === 'won' || rec.state === 'lost') && Array.isArray(rec.path)) return showDailyDone(pair, rec);
  startGame([pair.start_title, pair.target_title], { daily: pair });
}
function showDailyDone(pair, rec) {
  const G = S.game = { lang, daily: pair, start: { title: pair.start_title }, target: { title: pair.target_title }, path: rec.path.map(String), left: 0, state: rec.state, hint: rec.hint ? [] : null, links: [], lead: [], here: null, submitted: rec.rank || null };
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
