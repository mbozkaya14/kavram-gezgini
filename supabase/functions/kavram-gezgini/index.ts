// Kavram Gezgini sunucu fonksiyonu
//   GET  /kavram-gezgini/gunluk?lang=tr   -> bugünün meydan okuma çifti (yoksa seçer ve kaydeder)
//   POST /kavram-gezgini/skor             -> rotayı Wikipedia'da doğrular, doğruysa skoru kaydeder
//   GET  /kavram-gezgini/sinif?code=ABC234             -> sınıfın adı, branşı, tık hakkı ve güncel turu
//   GET  /kavram-gezgini/sinif-skorlar?code=..&round=.. -> o turun sınıf sıralaması
//   POST /kavram-gezgini/sinif-skor                      -> öğrenci sonucunu Wikipedia'da doğrulayıp kaydeder
// Veritabanına yalnızca bu fonksiyon yazar (secret key ile). Tarayıcı yalnızca okuyabilir (RLS).

import { createClient } from 'npm:@supabase/supabase-js@2';

const MAX_CLICKS = 4;
const LANGS = ['tr', 'en'];
const NICK_RE = /^[A-Za-z0-9çğıöşüÇĞİÖŞÜ _.-]{2,24}$/;
// Wikimedia User-Agent kuralı: uygulama adı ve iletişim bilgisi (sitenin adresi).
const USER_AGENT = 'KavramGezgini/1.0 (https://mbozkaya14.github.io/kavram-gezgini/)';

// Tarayıcıdan yalnızca bu adreslerden gelen istekler kabul edilir (CORS).
// localhost ve 127.0.0.1 kendi bilgisayarınızda deneme yapabilmeniz için.
const ALLOWED_ORIGINS = [/^https:\/\/mbozkaya14\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
function corsFor(origin: string | null): Record<string, string> {
  const base = {
    'Access-Control-Allow-Headers': 'apikey, authorization, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Vary': 'Origin',
  };
  return origin && ALLOWED_ORIGINS.some((re) => re.test(origin)) ? { ...base, 'Access-Control-Allow-Origin': origin } : base;
}

class HttpError extends Error {
  constructor(public status: number, public code: string, public extra: Record<string, unknown> = {}) { super(code); }
}

const json = (status: number, body: unknown, cors: Record<string, string>) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } });

// Ortam değişkenlerindeki anahtarlar tek değer, JSON nesnesi ya da JSON dizisi olabilir.
function keysFrom(name: string): string[] {
  const raw = Deno.env.get(name);
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    if (typeof v === 'string') return [v];
    if (Array.isArray(v)) return v.map(String);
    if (v && typeof v === 'object') return Object.values(v).map(String);
  } catch { /* düz metin */ }
  return raw.split(',').map((s) => s.trim()).filter(Boolean);
}

const PUBLIC_KEYS = new Set([...keysFrom('SUPABASE_PUBLISHABLE_KEYS'), ...keysFrom('SUPABASE_ANON_KEY')]);
const SECRET_KEY = keysFrom('SUPABASE_SECRET_KEYS')[0] ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const db = createClient(Deno.env.get('SUPABASE_URL') ?? '', SECRET_KEY, { auth: { persistSession: false } });

// İstanbul saatine göre bugünün tarihi (YYYY-MM-DD)
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());

/* ---------- Wikipedia ---------- */
async function wiki(lang: string, params: Record<string, string>) {
  const url = new URL(`https://${lang}.wikipedia.org/w/api.php`);
  for (const [k, v] of Object.entries({ format: 'json', formatversion: '2', ...params })) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT, 'Api-User-Agent': USER_AGENT } });
  if (!res.ok) throw new HttpError(502, 'wikipedia_unavailable');
  const data = await res.json();
  if (data.error) throw new HttpError(502, 'wikipedia_error');
  return data;
}

// "from" sayfasında "to" sayfasına giden bir bağlantı var mı? Yönlendirmeler üzerinden giden bağlantılar da sayılır.
async function linksTo(lang: string, from: string, to: string): Promise<boolean> {
  const direct = await wiki(lang, { action: 'query', prop: 'links', titles: from, pltitles: to, plnamespace: '0' });
  if (direct.query?.pages?.[0]?.links?.length) return true;
  const rd = await wiki(lang, { action: 'query', prop: 'redirects', titles: to, rdnamespace: '0', rdlimit: '50' });
  const aliases: string[] = (rd.query?.pages?.[0]?.redirects ?? []).map((r: { title: string }) => r.title);
  if (!aliases.length) return false;
  const viaRedirect = await wiki(lang, { action: 'query', prop: 'links', titles: from, pltitles: aliases.join('|'), plnamespace: '0' });
  return !!viaRedirect.query?.pages?.[0]?.links?.length;
}

// Bilinen 30 kavram (sitedeki CURATED listesiyle aynı). Günlük çift bunların girişindeki bağlantılardan seçilir:
// herkesin tanıdığı konular, ama her gün farklı ve tahmin edilemez.
const CURATED: Record<string, string[]> = {
  tr: ['VII. Kleopatra', 'Caz', 'Fotosentez', 'Ramen', 'Tetris', 'Yanardağ', 'Pizza', 'Ahtapot', 'Mona Lisa', 'Satranç',
    'Kara delik', 'Kahve', 'Dinozor', 'Ay', 'Leonardo da Vinci', 'Çikolata', 'Olimpiyat Oyunları', 'Mısır piramitleri', 'Samuray', 'Vikingler',
    'Bal arısı', 'İnternet', 'Lale', 'Penguen', 'The Beatles', 'Elektrik', 'İpek Yolu', 'Futbol', 'Wolfgang Amadeus Mozart', 'Gökkuşağı'],
  en: ['Cleopatra', 'Jazz', 'Photosynthesis', 'Ramen', 'Tetris', 'Volcano', 'Pizza', 'Octopus', 'Mona Lisa', 'Chess',
    'Black hole', 'Coffee', 'Dinosaur', 'Moon', 'Leonardo da Vinci', 'Chocolate', 'Olympic Games', 'Egyptian pyramids', 'Samurai', 'Vikings',
    'Western honey bee', 'Internet', 'Tulip', 'Penguin', 'The Beatles', 'Electricity', 'Silk Road', 'Association football', 'Wolfgang Amadeus Mozart', 'Rainbow'],
};
const pick = <T,>(arr: T[]): T | undefined => arr.length ? arr[Math.floor(Math.random() * arr.length)] : undefined;
const YEARISH = /^\d{1,4}$|^\d{3,4}'?(ler|lar|s)$/i;

// Makalenin giriş paragraflarındaki bağlantılar, metindeki sırasıyla (bilgi kutusu ve tablolar hariç).
async function leadLinks(lang: string, title: string): Promise<string[]> {
  const j = await wiki(lang, { action: 'parse', page: title, prop: 'text', section: '0', redirects: '1', disableeditsection: '1' });
  const html: string = j.parse?.text ?? '';
  const out: string[] = [];
  for (const para of html.match(/<p>[\s\S]*?<\/p>/g) ?? []) {
    for (const m of para.matchAll(/href="\/wiki\/([^"#]+)/g)) {
      let name: string;
      try { name = decodeURIComponent(m[1]).replace(/_/g, ' '); } catch { continue; }
      if (name.includes(':') || YEARISH.test(name) || out.includes(name)) continue;
      out.push(name);
    }
  }
  return out;
}
async function isArticle(lang: string, titles: string[]): Promise<Map<string, string>> {
  // giriş adı -> asıl başlık; anlam ayrımı ve olmayan sayfalar dışarıda kalır
  const info = await wiki(lang, { action: 'query', prop: 'pageprops', ppprop: 'disambiguation', redirects: '1', titles: titles.join('|') });
  const q = info.query ?? {};
  const norm = new Map<string, string>((q.normalized ?? []).map((x: { from: string; to: string }) => [x.from, x.to]));
  const redir = new Map<string, string>((q.redirects ?? []).map((x: { from: string; to: string }) => [x.from, x.to]));
  const good = new Set((q.pages ?? []).filter((p: { missing?: boolean; invalid?: boolean; pageprops?: Record<string, string> }) =>
    !p.missing && !p.invalid && !(p.pageprops && 'disambiguation' in p.pageprops)).map((p: { title: string }) => p.title));
  const out = new Map<string, string>();
  for (const t of titles) { let n = norm.get(t) ?? t; n = redir.get(n) ?? n; if (good.has(n)) out.set(t, n); }
  return out;
}
async function enoughLinks(lang: string, t: string) {
  const l = await wiki(lang, { action: 'query', prop: 'links', titles: t, plnamespace: '0', pllimit: '10' });
  return (l.query.pages[0].links ?? []).length >= 10;
}
async function enoughBacklinks(lang: string, t: string) {
  const b = await wiki(lang, { action: 'query', list: 'backlinks', bltitle: t, blnamespace: '0', bllimit: '5' });
  return (b.query.backlinks ?? []).length >= 5;
}

// Günlük çift: iki bilinen kavramın girişindeki bağlantılardan birer tane (sitedeki "Normal" zorlukla aynı).
// Başlangıçta en az 10 bağlantı, hedefe en az 5 bağlantı olmalı. Olmazsa eski yönteme (tamamen rastgele) düşer.
async function pickFamiliarPair(lang: string): Promise<[string, string] | null> {
  const list = CURATED[lang] ?? [];
  for (let attempt = 0; attempt < 5; attempt++) {
    const seeds = [pick(list), pick(list)].filter(Boolean) as string[];
    if (seeds.length < 2 || seeds[0] === seeds[1]) continue;
    const leads = await Promise.all(seeds.map((s) => leadLinks(lang, s).catch(() => [] as string[])));
    const names = leads.map((l) => pick(l.slice(0, 15))).filter(Boolean) as string[];
    if (names.length < 2) continue;
    const ok = await isArticle(lang, names);
    const start = ok.get(names[0]), target = ok.get(names[1]);
    if (!start || !target || start === target || seeds.includes(start) || seeds.includes(target)) continue;
    if (await enoughLinks(lang, start) && await enoughBacklinks(lang, target)) return [start, target];
  }
  return null;
}
async function pickRandomPair(lang: string): Promise<[string, string]> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const rnd = await wiki(lang, { action: 'query', list: 'random', rnnamespace: '0', rnlimit: '10' });
    const titles: string[] = rnd.query.random.map((r: { title: string }) => r.title);
    const info = await wiki(lang, { action: 'query', prop: 'pageprops', ppprop: 'disambiguation', titles: titles.join('|') });
    const ok = (info.query.pages as { title: string; pageprops?: Record<string, string> }[])
      .filter((p) => !(p.pageprops && 'disambiguation' in p.pageprops)).map((p) => p.title);
    let start: string | null = null, target: string | null = null;
    for (const t of ok) {
      if (!start) { if (await enoughLinks(lang, t)) { start = t; continue; } }
      else if (!target && t !== start && await enoughBacklinks(lang, t)) { target = t; break; }
    }
    if (start && target) return [start, target];
  }
  throw new HttpError(503, 'no_pair_found');
}
async function pickPair(lang: string): Promise<[string, string]> {
  try { const p = await pickFamiliarPair(lang); if (p) return p; } catch (e) { console.error('familiar pair failed', e); }
  return pickRandomPair(lang);
}

/* ---------- işlemler ---------- */
async function getDaily(lang: string) {
  const day = today();
  const find = () => db.from('daily_challenges').select('day, lang, start_title, target_title').eq('day', day).eq('lang', lang).maybeSingle();
  let { data, error } = await find();
  if (error) throw new HttpError(500, 'db_error');
  if (!data) {
    const [start_title, target_title] = await pickPair(lang);
    // Aynı anda iki istek gelirse ilki kazanır; ikincisi kaydedileni okur.
    const ins = await db.from('daily_challenges').upsert({ day, lang, start_title, target_title }, { onConflict: 'day,lang', ignoreDuplicates: true });
    if (ins.error) throw new HttpError(500, 'db_error');
    ({ data, error } = await find());
    if (error || !data) throw new HttpError(500, 'db_error');
  }
  return data;
}

async function submitScore(body: unknown) {
  const b = (body ?? {}) as Record<string, unknown>;
  const lang = String(b.lang ?? '');
  const nickname = String(b.nickname ?? '').trim().replace(/\s+/g, ' ');
  const path = b.path;
  const used_hint = b.used_hint === true;

  if (!LANGS.includes(lang)) throw new HttpError(400, 'bad_lang');
  if (!NICK_RE.test(nickname)) throw new HttpError(400, 'bad_nickname');
  if (!Array.isArray(path) || path.length < 2 || path.length > MAX_CLICKS + 1 ||
      !path.every((p) => typeof p === 'string' && p.length >= 1 && p.length <= 255)) throw new HttpError(400, 'bad_path');

  const pair = await getDaily(lang);
  if (path[0] !== pair.start_title || path[path.length - 1] !== pair.target_title) throw new HttpError(422, 'wrong_pair');

  // Her adımı Wikipedia'da doğrula: i. sayfada (i+1). sayfaya bağlantı olmalı.
  for (let i = 0; i < path.length - 1; i++) {
    if (!(await linksTo(lang, path[i], path[i + 1]))) throw new HttpError(422, 'invalid_step', { step: i + 1, from: path[i], to: path[i + 1] });
  }

  const ins = await db.from('scores')
    .insert({ lang, mode: 'daily', day: pair.day, nickname, start_title: pair.start_title, target_title: pair.target_title, path, used_hint })
    .select('id, clicks, created_at').single();
  if (ins.error) {
    if (ins.error.code === '23505') throw new HttpError(409, 'nickname_taken');
    throw new HttpError(500, 'db_error');
  }
  const mine = ins.data;
  const better = await db.from('scores').select('id', { count: 'exact', head: true })
    .eq('lang', lang).eq('mode', 'daily').eq('day', pair.day)
    .or(`clicks.lt.${mine.clicks},and(clicks.eq.${mine.clicks},created_at.lt.${mine.created_at})`);
  return { ok: true, day: pair.day, clicks: mine.clicks, rank: (better.count ?? 0) + 1 };
}

/* ---------- sınıf modu ---------- */
// Öğrencilerin hesabı yok: sınıfı koduyla bulur, sonucu rota doğrulandıktan sonra service_role ile yazarız.
const CODE_RE = /^[A-HJKMNP-Z2-9]{6}$/;
async function classByCode(rawCode: string) {
  const code = String(rawCode ?? '').toUpperCase().replace(/\s+/g, '');
  if (!CODE_RE.test(code)) throw new HttpError(404, 'class_not_found');
  const c = await db.from('kg_classes').select('id, name, branch, lang, click_limit').eq('code', code).maybeSingle();
  if (c.error) throw new HttpError(500, 'db_error');
  if (!c.data) throw new HttpError(404, 'class_not_found');
  const r = await db.from('kg_class_rounds').select('id, start_title, target_title, created_at')
    .eq('class_id', c.data.id).order('created_at', { ascending: false }).order('id', { ascending: false }).limit(1).maybeSingle();
  if (r.error) throw new HttpError(500, 'db_error');
  return { code, cls: c.data, round: r.data };
}
async function getClass(code: string) {
  const { cls, round } = await classByCode(code);
  return { name: cls.name, branch: cls.branch, lang: cls.lang, click_limit: cls.click_limit,
    round: round ? { id: round.id, start_title: round.start_title, target_title: round.target_title } : null };
}
async function classScores(code: string, roundId: number) {
  const { cls } = await classByCode(code);
  const r = await db.from('kg_class_rounds').select('id').eq('id', roundId).eq('class_id', cls.id).maybeSingle();
  if (r.error) throw new HttpError(500, 'db_error');
  if (!r.data) throw new HttpError(404, 'round_not_found');
  const s = await db.from('kg_class_scores').select('nickname, clicks, won, used_hint, path, created_at').eq('round_id', roundId)
    .order('won', { ascending: false }).order('clicks', { ascending: true }).order('created_at', { ascending: true }).limit(100);
  if (s.error) throw new HttpError(500, 'db_error');
  return s.data;
}
async function submitClassScore(body: unknown) {
  const b = (body ?? {}) as Record<string, unknown>;
  const nickname = String(b.nickname ?? '').trim().replace(/\s+/g, ' ');
  const roundId = Number(b.round_id);
  const path = b.path;
  const used_hint = b.used_hint === true;
  const { cls, round } = await classByCode(String(b.code ?? ''));
  if (!round || round.id !== roundId) throw new HttpError(409, 'round_closed'); // yalnızca güncel tur sonuç kabul eder
  if (!NICK_RE.test(nickname)) throw new HttpError(400, 'bad_nickname');
  if (!Array.isArray(path) || path.length < 2 || path.length > cls.click_limit + 1 ||
      !path.every((p) => typeof p === 'string' && p.length >= 1 && p.length <= 255)) throw new HttpError(400, 'bad_path');
  if (path[0] !== round.start_title) throw new HttpError(422, 'wrong_pair');
  const won = path[path.length - 1] === round.target_title;
  if (!won && path.length !== cls.click_limit + 1) throw new HttpError(400, 'bad_path'); // kaybeden tüm haklarını kullanmış olmalı
  for (let i = 0; i < path.length - 1; i++) {
    if (!(await linksTo(cls.lang, path[i], path[i + 1]))) throw new HttpError(422, 'invalid_step', { step: i + 1, from: path[i], to: path[i + 1] });
  }
  const ins = await db.from('kg_class_scores').insert({ round_id: round.id, nickname, path, won, used_hint }).select('id, clicks, created_at').single();
  if (ins.error) {
    if (ins.error.code === '23505') throw new HttpError(409, 'nickname_taken');
    throw new HttpError(500, 'db_error');
  }
  let rank: number | null = null;
  if (won) {
    const better = await db.from('kg_class_scores').select('id', { count: 'exact', head: true }).eq('round_id', round.id).eq('won', true)
      .or(`clicks.lt.${ins.data.clicks},and(clicks.eq.${ins.data.clicks},created_at.lt.${ins.data.created_at})`);
    rank = (better.count ?? 0) + 1;
  }
  return { ok: true, won, clicks: ins.data.clicks, rank };
}

/* ---------- giriş noktası ---------- */
Deno.serve(async (req) => {
  const cors = corsFor(req.headers.get('Origin'));
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  try {
    // Publishable anahtar herkese açıktır; bu kontrol yalnızca isteğin bu siteden geldiğini kabaca ayırt eder.
    // Asıl koruma: veritabanı kuralları ve rotanın Wikipedia'da doğrulanması.
    const key = req.headers.get('apikey') ?? '';
    if (PUBLIC_KEYS.size && !PUBLIC_KEYS.has(key)) throw new HttpError(401, 'bad_apikey');

    const url = new URL(req.url);
    const route = url.pathname.split('/').filter(Boolean).pop();

    if (req.method === 'GET' && route === 'gunluk') {
      const lang = url.searchParams.get('lang') ?? 'tr';
      if (!LANGS.includes(lang)) throw new HttpError(400, 'bad_lang');
      return json(200, await getDaily(lang), cors);
    }
    if (req.method === 'GET' && route === 'sinif') return json(200, await getClass(url.searchParams.get('code') ?? ''), cors);
    if (req.method === 'GET' && route === 'sinif-skorlar') {
      const round = Number(url.searchParams.get('round'));
      if (!Number.isSafeInteger(round) || round < 1) throw new HttpError(400, 'bad_round');
      return json(200, await classScores(url.searchParams.get('code') ?? '', round), cors);
    }
    if (req.method === 'POST' && (route === 'skor' || route === 'sinif-skor')) {
      const text = await req.text();
      if (text.length > 4000) throw new HttpError(413, 'too_large');
      let body: unknown;
      try { body = JSON.parse(text); } catch { throw new HttpError(400, 'bad_json'); }
      return json(200, route === 'skor' ? await submitScore(body) : await submitClassScore(body), cors);
    }
    throw new HttpError(404, 'not_found');
  } catch (e) {
    if (e instanceof HttpError) return json(e.status, { ok: false, error: e.code, ...e.extra }, cors);
    console.error(e);
    return json(500, { ok: false, error: 'server_error' }, cors);
  }
});
