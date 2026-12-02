// Ortak test düzeneği.
// Site dosyaları diskten sunulur; Wikipedia ve Supabase istekleri sahte yanıtlarla karşılanır.
// Böylece testler ağa ihtiyaç duymaz ve her seferinde aynı sonucu verir.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BASE = 'http://kavram.test/';
const ARTIFACTS = path.join(__dirname, 'artifacts');

// Küçük bir sahte Wikipedia: başlık -> giriş paragrafındaki bağlantılar
const GRAPH = {
  'Caz': ['Müzik', 'Amerika Birleşik Devletleri'],
  'Müzik': ['Tetris', 'Ritim'],
  'Tetris': ['Video oyunu'],
  'Ramen': ['Japonya', 'Erişte'],
  'Japonya': ['Tokyo']
};
const DEFAULT_LINKS = ['Ritim', 'Japonya', 'Kahve', 'Satranç', 'Ay'];
const linksOf = t => GRAPH[t] || DEFAULT_LINKS;
const BACKLINKS = { 'Tetris': ['Müzik', 'Video oyunu', 'Alexey Pajitnov'] };

function wiki(u) {
  const p = Object.fromEntries(u.searchParams);
  if (p.action === 'parse' && p.prop === 'text') {
    const html = '<div class="mw-parser-output"><p>' + p.page + ' hakkında. ' +
      linksOf(p.page).map(x => `<a href="/wiki/${encodeURIComponent(x.replace(/ /g, '_'))}">${x}</a>`).join(', ') + '</p></div>';
    return { parse: { title: p.page, text: html } };
  }
  if (p.action === 'parse' && p.prop === 'links') return { parse: { title: p.page, links: [...linksOf(p.page), 'Zebra', 'Elma'].map(x => ({ ns: 0, title: x, exists: true })) } };
  if (p.list === 'random') return { query: { random: ['Köy A', 'Futbolcu B', 'Nehir C', 'Dağ D'].map(title => ({ title })) } };
  if (p.list === 'prefixsearch') return { query: { prefixsearch: [{ title: 'Ramen' }] } };
  if (p.list === 'search') return { query: { search: [{ title: 'Ramen' }] } };
  if (p.list === 'backlinks') return { query: { backlinks: (BACKLINKS[p.bltitle] || []).map(title => ({ title })) } };
  if (p.prop === 'langlinks') return { query: { pages: [{ title: p.titles }] } };
  if (p.prop === 'categories') return { query: { pages: [{ title: p.titles, categories: [{ title: 'Kategori:Video oyunları' }, { title: 'Kategori:1984 oyunları' }] }] } };
  if (p.action === 'query' && p.titles) return { query: { pages: p.titles.split('|').map(title => ({ title, extract: title + ' için özet.', description: title + ' açıklaması' })) } };
  return {};
}

// Sahte Supabase: günlük çift, skor tablosu, Auth ve kayıtlı rotalar (bellekte)
function supabaseMock() {
  const saved = [];
  let id = 1;
  // Sınıf modu: bellekte sınıflar, turlar, sonuçlar
  const classes = [], rounds = [], scores = [];
  let roundSeq = 100;
  const latestRound = cid => rounds.filter(r => r.class_id === cid).sort((a, b) => b.id - a.id)[0] || null;
  return async (route, u) => {
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    const req = route.request();
    const m = req.method();
    if (m === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    if (u.pathname.endsWith('/gunluk')) return route.fulfill({ headers: cors, json: { day: '2026-12-02', lang: u.searchParams.get('lang') || 'tr', start_title: 'Caz', target_title: 'Tetris' } });
    if (u.pathname.endsWith('/sinif')) {
      const c = classes.find(x => x.code === u.searchParams.get('code'));
      if (!c) return route.fulfill({ status: 404, headers: cors, json: { ok: false, error: 'class_not_found' } });
      const r = latestRound(c.id);
      return route.fulfill({ headers: cors, json: { name: c.name, branch: c.branch, lang: c.lang, click_limit: c.click_limit, round: r && { id: r.id, start_title: r.start_title, target_title: r.target_title } } });
    }
    if (u.pathname.endsWith('/sinif-skorlar')) {
      const rid = Number(u.searchParams.get('round'));
      const rows = scores.filter(x => x.round_id === rid).sort((a, b) => (b.won - a.won) || (a.clicks - b.clicks));
      return route.fulfill({ headers: cors, json: rows });
    }
    if (u.pathname.endsWith('/sinif-skor')) {
      const b = JSON.parse(req.postData());
      const c = classes.find(x => x.code === b.code);
      const r = c && latestRound(c.id);
      if (!r || r.id !== b.round_id) return route.fulfill({ status: 409, headers: cors, json: { ok: false, error: 'round_closed' } });
      if (scores.some(x => x.round_id === r.id && x.nickname === b.nickname)) return route.fulfill({ status: 409, headers: cors, json: { ok: false, error: 'nickname_taken' } });
      const won = b.path[b.path.length - 1] === r.target_title;
      scores.push({ round_id: r.id, nickname: b.nickname, path: b.path, won, used_hint: b.used_hint, clicks: b.path.length - 1, created_at: new Date().toISOString() });
      const rank = won ? scores.filter(x => x.round_id === r.id && x.won && x.clicks <= b.path.length - 1).length : null;
      return route.fulfill({ headers: cors, json: { ok: true, won, clicks: b.path.length - 1, rank } });
    }
    if (u.pathname === '/rest/v1/kg_classes') {
      if (m === 'POST') {
        const b = JSON.parse(req.postData());
        const c = { id: 'c' + (classes.length + 1), code: ['K7M2QX', 'P3R8TZ'][classes.length] || 'H4N9WE', lang: b.branch === 'ingilizce' ? 'en' : 'tr', created_at: new Date().toISOString(), ...b };
        classes.unshift(c);
        return route.fulfill({ status: 201, headers: cors, json: [c] });
      }
      if (m === 'DELETE') {
        const cid = String(u.searchParams.get('id')).replace('eq.', '');
        classes.splice(classes.findIndex(c => c.id === cid), 1);
        return route.fulfill({ status: 204, headers: cors });
      }
      return route.fulfill({ headers: cors, json: classes });
    }
    if (u.pathname === '/rest/v1/kg_class_rounds') {
      if (m === 'POST') {
        const b = JSON.parse(req.postData());
        rounds.push({ id: roundSeq++, created_at: new Date().toISOString(), ...b });
        return route.fulfill({ status: 201, headers: cors, body: '' });
      }
      const cid = String(u.searchParams.get('class_id')).replace('eq.', '');
      const r = latestRound(cid);
      return route.fulfill({ headers: cors, json: r ? [r] : [] });
    }
    if (u.pathname === '/rest/v1/kg_class_scores') {
      const rid = Number(String(u.searchParams.get('round_id')).replace('eq.', ''));
      return route.fulfill({ headers: cors, json: scores.filter(x => x.round_id === rid) });
    }
    if (u.pathname === '/rest/v1/scores') return route.fulfill({ headers: cors, json: [{ nickname: 'Ayşe', clicks: 2, used_hint: false, path: ['Caz', 'Müzik', 'Tetris'] }] });
    if (u.pathname === '/auth/v1/token') {
      const b = JSON.parse(req.postData() || '{}');
      if (b.password === 'yanlis-sifre') return route.fulfill({ status: 400, headers: cors, json: { error_code: 'invalid_credentials', msg: 'Invalid login credentials' } });
      return route.fulfill({ headers: cors, json: { access_token: 'AT', refresh_token: 'RT', expires_in: 3600, user: { id: 'u1', email: 'deneme@ornek.com' } } });
    }
    if (u.pathname === '/auth/v1/user') return route.fulfill({ headers: cors, json: { id: 'u2', email: 'yeni@ornek.com' } });
    if (u.pathname === '/auth/v1/logout') return route.fulfill({ status: 204, headers: cors });
    if (u.pathname === '/rest/v1/saved_trails') {
      if (m === 'POST') {
        const b = JSON.parse(req.postData());
        saved.unshift({ id: id++, created_at: new Date().toISOString(), clicks: b.path.length - 1, ...b });
        return route.fulfill({ status: 201, headers: cors, body: '' });
      }
      if (m === 'DELETE') {
        const k = Number(String(u.searchParams.get('id')).replace('eq.', ''));
        saved.splice(saved.findIndex(r => r.id === k), 1);
        return route.fulfill({ status: 204, headers: cors });
      }
      return route.fulfill({ headers: cors, json: saved });
    }
    return route.fulfill({ status: 404, headers: cors, json: {} });
  };
}

async function launch() {
  // Yerelde kurulu bir Chrome kullanmak için: CHROME_PATH=/usr/bin/google-chrome npm test
  return chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
}

// Yeni bir sekme. seenHelp: "Nasıl oynanır?" pencereleri görülmüş sayılsın mı?
// supa: aynı sahte Supabase'i birden çok sekme paylaşsın diye (öğretmen + öğrenci)
async function openPage(browser, { width = 1280, height = 900, seenHelp = true, supa = supabaseMock(), session = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript(seen => {
    if (seen) for (const k of ['click', 'hunt', 'daily']) localStorage.setItem('kg_help_' + k, '1');
    // Panoya kopyalananı testten okuyabilmek için
    window.__copied = [];
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async s => { window.__copied.push(s); } }, configurable: true });
  }, seenHelp);
  if (session) await ctx.addInitScript(() => {
    localStorage.setItem('kg_session', JSON.stringify({ access_token: 'AT', refresh_token: 'RT', expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: 'u1', email: 'ogretmen@okul.k12.tr' } }));
  });
  await ctx.route('**/*', async route => {
    const u = new URL(route.request().url());
    if (u.hostname === 'kavram.test') {
      const file = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
      if (!file.startsWith(ROOT) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
      const type = file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : file.endsWith('.svg') ? 'image/svg+xml' : 'text/html';
      return route.fulfill({ body: fs.readFileSync(file), contentType: type });
    }
    if (u.hostname.endsWith('wikipedia.org')) {
      await new Promise(r => setTimeout(r, 40)); // yükleme durumunun görülebilmesi için kısa gecikme
      return route.fulfill({ json: wiki(u), headers: { 'access-control-allow-origin': '*' } });
    }
    if (u.hostname.endsWith('supabase.co')) return supa(route, u);
    return route.fulfill({ status: 204, body: '' }); // yazı tipleri vb.
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000); // takılan adım hemen görünsün
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  page.on('console', msg => {
    // Yanlış şifre testindeki 400 yanıtı beklenen bir hata
    if (msg.type() === 'error' && !/status of 400/.test(msg.text())) page.errors.push(msg.text());
  });
  return page;
}

const hash = page => decodeURIComponent(page.url().split('#')[1] || '');
async function shot(page, name) {
  fs.mkdirSync(ARTIFACTS, { recursive: true });
  await page.screenshot({ path: path.join(ARTIFACTS, name + '.png'), fullPage: true });
}
const noOverflow = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

module.exports = { BASE, launch, openPage, supabaseMock, hash, shot, noOverflow };
