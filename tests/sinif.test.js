// Sınıf modu: öğretmen sınıf açar ve tur başlatır; öğrenci kodla katılır, oynar, sonucu öğretmenin paneline düşer
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { BASE, launch, openPage, supabaseMock, hash, shot, noOverflow } = require('./helpers');

describe('Sınıf modu', () => {
  let browser, teacher, student, supa;
  before(async () => {
    browser = await launch();
    supa = supabaseMock(); // iki sekme aynı sahte veritabanını görür
    teacher = await openPage(browser, { supa, session: true });
    student = await openPage(browser, { supa });
  });
  after(async () => {
    await browser.close();
    // Yanlış kod testindeki 404 beklenen bir yanıt
    const unexpected = e => !/status of 404/.test(e);
    assert.deepEqual(teacher.errors.filter(unexpected), []);
    assert.deepEqual(student.errors.filter(unexpected), []);
  });

  it('Oyunlar ekranında sınıf kartı var; giriş yapmamış öğretmen girişe yönlendirilir', async () => {
    await student.goto(BASE + '#oyunlar/tr'); await student.waitForSelector('.gcard.cls');
    assert.equal(await student.textContent('.gcard.cls h2'), 'Sınıf modu');
    await student.click('.gcard.cls a:has-text("Öğretmen paneli")'); await student.waitForSelector('.msg');
    assert.match(await student.textContent('.msg'), /Sınıf açmak için giriş yapın/);
  });

  it('öğretmen sınıf açar; kod ve bağlantı görünür', async () => {
    await teacher.goto(BASE + '#sinif'); await teacher.waitForSelector('.newclass');
    assert.match(await teacher.textContent('.classes'), /Henüz sınıfınız yok/);
    await teacher.fill('#tpName', 'x'); await teacher.click('.newclass button[type=submit]');
    assert.match(await teacher.textContent('.newclass .subnote'), /2–60/);
    await teacher.fill('#tpName', '9-A İngilizce'); await teacher.check('#br-ingilizce'); await teacher.selectOption('#tpLimit', '4');
    await teacher.click('.newclass button[type=submit]');
    await teacher.waitForSelector('.clscard');
    assert.equal(await teacher.textContent('.clscard .code'), 'K7M2QX');
    assert.equal(await teacher.textContent('.clscard .linktext'), 'https://mbozkaya14.github.io/kavram-gezgini/#sinif/K7M2QX');
    assert.match(await teacher.textContent('.clscard .roundbox'), /Henüz tur yok/);
  });

  it('tur yokken öğrenci beklemesi gerektiğini görür', async () => {
    await student.goto(BASE + '#oyunlar/tr'); await student.waitForSelector('.joinform');
    await student.fill('#clsCode', 'k7m 2qx'); await student.click('.joinform button');
    await student.waitForSelector('.msg');
    assert.equal(hash(student), 'sinif/K7M2QX');
    assert.match(await student.textContent('.msg'), /henüz bir tur başlatmadı/);
  });

  it('öğretmen çifti kendisi seçerek tur başlatır (aynı kavram reddedilir)', async () => {
    await teacher.click('.newround summary');
    await teacher.check('.newround input[value=manual]');
    await teacher.selectOption('.manualrow select >> nth=0', 'Breakfast');
    await teacher.selectOption('.manualrow select >> nth=1', 'Breakfast');
    await teacher.click('.newround button:has-text("Turu başlat")');
    await teacher.waitForFunction(() => document.querySelector('.newround .subnote').textContent.includes('farklı olmalı'));
    await teacher.selectOption('.manualrow select >> nth=1', 'Music');
    await teacher.click('.newround button:has-text("Turu başlat")');
    await teacher.waitForFunction(() => document.querySelector('.roundbox').textContent.includes('Music'));
    assert.match(await teacher.textContent('.roundbox .pairline'), /Breakfast\s*→\s*Music/);
    await shot(teacher, 'sinif-ogretmen');
  });

  it('öğrenci kodla katılır, takma ad girer; İngilizce Wikipedia, Türkçe arayüz', async () => {
    const wikiHosts = new Set();
    student.on('request', r => { const h = new URL(r.url()).hostname; if (h.endsWith('wikipedia.org')) wikiHosts.add(h); });
    await student.click('.msg button:has-text("Yenile")'); await student.waitForSelector('.nickcard');
    assert.match(await student.textContent('.nickcard .pairline'), /Breakfast.*Music/);
    await student.fill('#clsNick', 'Ayşe'); await student.click('.nickcard button[type=submit]');
    await student.waitForSelector('.here h2:has-text("Breakfast")');
    assert.equal(await student.textContent('.ghead h1'), '9-A İngilizce');
    assert.equal(await student.textContent('.left-n'), '4');
    assert.equal(await student.$('.undobox'), null);
    assert.deepEqual([...wikiHosts], ['en.wikipedia.org']);
    assert.equal(await student.textContent('#tabGame'), 'Oyunlar');
    assert.equal(hash(student), 'sinif/K7M2QX');
  });

  it('öğrenci bitirince sonuç otomatik gönderilir ve sınıf sıralaması görünür', async () => {
    // sahte grafikte Breakfast -> Ritim, Japonya, Kahve, Satranç, Ay ; hepsi aynı listeye gider; Music yok -> 4 tıkta kaybeder
    for (const n of ['Ritim', 'Kahve', 'Satranç', 'Ay']) {
      await student.click(`.lk[data-t="${n}"] >> nth=0`);
      await student.waitForSelector(`.here h2:has-text("${n}"), .result`);
    }
    await student.waitForSelector('.result.lost');
    await student.waitForFunction(() => /gönderildi/.test(document.querySelector('.result .subform').textContent));
    await student.waitForSelector('.board .boardlist li');
    assert.match(await student.textContent('.board'), /Ayşe/);
    assert.equal(await student.$('.result .btn.share'), null, 'sınıf turunda paylaşım düğmesi yok');
    await shot(student, 'sinif-ogrenci');
  });

  it('aynı turu ikinci kez oynayamaz; sayfa yenilenince sonucu görür', async () => {
    await student.reload(); await student.waitForSelector('.result');
    assert.match(await student.textContent('p.badge'), /zaten oynadın/);
    assert.match(await student.textContent('.result .subform'), /gönderildi/);
  });

  it('başka bir öğrenci aynı takma adı kullanırsa yeni ad sorulur', async () => {
    const other = await openPage(browser, { supa });
    await other.goto(BASE + '#sinif/K7M2QX'); await other.waitForSelector('.nickcard');
    await other.fill('#clsNick', 'Ayşe'); await other.click('.nickcard button[type=submit]');
    await other.waitForSelector('.here h2:has-text("Breakfast")');
    for (const n of ['Ritim', 'Kahve', 'Satranç', 'Ay']) {
      await other.click(`.lk[data-t="${n}"] >> nth=0`);
      await other.waitForSelector(`.here h2:has-text("${n}"), .result`);
    }
    await other.waitForSelector('#clsNick2');
    assert.match(await other.textContent('.result .subform'), /alınmış|kullanılıyor|başka/i);
    await other.fill('#clsNick2', 'Mehmet'); await other.click('.result .subform button');
    await other.waitForFunction(() => /gönderildi/.test(document.querySelector('.result .subform').textContent));
    assert.deepEqual(other.errors.filter(e => !/409/.test(e)), []);
  });

  it('öğretmen sonuçları panelde görür', async () => {
    await teacher.click('.results button:has-text("Yenile")');
    await teacher.waitForFunction(() => document.querySelectorAll('.restable tbody tr').length === 2);
    const rows = await teacher.$$eval('.restable tbody tr', l => l.map(r => [...r.cells].map(c => c.textContent)));
    assert.deepEqual(rows.map(r => r[1]).sort(), ['Ayşe', 'Mehmet']);
    assert.equal(rows[0][2], 'Ulaşamadı');
    assert.match(rows[0][3], /^Breakfast → Ritim → Kahve → Satranç → Ay$/);
  });

  it('yeni tur başlayınca öğrenci yeniden oynayabilir', async () => {
    await teacher.click('.newround input[value=auto]');
    await teacher.click('.newround button:has-text("Turu başlat")');
    await teacher.waitForFunction(() => document.querySelector('.newround .subnote').textContent.includes('Yeni tur başladı'));
    await student.reload(); await student.waitForSelector('.nickcard');
    assert.equal(await student.inputValue('#clsNick'), 'Ayşe', 'takma ad hatırlanır');
  });

  it('yanlış kod anlaşılır bir hata verir', async () => {
    await student.goto(BASE + '#sinif/ZZZZZZ'); await student.waitForSelector('.msg');
    assert.match(await student.textContent('.msg'), /Bu kodla bir sınıf bulunamadı/);
    assert.ok(await student.$('.msg .joinform'), 'kodu yeniden yazmak için form');
  });

  it('öğretmen sınıfı iki adımda siler', async () => {
    await teacher.click('.delbox button:has-text("Sınıfı sil")');
    await teacher.click('.delbox button:has-text("Evet")');
    await teacher.waitForFunction(() => /Henüz sınıfınız yok/.test(document.querySelector('.classes').textContent));
  });

  it('telefonda yatay kaydırma yok', async () => {
    const m = await openPage(browser, { supa, session: true, width: 375, height: 800 });
    await m.goto(BASE + '#sinif'); await m.waitForSelector('.newclass');
    assert.ok(await noOverflow(m));
    await m.goto(BASE + '#oyunlar/tr'); await m.waitForSelector('.gcard.cls');
    assert.ok(await noOverflow(m));
    await shot(m, 'telefon-oyunlar-sinif');
  });
});
