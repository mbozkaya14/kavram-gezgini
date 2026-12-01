// Kavram Gezgini sunucu fonksiyonu
//   GET  /kavram-gezgini/gunluk?lang=tr   -> bugünün meydan okuma çifti (yoksa seçer ve kaydeder)
//   POST /kavram-gezgini/skor             -> rotayı Wikipedia'da doğrular, doğruysa skoru kaydeder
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

// Günlük çift: tamamen rastgele, ama anlam ayrımı sayfası olmayan, bağlantısı olan bir başlangıç
// ve en az birkaç sayfanın bağlantı verdiği bir hedef (yoksa hedefe ulaşmak imkânsız olur).
async function pickPair(lang: string): Promise<[string, string]> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const rnd = await wiki(lang, { action: 'query', list: 'random', rnnamespace: '0', rnlimit: '10' });
    const titles: string[] = rnd.query.random.map((r: { title: string }) => r.title);
    const info = await wiki(lang, { action: 'query', prop: 'pageprops', ppprop: 'disambiguation', titles: titles.join('|') });
    const ok = (info.query.pages as { title: string; pageprops?: Record<string, string> }[])
      .filter((p) => !(p.pageprops && 'disambiguation' in p.pageprops)).map((p) => p.title);
    let start: string | null = null, target: string | null = null;
    for (const t of ok) {
      if (!start) {
        const l = await wiki(lang, { action: 'query', prop: 'links', titles: t, plnamespace: '0', pllimit: '10' });
        if ((l.query.pages[0].links ?? []).length >= 10) { start = t; continue; }
      } else if (!target && t !== start) {
        const b = await wiki(lang, { action: 'query', list: 'backlinks', bltitle: t, blnamespace: '0', bllimit: '5' });
        if ((b.query.backlinks ?? []).length >= 5) { target = t; break; }
      }
    }
    if (start && target) return [start, target];
  }
  throw new HttpError(503, 'no_pair_found');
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
    if (req.method === 'POST' && route === 'skor') {
      const text = await req.text();
      if (text.length > 4000) throw new HttpError(413, 'too_large');
      let body: unknown;
      try { body = JSON.parse(text); } catch { throw new HttpError(400, 'bad_json'); }
      return json(200, await submitScore(body), cors);
    }
    throw new HttpError(404, 'not_found');
  } catch (e) {
    if (e instanceof HttpError) return json(e.status, { ok: false, error: e.code, ...e.extra }, cors);
    console.error(e);
    return json(500, { ok: false, error: 'server_error' }, cors);
  }
});
