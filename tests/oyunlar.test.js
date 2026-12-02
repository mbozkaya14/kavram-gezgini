// Oyunlar ekranı ve 4 Tık: yardım penceresi, zorluklar, geri alma, açıklamalar, önizleme, ipuçları, en kısa yol, paylaşım
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { BASE, launch, openPage, hash, shot } = require('./helpers');

describe('Oyunlar ve 4 Tık', () => {
  let browser, page;
  before(async () => { browser = await launch(); page = await openPage(browser, { seenHelp: false }); });
  after(async () => { await browser.close(); assert.deepEqual(page.errors, []); });

  it('üst sekme Oyunlar ekranına gider; dört kart var (üç oyun ve sınıf modu)', async () => {
    await page.goto(BASE); await page.waitForSelector('.home');
    assert.equal(await page.textContent('#tabGame'), 'Oyunlar');
    await page.click('#tabGame'); await page.waitForSelector('.games');
    assert.deepEqual(await page.$$eval('.gcard h2', l => l.map(x => x.textContent)), ['Rota Avı', 'Günün meydan okuması', '4 Tık Meydan Okuması', 'Sınıf modu']);
  });

  it('zorluk seçimi oyna bağlantısını değiştirir ve hatırlanır', async () => {
    await page.check('#diff-kolay');
    assert.equal(await page.getAttribute('.gcard.click a.btn', 'href'), '#oyun/tr/kolay');
    assert.equal(await page.evaluate(() => localStorage.kg_diff), 'kolay');
    await shot(page, 'oyunlar');
  });

  it('ilk oyunda "Nasıl oynanır?" açılır, ? düğmesiyle yeniden açılır', async () => {
    await page.click('.gcard.click a.btn');
    await page.waitForSelector('dialog.helpdlg[open]');
    assert.match(await page.textContent('#helpTitle'), /4 Tık/);
    await page.click('dialog.helpdlg button');
    await page.waitForSelector('.here h2');
    assert.match(hash(page), /^oyun\/tr\/kolay\/.+\|.+$/);
    assert.equal(await page.textContent('.left-n'), '6');
    await page.click('.btn.help');
    assert.ok(await page.isVisible('dialog.helpdlg[open]'));
    await page.keyboard.press('Escape');
  });

  it('Kolay: girişteki bağlantılar açıklamalı; yanlış tık geri alınır', async () => {
    await page.goto(BASE + '#oyun/tr/kolay/Caz|Tetris'); await page.waitForSelector('.here h2:has-text("Caz")');
    await page.waitForSelector('.lk.lead .ds');
    assert.equal(await page.textContent('.lk.lead[data-t="Müzik"] .ds'), 'Müzik açıklaması');
    await page.click('.lk.lead[data-t="Amerika Birleşik Devletleri"]'); await page.waitForSelector('.here h2:has-text("Amerika")');
    assert.equal(await page.textContent('.left-n'), '5');
    await page.click('.undobox button'); await page.waitForSelector('.here h2:has-text("Caz")');
    assert.equal(await page.textContent('.left-n'), '6');
    assert.match(await page.textContent('.undobox button'), /2 hak/);
  });

  it('tüm bağlantılarda üzerine gelince önizleme çıkar', async () => {
    await page.hover('.chips .lk[data-t="Zebra"]');
    await page.waitForFunction(() => document.querySelector('.preview').textContent.includes('Zebra'));
    assert.equal(await page.textContent('.preview'), 'Zebra — Zebra açıklaması');
  });

  it('üç ipucu sırayla açılır; üçüncüsü hedefe giden bağlantıyı gösterir', async () => {
    await page.click('.lk.lead[data-t="Müzik"]'); await page.waitForSelector('.here h2:has-text("Müzik")');
    for (let i = 1; i <= 3; i++) {
      await page.click(`.hintbox button:has-text("İpucu ${i}")`);
      await page.waitForFunction(n => document.querySelectorAll('.hintbox .tier').length === n, i);
    }
    const tiers = await page.$$eval('.hintbox .tier', l => l.map(x => x.textContent));
    assert.match(tiers[0], /Video oyunları/);
    assert.match(tiers[1], /Alexey Pajitnov/);
    assert.match(tiers[2], /Hedef bu sayfada/);
    await shot(page, 'ipuclari');
  });

  it('kazanınca en kısa yol ve Kolay istatistikleri; paylaşım kareleri doğru', async () => {
    await page.click('.hintbox .tier .lk.hot'); await page.waitForSelector('.result');
    assert.equal(await page.textContent('.result h2'), 'Başardın! 2 tıkta hedefe ulaştın.');
    await page.waitForFunction(() => !document.querySelector('.shortest p').textContent.includes('bakılıyor'));
    assert.match(await page.textContent('.shortest p'), /en kısa yollardan birini buldun/i);
    assert.deepEqual(await page.evaluate(() => [localStorage.kg_played_kolay, localStorage.kg_won_kolay, localStorage.kg_best_kolay, localStorage.kg_played ?? null]), ['1', '1', '2', null]);
    await page.click('.result .btn.share');
    const text = await page.evaluate(() => window.__copied.at(-1));
    assert.equal(text.split('\n')[0], 'Kavram Gezgini · 4 Tık (Kolay)');
    assert.equal(text.split('\n')[1], '🟦🟩⬜⬜⬜⬜ 2/6 💡');
    assert.ok(!text.includes('Müzik'));
  });

  it('Normal ve Zor kendi çiftini seçer; Normal\'de geri alma yok', async () => {
    await page.goto(BASE + '#oyun/tr/normal'); await page.waitForSelector('.here h2');
    assert.match(hash(page), /^oyun\/tr\/normal\/.+\|.+$/);
    assert.equal(await page.textContent('.left-n'), '4');
    assert.equal(await page.$('.undobox'), null);
    await page.goto(BASE + '#oyun/tr/zor'); await page.waitForSelector('.here h2');
    assert.match(hash(page), /^oyun\/tr\/zor\/(Köy A|Futbolcu B|Nehir C|Dağ D)\|/);
  });

  it('kaybedince daha kısa yol gösterilir ve kare dizisi 🟥 ile biter', async () => {
    await page.goto(BASE + '#oyun/tr/normal/Caz|Tetris'); await page.waitForSelector('.here h2:has-text("Caz")');
    for (const n of ['Amerika Birleşik Devletleri', 'Ritim', 'Kahve', 'Satranç']) {
      await page.click(`.lk[data-t="${n}"] >> nth=0`);
      await page.waitForSelector(`.here h2:has-text("${n.split(' ')[0]}"), .result`);
    }
    await page.waitForSelector('.result.lost');
    await page.waitForFunction(() => !document.querySelector('.shortest p').textContent.includes('bakılıyor'));
    assert.equal(await page.textContent('.shortest p'), 'Bu çift 2 tıkta da çözülebiliyordu: Caz → Müzik → Tetris');
    await page.click('.result .btn.share');
    assert.equal((await page.evaluate(() => window.__copied.at(-1))).split('\n')[1], '🟦🟦🟦🟥 X/4');
  });

  it('eski #oyun/tr/A|B bağlantıları Normal olarak açılır', async () => {
    await page.goto(BASE + '#oyun/tr/Caz|Tetris'); await page.waitForSelector('.here h2:has-text("Caz")');
    assert.equal(hash(page), 'oyun/tr/normal/Caz|Tetris');
  });
});
