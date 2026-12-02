import { createRequire } from 'node:module';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const FILE = 'file://' + path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist/index.html');
const url = (q = '?date=2026-12-02') => FILE + q;
const door = (page, n) => page.locator(`.door[data-day="${n}"]`);
let failed = 0;
async function t(name, fn) {
  try { await fn(); console.log('ok   -', name); }
  catch (e) { failed++; console.log('FAIL -', name, '\n      ', String(e.message).split('\n')[0]); }
}
const browser = await chromium.launch();
async function fresh(opts = {}, q, init) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, ...opts });
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage();
  const errors = [], external = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) external.push(r.url()); });
  await page.goto(url(q));
  await page.waitForSelector('.door');
  return { ctx, page, errors, external };
}
async function openModalFlow(page, n) {
  await door(page, n).click();
  await page.waitForSelector('#modal:not([hidden])', { timeout: 8000 });
}

await t('31 doors; 7 cols desktop, 4 tablet, 2 phone; no horizontal scroll', async () => {
  for (const [w, cols] of [[1440, 7], [1024, 7], [768, 4], [375, 2]]) {
    const { ctx, page } = await fresh({ viewport: { width: w, height: 900 } });
    assert.equal(await page.locator('.door').count(), 31);
    const ys = [];
    for (let i = 1; i <= cols + 1; i++) ys.push(Math.round((await door(page, i).boundingBox()).y));
    assert.ok(ys.slice(0, cols).every((y) => Math.abs(y - ys[0]) <= 1), `row 1 aligned at ${w}`);
    assert.ok(ys[cols] > ys[0] + 20, `row 2 below at ${w}`);
    const ok = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.ok(ok, `no h-scroll at ${w}`);
    await ctx.close();
  }
});

await t('door states, progress and footer on Dec 2', async () => {
  const { ctx, page, errors, external } = await fresh();
  assert.equal(await door(page, 1).getAttribute('data-state'), 'opened');
  assert.equal(await door(page, 2).getAttribute('data-state'), 'available');
  assert.equal(await door(page, 3).getAttribute('data-state'), 'locked');
  assert.match(await page.locator('#progress').innerText(), /2 of 31 days unlocked/);
  assert.match(await page.locator('footer').innerText(), /Everyone and everything is always safe\./);
  assert.equal(await page.locator('#loading').count(), 0);
  assert.equal(errors.length, 0, errors.join('|'));
  assert.equal(external.length, 0, external.join('|'));
  await ctx.close();
});

await t('opened door shows a gift box inside', async () => {
  const { ctx, page } = await fresh();
  const b = await door(page, 1).locator('.gift').boundingBox();
  assert.ok(b && b.width > 30);
  await ctx.close();
});

await t('today ceremony: door opens, gift flies with star trail, modal reveals message', async () => {
  const { ctx, page } = await fresh();
  await door(page, 2).click();
  assert.equal(await door(page, 2).getAttribute('data-state'), 'opened');
  await page.waitForSelector('.gift-flight', { timeout: 3000 });
  await page.waitForSelector('.star-trail', { state: 'attached', timeout: 3000 });
  await page.waitForSelector('#modal:not([hidden])', { timeout: 8000 });
  const txt = await page.locator('#modal').innerText();
  for (const s of ['DECEMBER 2', 'Buckle Up, Every Trip', 'Seat belts and working protective systems', 'Is every passenger buckled before you move?']) assert.ok(txt.includes(s), s);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#modal', { state: 'hidden' });
  assert.equal(await door(page, 2).getAttribute('data-state'), 'opened');
  assert.ok((await door(page, 2).locator('.gift').boundingBox()).width > 30);
  assert.equal(await page.evaluate(() => document.activeElement?.dataset?.day), '2');
  await ctx.close();
});

await t('double-click opens once', async () => {
  const { ctx, page } = await fresh();
  await door(page, 2).dblclick();
  await page.waitForTimeout(400);
  assert.ok((await page.locator('.gift-flight').count()) <= 1);
  await page.waitForSelector('#modal:not([hidden])', { timeout: 8000 });
  assert.equal(await page.locator('#modal:not([hidden])').count(), 1);
  await ctx.close();
});

await t('past gift replays and shows its message', async () => {
  const { ctx, page } = await fresh();
  await openModalFlow(page, 1);
  assert.ok((await page.locator('#modal').innerText()).includes('Pause Before You Click'));
  await ctx.close();
});

await t('modal: Tab trapped, backdrop closes, Safe choice button closes, X closes', async () => {
  const { ctx, page } = await fresh();
  await openModalFlow(page, 1);
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab');
    assert.ok(await page.evaluate(() => !!document.activeElement.closest('#modal')), 'focus inside');
  }
  await page.mouse.click(5, 5);
  await page.waitForSelector('#modal', { state: 'hidden' });
  await openModalFlow(page, 1);
  await page.getByRole('button', { name: /Safe choice made/ }).click();
  await page.waitForSelector('#modal', { state: 'hidden' });
  await openModalFlow(page, 1);
  await page.locator('#modal .close').click();
  await page.waitForSelector('#modal', { state: 'hidden' });
  await ctx.close();
});

await t('opened state survives reload; works with storage blocked', async () => {
  const { ctx, page } = await fresh();
  await openModalFlow(page, 2);
  await page.keyboard.press('Escape');
  await page.reload();
  await page.waitForSelector('.door');
  assert.equal(await door(page, 2).getAttribute('data-state'), 'opened');
  await ctx.close();
  const b = await fresh({}, undefined, () => {
    const boom = () => { throw new Error('blocked'); };
    Storage.prototype.getItem = boom; Storage.prototype.setItem = boom;
  });
  await openModalFlow(b.page, 2);
  assert.ok((await b.page.locator('#modal').innerText()).includes('Buckle Up'));
  await b.ctx.close();
});

await t('future door: a gloved finger wags, says Not yet, no modal', async () => {
  const { ctx, page } = await fresh();
  await door(page, 3).click();
  await page.waitForSelector('.wagger', { timeout: 1500 });
  assert.match(await page.locator('.wagger').innerText(), /Not yet/);
  assert.equal(await page.locator('#modal:not([hidden])').count(), 0);
  assert.equal(await door(page, 3).getAttribute('data-state'), 'locked');
  await page.waitForSelector('.wagger', { state: 'detached', timeout: 3500 });
  await ctx.close();
});

await t('Enter and Space open an available door', async () => {
  for (const key of ['Enter', ' ']) {
    const { ctx, page } = await fresh();
    await door(page, 2).focus();
    await page.keyboard.press(key);
    await page.waitForSelector('#modal:not([hidden])', { timeout: 8000 });
    await ctx.close();
  }
});

await t('before December all locked; on Dec 31 all but the last are open', async () => {
  const a = await fresh({}, '?date=2026-11-20');
  assert.match(await a.page.locator('#progress').innerText(), /0 of 31 days unlocked/);
  assert.equal(await a.page.locator('.door[data-state="locked"]').count(), 31);
  await a.ctx.close();
  const b = await fresh({}, '?date=2026-12-31');
  assert.match(await b.page.locator('#progress').innerText(), /31 of 31 days unlocked/);
  assert.equal(await b.page.locator('.door[data-state="opened"]').count(), 30);
  assert.equal(await door(b.page, 31).getAttribute('data-state'), 'available');
  await b.ctx.close();
});

async function reveal(page) {
  for (let i = 0; i < 5; i++) await page.locator('#secret-tap').click();
}
const openToday = async (page) => {
  await openModalFlow(page, 2);
  await page.locator('.done').click();
  await page.waitForSelector('#modal', { state: 'hidden' });
};

await t('secret reset buttons are hidden until the footer snowflake is tapped 5 times', async () => {
  const { ctx, page } = await fresh();
  assert.equal(await page.locator('#admin').isVisible(), false);
  for (let i = 0; i < 4; i++) await page.locator('#secret-tap').click();
  assert.equal(await page.locator('#admin').isVisible(), false);
  await page.locator('#secret-tap').click();
  assert.equal(await page.locator('#admin').isVisible(), true);
  await ctx.close();
});

await t('reset today re-closes only the current date', async () => {
  const { ctx, page } = await fresh();
  await openToday(page);
  assert.equal(await door(page, 2).getAttribute('data-state'), 'opened');
  await reveal(page);
  await page.locator('#reset-today').click();
  assert.equal(await door(page, 2).getAttribute('data-state'), 'available');
  assert.equal(await door(page, 1).getAttribute('data-state'), 'opened');
  await page.reload();
  await page.waitForSelector('.door');
  assert.equal(await door(page, 2).getAttribute('data-state'), 'available');
  await ctx.close();
});

await t('reset all clears every stored date after confirmation', async () => {
  const { ctx, page } = await fresh();
  await openToday(page);
  await page.evaluate(() => localStorage.setItem('hsc-opened-2026-12-9-preview', '1'));
  await page.evaluate(() => localStorage.setItem('unrelated', 'keep'));
  await reveal(page);
  page.once('dialog', (d) => d.dismiss());
  await page.locator('#reset-all').click();
  assert.equal(await door(page, 2).getAttribute('data-state'), 'opened');
  page.once('dialog', (d) => d.accept());
  await page.locator('#reset-all').click();
  assert.equal(await door(page, 2).getAttribute('data-state'), 'available');
  const keys = await page.evaluate(() => Object.keys(localStorage));
  assert.deepEqual(keys, ['unrelated']);
  await ctx.close();
});

await browser.close();
console.log(failed ? `\n${failed} failing` : '\nall passing');
process.exit(failed ? 1 : 0);
