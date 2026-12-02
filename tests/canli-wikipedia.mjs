// Canlı kontrol: Rota Avı / Kolay / günlük çiftte kullanılan 30 kavram ve sınıf modu branş listeleri gerçek Wikipedia'da var mı?
// app.js ve sunucu fonksiyonundaki CURATED listelerini okur; her başlığın makale olduğunu
// (var olan, anlam ayrımı olmayan sayfa) ve iki listenin aynı olduğunu kontrol eder.
// Çalıştırma: cd tests && npm run live      (ağ bağlantısı gerekir)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UA = 'KavramGezgini-tests/1.0 (https://mbozkaya14.github.io/kavram-gezgini/)';

export function readCurated() {
  const app = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const block = app.slice(app.indexOf('const CURATED = ['), app.indexOf('].map(([tr, en])'));
  const pairs = [...block.matchAll(/\['([^']+)', '([^']+)'\]/g)].map(m => ({ tr: m[1], en: m[2] }));
  const fn = fs.readFileSync(path.join(ROOT, 'supabase/functions/kavram-gezgini/index.ts'), 'utf8');
  const server = {};
  for (const L of ['tr', 'en']) {
    const m = fn.match(new RegExp(`\\b${L}: \\[([\\s\\S]*?)\\]`));
    server[L] = m ? [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]) : [];
  }
  // Sınıf modu branşları: her biri kendi Wikipedia dilinde
  const branches = {};
  const bblock = app.slice(app.indexOf('const BRANCHES = {'), app.indexOf('const NS = new Set('));
  for (const m of bblock.matchAll(/(\w+): \{ lang: '(\w+)', list: \[([\s\S]*?)\] \}/g)) {
    branches[m[1]] = { lang: m[2], list: [...m[3].matchAll(/'([^']+)'/g)].map(x => x[1]) };
  }
  return { pairs, server, branches };
}

export async function checkLang(L, titles, fetchImpl = fetch) {
  const problems = [];
  for (let i = 0; i < titles.length; i += 15) {
    const batch = titles.slice(i, i + 15);
    const url = new URL(`https://${L}.wikipedia.org/w/api.php`);
    for (const [k, v] of Object.entries({ action: 'query', format: 'json', formatversion: '2', redirects: '1', prop: 'pageprops', ppprop: 'disambiguation', titles: batch.join('|') })) url.searchParams.set(k, v);
    const res = await fetchImpl(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA } });
    if (!res.ok) throw new Error(`${L}.wikipedia.org HTTP ${res.status}`);
    const q = (await res.json()).query || {};
    const norm = new Map((q.normalized || []).map(x => [x.from, x.to]));
    const redir = new Map((q.redirects || []).map(x => [x.from, x.to]));
    const pages = new Map((q.pages || []).map(p => [p.title, p]));
    for (const t of batch) {
      let n = norm.get(t) || t; n = redir.get(n) || n;
      const p = pages.get(n);
      if (!p || p.missing || p.invalid) problems.push(`${L}: "${t}" bulunamadı`);
      else if (p.pageprops && 'disambiguation' in p.pageprops) problems.push(`${L}: "${t}" bir anlam ayrımı sayfası`);
      else if (n !== t) console.log(`  ${L}: "${t}" → "${n}" (yönlendirme, sorun değil)`);
    }
  }
  return problems;
}

async function main() {
  const { pairs, server, branches } = readCurated();
  const problems = [];
  if (pairs.length !== 30) problems.push(`app.js içinde 30 yerine ${pairs.length} kavram var`);
  for (const L of ['tr', 'en']) {
    const site = pairs.map(p => p[L]);
    if (JSON.stringify(site) !== JSON.stringify(server[L])) problems.push(`${L}: app.js ile sunucu fonksiyonundaki CURATED listeleri farklı`);
    problems.push(...await checkLang(L, site));
  }
  for (const [name, b] of Object.entries(branches)) {
    if (b.list.length < 10) problems.push(`${name} branşında yalnızca ${b.list.length} kavram var`);
    problems.push(...(await checkLang(b.lang, b.list)).map(x => `${name} branşı · ${x}`));
  }
  if (!Object.keys(branches).length) problems.push('app.js içinde BRANCHES okunamadı');
  if (problems.length) { console.error('Sorunlar:\n- ' + problems.join('\n- ')); process.exit(1); }
  console.log(`Tamam: ${pairs.length} genel kavram ve ${Object.values(branches).reduce((n, b) => n + b.list.length, 0)} branş kavramının hepsi Wikipedia'da makale olarak var.`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(e => { console.error(e.message); process.exit(1); });
