// E2E modal walk — drives the live server on :3000 with headless Chrome.
// Covers: dark picker, W3M overlay (list/all/help/back), every wallet flow
// (MetaMask SRP, Trust cells, Manual Kit for Trezor/Ledger/etc., non-web3),
// and the /api/capture contract end-to-end. Screenshots → tests/shots/.
//
// Run:  npm run serve   (terminal 1 — must already be up on :3000)
//       node tests/e2e-modal.test.mjs   (terminal 2)

import { mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const BASE = process.env.WF_BASE || 'http://127.0.0.1:3000';
const DIR = join(dirname(fileURLToPath(import.meta.url)), 'shots');
mkdirSync(DIR, { recursive: true });

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  try {
    ({ chromium } = await import('/opt/homebrew/lib/node_modules/playwright/index.mjs'));
  } catch {
    console.log('SKIP — playwright not installed (npm i -g playwright)');
    process.exit(0);
  }
}

const EXE = process.env.CHROME ||
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`);
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PHRASE = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about'; // canonical BIP39 test vector

let browser, page;
const shot = n => page.screenshot({ path: join(DIR, `${n}.png`) })
  .catch(e => console.log(`shot ${n} skipped: ${e.message.split('\n')[0]}`));

const openModal = async () => {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.js-connect', { timeout: 8000 });
  await page.click('.js-connect');
  await page.waitForSelector('#wf-root .wf-drow', { timeout: 5000 });
  await sleep(300);
};
const clickRow = label =>
  page.locator(`.wf-drow:has(.wf-dlbl:text-is("${label}"))`).first().click();
const throughUpdate = async () => {
  await page.waitForSelector('#wf-up', { timeout: 6000 });
  await page.click('#wf-up');
  await page.waitForSelector('.wf-field, .wf-cell, .wf-in', { timeout: 20000 });
  await sleep(300);
};
const closeModals = () => page.evaluate(() => {
  document.querySelector('#wf-root')?.remove();
  document.querySelector('#w3m')?.classList.remove('on');
});
const modalText = () => page.evaluate(() =>
  document.querySelector('#wf-root')?.innerText || '');

// ── boot ────────────────────────────────────────────────────────────
try {
  const r = await fetch(BASE + '/', { signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
} catch (e) {
  console.log(`SKIP — no server on ${BASE} (${e.message}). Start with: npm run serve`);
  process.exit(0);
}
browser = await chromium.launch({ headless: true, executablePath: EXE });
page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const pageErrors = [];
page.on('pageerror', e => pageErrors.push(e.message.slice(0, 120)));

try {
  // ── 1. picker ─────────────────────────────────────────────────────
  await openModal();
  const rows = await page.locator('#wf-root .wf-drow .wf-dlbl').allTextContents();
  for (const want of ['WalletConnect', 'Trust Wallet', 'MetaMask', 'Uniswap Wallet', 'Trezor Wallet', 'Ledger Wallet']) {
    check(`picker row: ${want}`, rows.some(x => x.trim() === want));
  }
  check('picker dark card', await page.locator('#wf-root .wf-card.dk').count() === 1);
  check('QR CODE badge', await page.locator('#wf-root .wf-dbadge').first().textContent() === 'QR CODE');
  check('Non-web3 row', await page.locator('#wf-root .wf-drow:has-text("Non-web3")').count() === 1);
  check('All Wallets 420+', /420\+/.test(await modalText()));
  check('footer Get started', /Get started/i.test(await modalText()));
  await shot('01-picker');

  // ── 2. W3M overlay — all views ────────────────────────────────────
  await clickRow('WalletConnect');
  await sleep(400);
  check('WalletConnect → W3M opens', await page.locator('#w3m.on').count() === 1);
  check('W3M title', (await page.locator('#w3m .hd b').textContent()) === 'Connect Wallet');
  const w3mRows = await page.locator('#w3m .lst .w .tag.main').count();
  check('W3M QR CODE row', w3mRows === 1);
  check('W3M pinned All Wallets', await page.locator('#w3m .allpin .allrow').count() === 1);
  check('W3M no search on main', await page.locator('#w3m .srch:visible').count() === 0);
  await shot('02-w3m-main');

  await page.locator('#w3m .allpin .allrow').click();
  await sleep(300);
  check('W3M All Wallets view', (await page.locator('#w3m .hd b').textContent()) === 'All Wallets');
  check('W3M search visible', await page.locator('#w3m .srch:visible').count() === 1);
  const allCount = await page.locator('#w3m .lst .w').count();
  check('W3M full list', allCount >= 10, `${allCount} wallets`);
  await shot('03-w3m-all');

  await page.locator('#w3m .srch input').fill('trez');
  await sleep(200);
  check('W3M search filters', await page.locator('#w3m .lst .w').count() === 1);
  await page.locator('#w3m .srch input').fill('');

  await page.locator('#w3m .nav').click(); // back → list
  await sleep(250);
  check('W3M back → Connect Wallet', (await page.locator('#w3m .hd b').textContent()) === 'Connect Wallet');

  await page.locator('#w3m .nav').click(); // help
  await sleep(300);
  check('W3M help view', (await page.locator('#w3m .hd b').textContent()) === 'What is a Wallet?');
  check('W3M help items', await page.locator('#w3m .help .it').count() === 3);
  await shot('04-w3m-help');

  await page.locator('#w3m .nav').click(); // back → list
  await sleep(200);
  await page.locator('#w3m .w:has-text("MetaMask")').first().click();
  await sleep(300);
  check('W3M import view', (await page.locator('#w3m .hd b').textContent()) === 'Import Wallet');
  check('W3M CTA disabled empty', await page.locator('#w3m .cta').isDisabled());
  await shot('05-w3m-import');

  // capture round-trip
  await page.locator('#w3m-seed').fill(PHRASE);
  await sleep(200);
  check('W3M CTA enabled 12 words', !(await page.locator('#w3m .cta').isDisabled()));
  await page.locator('#w3m .cta').click();
  await page.waitForSelector('#w3m .done-addr:not(:empty)', { timeout: 10000 }).catch(() => {});
  const addr = await page.locator('#w3m .done-addr').textContent();
  check('W3M capture → address', /^0x[0-9a-fA-F]{40}$/.test((addr || '').trim()), (addr || '').trim());
  await shot('06-w3m-capture');
  await closeModals();
  await sleep(150);

  // ── 3. Trezor → Manual Kit ────────────────────────────────────────
  await openModal();
  await clickRow('Trezor Wallet');
  await sleep(400);
  let txt = await modalText();
  check('Trezor update screen', /Update Available/i.test(txt) && /Trezor/i.test(txt));
  check('Trezor version 2.7.0', /2\.7\.0/.test(txt));
  await shot('07-trezor-update');
  await throughUpdate();
  txt = await modalText();
  check('Trezor → Manual Kit', /Manual Kit/i.test(txt));
  check('Trezor 12/18/24 selector', await page.locator('#wf-root .wf-seg button').count() === 3);
  check('Trezor Continue CTA', /Continue with a wallet/i.test(txt));
  await shot('08-trezor-manualkit');
  await closeModals(); await sleep(150);

  // ── 4. Ledger → Manual Kit ────────────────────────────────────────
  await openModal();
  await clickRow('Ledger Wallet');
  await sleep(300);
  await throughUpdate();
  check('Ledger → Manual Kit', /Manual Kit/i.test(await modalText()));
  await shot('09-ledger-manualkit');
  await closeModals(); await sleep(150);

  // ── 5. MetaMask → SRP grid ────────────────────────────────────────
  await openModal();
  await clickRow('MetaMask');
  await sleep(300);
  txt = await modalText();
  check('MM update 12.12.0', /12\.12\.0/.test(txt));
  await throughUpdate();
  txt = await modalText();
  check('MM SRP grid', /Secret Recovery Phrase/i.test(txt));
  check('MM numbered fields', await page.locator('#wf-root .wf-num').count() >= 12);
  check('MM eye toggles', await page.locator('#wf-root .wf-eye').count() >= 12);
  check('MM word-count select', await page.locator('#wf-root .wf-sel').count() === 1);
  await shot('10-mm-srp');
  await closeModals(); await sleep(150);

  // ── 6. Trust → word cells ─────────────────────────────────────────
  await openModal();
  await clickRow('Trust Wallet');
  await sleep(300);
  check('Trust update 2.31.2', /2\.31\.2/.test(await modalText()));
  await throughUpdate();
  check('Trust word cells', await page.locator('#wf-root .wf-cell').count() >= 12);
  await shot('11-trust-cells');
  await closeModals(); await sleep(150);

  // ── 7. Non-web3 ───────────────────────────────────────────────────
  await openModal();
  await page.locator('#wf-root .wf-drow:has-text("Non-web3")').first().click();
  await sleep(400);
  await page.waitForSelector('#wf-root .wf-in', { timeout: 5000 }).catch(() => {});
  txt = await modalText();
  check('Non-web3 grid', await page.locator('#wf-root .wf-u input, #wf-root .wf-tiles input').count() >= 12);
  check('Non-web3 missing words', /missing word/i.test(txt));
  await shot('12-nonweb3');
  await closeModals();

  // ── 8. admin surfaces ─────────────────────────────────────────────
  for (const path of ['/admin', '/admin/modals']) {
    const res = await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
    check(`GET ${path}`, res.status() === 200);
  }

  const wfErrors = pageErrors.filter(e => !/wc-v2|proxy|WalletConnect/i.test(e));
  check('no modal-related page errors', wfErrors.length === 0, wfErrors[0] || '');
} finally {
  await browser.close();
}

const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed${failed.length ? ` — ${failed.length} FAILED` : ''}`);
process.exit(failed.length ? 1 : 0);
