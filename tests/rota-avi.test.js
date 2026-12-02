// Rota Avı: hash'ten başlama, hedef vurgusu, "Yol bulundu!", en kısa yol, spoilersız paylaşım, avı bitirme
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { BASE, launch, openPage, hash, shot } = require('./helpers');

describe('Rota Avı', () => {
  let browser, page;
  before(async () => { browser = await launch(); page = await openPage(browser, { seenHelp: false }); });
  after(async () => { await browser.close(); assert.deepEqual(page.errors, []); });

  it('ilk avda "Nasıl oynanır?" penceresi açılır', async () => {
    await page.goto(BASE + '#av/tr/Caz|Tetris/Caz');
    await page.waitForSelector('dialog.helpdlg[open]');
    assert.match(await page.textContent('#helpTitle'), /Rota Avı/);
    await page.click('dialog.helpdlg button');
    await page.waitForSelector('.concept h1:has-text("Caz")');
    assert.equal(await page.getAttribute('#tabGame', 'aria-current'), 'page');
    assert.equal(await page.$('.topbar form'), null, 'av sırasında arama kutusu gizli');
  });

  it('hedef, bağlantılı kartlar arasında çıkınca işaretlenir', async () => {
    await page.click('.card >> text=Müzik'); await page.waitForSelector('.concept h1:has-text("Müzik")');
    assert.deepEqual(await page.$$eval('.card.target h3', l => l.map(x => x.textContent)), ['Tetris']);
    assert.equal(hash(page), 'av/tr/Caz|Tetris/Caz|Müzik');
  });

  it('hedefe varınca "Yol bulundu!" zinciri ve en kısa yolu gösterir', async () => {
    await page.click('.card >> text=Tetris'); await page.waitForSelector('.result.found');
    assert.equal(await page.textContent('.result.found h2'), 'Yol bulundu!');
    assert.deepEqual(await page.$$eval('.result.found .chain li', l => l.map(x => x.textContent)), ['Caz', 'Müzik', 'Tetris']);
    await page.waitForFunction(() => !document.querySelector('.shortest p').textContent.includes('bakılıyor'));
    assert.match(await page.textContent('.shortest p'), /en kısa yollardan birini buldun/i);
    await shot(page, 'rota-avi-bulundu');
  });

  it('sonuç paylaşımı rotayı açık etmez', async () => {
    await page.click('.result.found .btn.share');
    const text = await page.evaluate(() => window.__copied.at(-1));
    assert.match(text, /^Kavram Gezgini · Rota Avı\n🧭 Caz → Tetris: 2 tık\nhttps:\/\/mbozkaya14\.github\.io\/kavram-gezgini\/#av\/tr\/Caz\|Tetris\/Caz$/);
    assert.ok(!text.includes('Müzik'), 'ara adımlar paylaşılmamalı');
  });

  it('avı bitirince keşif adresine dönülür', async () => {
    await page.click('.trail button[aria-pressed=true]'); await page.waitForSelector('.concept h1:has-text("Tetris")');
    assert.equal(hash(page), 'kesif/tr/Caz|Müzik|Tetris');
    assert.equal(await page.$('.hunt'), null);
  });
});
