// İsteğe bağlı hesap: giriş hataları, giriş, rota kaydetme, listeleme, silme, e-posta doğrulama dönüşü
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { BASE, launch, openPage, hash, shot } = require('./helpers');

describe('Hesap', () => {
  let browser, page;
  before(async () => { browser = await launch(); page = await openPage(browser); });
  after(async () => { await browser.close(); assert.deepEqual(page.errors, []); });

  it('giriş yapılmamışken avantajlar ve form görünür', async () => {
    await page.goto(BASE + '#hesap'); await page.waitForSelector('.authcard');
    assert.equal(await page.$$eval('.perks li', l => l.length), 3);
    assert.equal(await page.textContent('#acct'), 'Giriş yap');
  });

  it('yanlış şifrede anlaşılır hata, doğru şifrede giriş', async () => {
    await page.fill('#authEmail', 'deneme@ornek.com'); await page.fill('#authPw', 'yanlis-sifre');
    await page.click('.authform button[type=submit]');
    await page.waitForFunction(() => document.querySelector('.authform .subnote').textContent.includes('hatalı'));
    await page.fill('#authPw', 'dogru-sifre-1'); await page.click('.authform button[type=submit]');
    await page.waitForSelector('.saved h2');
    assert.equal(await page.textContent('#acct'), 'deneme');
    assert.match(await page.textContent('.saved .small'), /Henüz kayıtlı rotan yok/);
  });

  it('Rota Avı yolu ve keşif rotası kaydedilir, listelenir, silinir', async () => {
    await page.goto(BASE + '#av/tr/Caz|Tetris/Caz|Müzik|Tetris'); await page.waitForSelector('.result.found');
    await page.click('.result.found button:has-text("Yolu kaydet")'); await page.waitForSelector('.result.found button:has-text("Kaydedildi")');
    await page.goto(BASE + '#kesif/tr/Ramen|Japonya'); await page.waitForSelector('.concept h1:has-text("Japonya")');
    await page.click('.trail button:has-text("Rotayı kaydet")'); await page.waitForSelector('.trail button:has-text("Kaydedildi")');
    await page.click('#acct'); await page.waitForSelector('.savedlist li');
    assert.deepEqual(await page.$$eval('.savedlist .chaintext', l => l.map(x => x.textContent)), ['Ramen → Japonya', 'Caz → Müzik → Tetris']);
    await shot(page, 'hesap');
    await page.click('.savedlist li:last-child button:has-text("Sil")');
    await page.waitForFunction(() => document.querySelectorAll('.savedlist li').length === 1);
  });

  it('e-posta doğrulama bağlantısından dönen kullanıcı giriş yapmış olur', async () => {
    const p2 = await openPage(browser);
    await p2.goto(BASE + '#access_token=X&refresh_token=Y&expires_in=3600&type=signup');
    await p2.waitForSelector('.saved h2');
    assert.equal(hash(p2), 'hesap');
    assert.match(await p2.textContent('.badge'), /Hoş geldin/);
    assert.equal(await p2.textContent('#acct'), 'yeni');
    assert.deepEqual(p2.errors, []);
  });
});
