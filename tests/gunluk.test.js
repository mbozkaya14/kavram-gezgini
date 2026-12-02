// Günün meydan okuması: kazanma, skor tablosundaki en kısa rota, Wordle tarzı paylaşım
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { BASE, launch, openPage, shot } = require('./helpers');

describe('Günün meydan okuması', () => {
  let browser, page;
  before(async () => { browser = await launch(); page = await openPage(browser); });
  after(async () => { await browser.close(); assert.deepEqual(page.errors, []); });

  it('günün çiftiyle açılır, 4 tık hakkı vardır, zorluk etiketi yoktur', async () => {
    await page.goto(BASE + '#gunluk/tr'); await page.waitForSelector('.here h2:has-text("Caz")');
    assert.equal(await page.textContent('.ghead h1'), 'Günün meydan okuması');
    assert.equal(await page.textContent('.left-n'), '4');
    assert.equal(await page.$('.badge.diff'), null);
  });

  it('kazanınca skor tablosunun en kısa rotası gösterilir', async () => {
    await page.click('.lk.lead[data-t="Müzik"]'); await page.waitForSelector('.here h2:has-text("Müzik")');
    await page.click('.chips .lk[data-t="Tetris"]'); await page.waitForSelector('.result');
    await page.waitForFunction(() => document.querySelectorAll('.shortest p').length === 2);
    const lines = await page.$$eval('.shortest p', l => l.map(x => x.textContent));
    assert.match(lines[1], /^Bugünün en kısa rotası \(Ayşe, 2 tık\): Caz → Müzik → Tetris$/);
    await shot(page, 'gunluk-sonuc');
  });

  it('paylaşım metni gün numarası ve karelerle, rotasız', async () => {
    await page.click('.result .btn.share');
    const text = await page.evaluate(() => window.__copied.at(-1));
    assert.equal(text, 'Kavram Gezgini · Günün meydan okuması #2 (2 Aralık)\n🟦🟩⬜⬜ 2/4\nhttps://mbozkaya14.github.io/kavram-gezgini/#gunluk/tr');
  });

  it('sayfa yenilenince bugünkü sonuç hatırlanır', async () => {
    await page.reload(); await page.waitForSelector('.result');
    assert.equal(await page.textContent('.result h2'), 'Başardın! 2 tıkta hedefe ulaştın.');
  });
});
