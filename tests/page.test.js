// Opens loi-dong-am/index.html straight from disk in Chromium and uses it like a person would.
// Run: node --test tests/page.test.js   (needs Playwright and its Chromium)
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const PAGE = pathToFileURL(path.join(__dirname, '..', 'loi-dong-am', 'index.html')).href;

test('the page works from disk', async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    // Web fonts are optional: the page falls back to system fonts offline.
    if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)\.com/.test(m.text())) errors.push(m.text());
  });
  await page.goto(PAGE);

  await t.test('opens with the sample song already rewritten', async () => {
    await page.waitForSelector('#out .w.changed');
    assert.match(await page.textContent('#meter'), /Đã đổi \d+\/50 từ/);
    assert.equal(await page.isHidden('#pop'), true);
  });

  await t.test('a word can be put back and changed again', async () => {
    const word = page.locator('#out .w.changed').first();
    const index = await word.getAttribute('data-i');
    await word.click();
    await page.waitForSelector('#pop:not([hidden])');
    await page.locator('#popOpts .pick', { hasText: 'giữ từ gốc' }).click();
    const back = page.locator(`#out .w[data-i="${index}"]`);
    assert.equal(await back.getAttribute('class'), 'w');
    await back.click();
    await page.fill('#popInput', 'Grayss');
    await page.press('#popInput', 'Enter');
    assert.match(await page.locator(`#out .w[data-i="${index}"]`).getAttribute('class'), /changed/);
    assert.equal(await page.isHidden('#pop'), true);
  });

  await t.test('pasted lyrics are rewritten and shown as text only', async () => {
    await page.fill('#src', '[Chorus]\nSilent night, holy night <img src=x onerror="window.hacked=1">');
    await page.waitForFunction(() => document.querySelector('#out').textContent.includes('Chorus'));
    await page.click('#lv-strong + label');
    assert.equal(await page.locator('#out img').count(), 0);
    assert.equal(await page.evaluate(() => window.hacked), undefined);
    const text = await page.textContent('#out');
    assert.match(text, /\[Chorus\]/);
    assert.doesNotMatch(text, /Silent night, holy night/);
  });

  await t.test('copy puts the rewritten lyrics on the clipboard', async () => {
    await page.click('#copy');
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Đã chép');
    // Windows keeps line breaks on the clipboard as \r\n.
    const copied = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n');
    assert.match(copied, /^\[Chorus\]\n/);
    assert.doesNotMatch(copied, /Silent night/);
  });

  await t.test('"remember" adds the word to the personal list and keeps it after a reload', async () => {
    await page.fill('#src', 'Silent night');
    await page.waitForFunction(() => document.querySelectorAll('#out .w').length === 2);
    await page.locator('#out .w').nth(1).click();
    await page.check('#popRemember');
    await page.fill('#popInput', 'nyght');
    await page.press('#popInput', 'Enter');
    assert.equal(await page.inputValue('#custom'), 'night = nyght');
    await page.reload();
    await page.waitForSelector('#out .w');
    assert.equal(await page.inputValue('#src'), 'Silent night');
    assert.equal(await page.locator('#out .w').nth(1).locator('ruby').evaluate(r => r.firstChild.textContent), 'nyght');
  });

  await t.test('"Thêm khoảng trống" splits syllables with spaces', async () => {
    await page.selectOption('#sample', 'jingle');
    await page.click('#m-space + label');
    await page.click('#lv-strong + label');
    const text = await page.evaluate(() => [...document.querySelectorAll('#out .line')].map(l => {
      const c = l.cloneNode(true);
      c.querySelectorAll('rt').forEach(rt => rt.remove());
      return c.textContent;
    }).join('\n'));
    assert.match(text, /In a one horse o pen sleigh/);
    assert.match(text, /A sleigh ing song to night!/);
    assert.match(text, /Jin gle bells, jin gle bells/);
    assert.equal(await page.isDisabled('#homo'), true);
    await page.locator('#out .w.changed').first().click();
    assert.match(await page.textContent('#popOpts'), /tách âm tiết/);
    await page.keyboard.press('Escape');
    await page.reload();
    await page.waitForSelector('#out .w.changed');
    assert.equal(await page.isChecked('#m-space'), true);
  });

  await t.test('"Rất mạnh" changes the small words too', async () => {
    await page.click('#m-respell + label');
    await page.click('#lv-strong + label');
    const strong = Number((await page.textContent('#meter')).match(/Đã đổi (\d+)/)[1]);
    await page.click('#lv-max + label');
    const max = Number((await page.textContent('#meter')).match(/Đã đổi (\d+)/)[1]);
    assert.ok(max > strong, `${strong} -> ${max}`);
    assert.match(await page.textContent('#meter'), /Rất mạnh/);
  });

  await t.test('Vietnamese lyrics are found and the accent adds changes', async () => {
    assert.equal(await page.isHidden('#accentGroup'), true);
    await page.selectOption('#sample', 'cadao');
    await page.waitForSelector('#accentGroup:not([hidden])');
    assert.match(await page.textContent('#langNote'), /tiếng Việt/);
    const count = async () => Number((await page.textContent('#meter')).match(/Đã đổi (\d+)/)[1]);
    await page.click('#lv-strong + label');
    // the owner's Suno sings with the Northern accent: that is the default
    assert.equal(await page.inputValue('#accent'), 'bac');
    const north = await count();
    assert.match(await page.textContent('#out'), /Kông.*tra.*Xơn/);
    await page.selectOption('#accent', '');
    const plain = await count();
    assert.ok(plain > 0 && north > plain, `${plain} -> ${north}`);
    assert.match(await page.textContent('#meter'), /Suno hát giọng/);
    // "Rất mạnh" adds extra letters to every syllable it cannot otherwise change
    await page.selectOption('#accent', 'bac');
    await page.click('#lv-max + label');
    assert.match(await page.textContent('#meter'), /Đã đổi 57\/57 từ/);
    assert.match(await page.textContent('#out'), /trồngg/);
    await page.locator('#out .w', { hasText: 'trồngg' }).first().click();
    assert.match(await page.textContent('#popOpts'), /đổi chữ \+ chữ thừa/);
    await page.keyboard.press('Escape');
    await page.selectOption('#accent', 'nam');
    await page.reload();
    await page.waitForSelector('#out .w');
    assert.equal(await page.inputValue('#accent'), 'nam');
    await page.selectOption('#accent', 'bac');
    assert.equal(await page.isChecked('#lv-max'), true);
    await page.selectOption('#lang', 'en');
    assert.equal(await page.isHidden('#accentGroup'), true);
    await page.selectOption('#lang', 'auto');
  });

  // Found by the review of 2026-12-04.
  const shownText = () => page.evaluate(() => [...document.querySelectorAll('#out .line')].map(l => {
    const c = l.cloneNode(true);
    c.querySelectorAll('rt').forEach(rt => rt.remove());
    return c.textContent.trim() ? c.textContent : '';
  }).join('\n'));

  await t.test('a choice stays through another level, another try and a reload', async () => {
    await page.selectOption('#sample', 'amazing');
    await page.click('#lv-medium + label');
    const word = page.locator('#out .w.changed').first();
    const index = await word.getAttribute('data-i');
    const at = () => page.locator(`#out .w[data-i="${index}"]`);
    await word.click();
    await page.locator('#popOpts .pick', { hasText: 'giữ từ gốc' }).click();
    const plain = page.locator('#out .w:not(.changed)').nth(2);
    const other = await plain.getAttribute('data-i');
    await plain.click();
    await page.fill('#popInput', 'Zzz');
    await page.press('#popInput', 'Enter');
    const check = async () => {
      assert.equal(await at().getAttribute('class'), 'w');
      assert.equal(await page.locator(`#out .w[data-i="${other}"] ruby`).evaluate(r => r.firstChild.textContent), 'Zzz');
    };
    await page.click('#lv-strong + label');
    await check();
    await page.click('#reroll');
    await check();
    await page.reload();
    await page.waitForSelector('#out .w');
    await check();
    // typing the word itself keeps it
    const changed = page.locator('#out .w.changed').first();
    const id = await changed.getAttribute('data-i');
    const original = await changed.locator('rt').textContent();
    await changed.click();
    await page.fill('#popInput', original.toLowerCase());
    await page.press('#popInput', 'Enter');
    assert.equal(await page.locator(`#out .w[data-i="${id}"]`).getAttribute('class'), 'w');
  });

  await t.test('a click elsewhere keeps its focus', async () => {
    await page.locator('#out .w').first().click();
    await page.waitForSelector('#pop:not([hidden])');
    await page.click('#src');
    assert.equal(await page.isHidden('#pop'), true);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'src');
  });

  await t.test('without the clipboard, the copy is the new lyrics alone', async () => {
    await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('not allowed')); });
    await page.click('#copy');
    await page.waitForFunction(() => /Đã chép|Ctrl\+C/.test(document.querySelector('#status').textContent));
    const expected = await shownText();
    if ((await page.textContent('#status')) === 'Đã chép') {
      const copied = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n');
      assert.equal(copied, expected);
      assert.equal(await page.isHidden('#copyBox'), true);
    } else {
      assert.equal(await page.inputValue('#copyBox'), expected);
    }
    await page.reload();
    await page.waitForSelector('#out .w');
  });

  await t.test('a sample does not lose the lyrics it replaced', async () => {
    await page.fill('#src', 'These words are mine');
    await page.waitForFunction(() => document.querySelectorAll('#out .w').length === 4);
    assert.equal(await page.isHidden('#undoSample'), true);
    await page.selectOption('#sample', 'silent');
    await page.click('#undoSample');
    assert.equal(await page.inputValue('#src'), 'These words are mine');
    assert.equal(await page.isHidden('#undoSample'), true);
  });

  await t.test('the word picker stays on screen', async () => {
    await page.selectOption('#sample', 'susanna');
    await page.setViewportSize({ width: 1280, height: 560 });
    const last = page.locator('#out .w').last();
    await last.scrollIntoViewIfNeeded();
    await last.click();
    const inView = () => page.evaluate(() => {
      const r = document.querySelector('#pop').getBoundingClientRect();
      return r.top >= 0 && r.bottom <= window.innerHeight && r.left >= 0 && r.right <= window.innerWidth;
    });
    assert.ok(await inView());
    // a phone's address bar changes only the height: the picker stays open
    await page.setViewportSize({ width: 1280, height: 600 });
    assert.equal(await page.isHidden('#pop'), false);
    await page.setViewportSize({ width: 900, height: 600 });
    assert.equal(await page.isHidden('#pop'), false);
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => document.activeElement.classList.contains('w')), true);
    await page.setViewportSize({ width: 1280, height: 900 });
  });

  await t.test('fits a phone screen', async () => {
    await page.fill('#src', 'Supercalifragilisticexpialidociousandsomemoreletters, oh my\nAmazing grace');
    await page.waitForFunction(() => document.querySelectorAll('#out .w').length === 5);
    for (const width of [380, 320]) {
      await page.setViewportSize({ width, height: 800 });
      assert.ok(await page.evaluate(w => document.documentElement.scrollWidth <= w, width), `${width}px`);
    }
    await page.locator('#out .w').first().click();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 320));
  });

  assert.deepEqual(errors, []);
});
