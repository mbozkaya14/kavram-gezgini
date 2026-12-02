// Telefon genişliği (375 px) ve İngilizce: yatay kaydırma olmamalı
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { BASE, launch, openPage, shot, noOverflow } = require('./helpers');

describe('Telefon ve İngilizce', () => {
  let browser, page;
  before(async () => { browser = await launch(); page = await openPage(browser, { width: 375, height: 800 }); });
  after(async () => { await browser.close(); assert.deepEqual(page.errors, []); });

  const screens = [
    ['ana sayfa', '', '.home'],
    ['oyunlar', '#oyunlar/en', '.games'],
    ['4 tık', '#oyun/en/kolay/Caz|Tetris', '.lk.lead .ds'],
    ['rota avı', '#av/en/Caz|Tetris/Caz', '.concept h1'],
    ['hesap', '#hesap', '.authcard']
  ];
  for (const [name, h, sel] of screens) {
    it(`${name}: yatay kaydırma yok`, async () => {
      await page.goto(BASE + h); await page.waitForSelector(sel);
      assert.ok(await noOverflow(page), `${name} ekranı 375 px'e sığmalı`);
      await shot(page, 'telefon-' + name.replace(/\s/g, '-'));
    });
  }

  it('İngilizce metinler kullanılır', async () => {
    await page.goto(BASE + '#oyunlar/en'); await page.waitForSelector('.games');
    assert.deepEqual(await page.$$eval('.gcard h2', l => l.map(x => x.textContent)), ['Path Hunt', 'Today’s challenge', '4-Click Challenge', 'Class mode']);
  });
});
