// Keşif: #Kavram kısa bağlantısı, bağlantı zinciri (breadcrumb), geri dönüş, yükleme durumu
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { BASE, launch, openPage, hash, shot } = require('./helpers');

describe('Keşif', () => {
  let browser, page;
  before(async () => { browser = await launch(); page = await openPage(browser); });
  after(async () => { await browser.close(); assert.deepEqual(page.errors, []); });

  it('#Ramen doğrudan o kavrama açılır ve yüklenirken iskelet nabız atar', async () => {
    await page.goto(BASE + '#Ramen');
    await page.waitForTimeout(20);
    const loading = await page.evaluate(() => document.body.classList.contains('loading') && !!document.querySelector('.sk'));
    await page.waitForSelector('.concept h1');
    assert.equal(await page.textContent('.concept h1'), 'Ramen');
    assert.equal(hash(page), 'kesif/tr/Ramen');
    assert.ok(loading, 'fetch sürerken body.loading ve iskelet olmalı');
    assert.equal(await page.evaluate(() => document.body.classList.contains('loading')), false);
  });

  it('tıklanan her kavram zincire eklenir; adres zinciri taşır', async () => {
    await page.click('.card >> text=Japonya'); await page.waitForSelector('.concept h1:has-text("Japonya")');
    await page.click('.card >> text=Tokyo'); await page.waitForSelector('.concept h1:has-text("Tokyo")');
    assert.deepEqual(await page.$$eval('.crumbs li', l => l.map(x => x.textContent)), ['Ramen', 'Japonya', 'Tokyo']);
    assert.equal(await page.getAttribute('.crumbs [aria-current]', 'aria-current'), 'page');
    assert.equal(hash(page), 'kesif/tr/Ramen|Japonya|Tokyo');
    await shot(page, 'kesif');
  });

  it('zincirde geri tıklanınca o kavrama dönülür, tarayıcının geri tuşu da çalışır', async () => {
    await page.click('.crumbs a >> text=Ramen'); await page.waitForSelector('.concept h1:has-text("Ramen")');
    assert.deepEqual(await page.$$eval('.crumbs li', l => l.map(x => x.textContent)), ['Ramen']);
    await page.goBack(); await page.waitForSelector('.concept h1:has-text("Tokyo")');
    assert.deepEqual(await page.$$eval('.crumbs li', l => l.map(x => x.textContent)), ['Ramen', 'Japonya', 'Tokyo']);
  });

  it('"Bu sayfadaki tüm bağlantılar" açılınca yüklenir', async () => {
    await page.click('.alllinks summary'); await page.waitForSelector('.alllinks a.lk');
    assert.ok(await page.$$eval('.alllinks a.lk', l => l.length) >= 3);
  });
});
