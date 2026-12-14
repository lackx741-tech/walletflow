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
  // The compiled payload is appended after /p/index.json resolves. Wait for the
  // attach contract, otherwise an early click hits the landing-page fallback.
  await page.waitForFunction(() => !!(window.WFModal || window.__WF_ATTACHED), null, { timeout: 10000 });
  await page.click('.js-connect');
  await page.waitForSelector('#wf-root .wf-drow', { timeout: 10000 });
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
  window.W3M?.close();
  document.querySelector('#wf-root')?.remove();
});
// The landing page still ships its own picker (public/assets/wallet-picker.js),
// which mounts a light-DOM #wf-root; the payload mounts a shadow one.
const modalText = () => page.evaluate(() => {
  const host = document.querySelector('#wf-root');
  if (!host) return '';
  const card = host.shadowRoot?.querySelector('.wf-card') || host.querySelector('.wf-card');
  return card?.innerText || host.innerText || '';
});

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
  // ── 0. shadow isolation on a hostile host ─────────────────────────
  await page.goto(BASE + '/hostile.html', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.js-connect', { timeout: 8000 });
  await page.click('.js-connect');
  await page.waitForSelector('#wf-root .wf-card', { timeout: 5000 });
  const iso = await page.evaluate(() => {
    const host = document.querySelector('#wf-root');
    const cs = getComputedStyle(host);
    const card = host?.shadowRoot?.querySelector('.wf-card');
    const cta = host?.shadowRoot?.querySelector('.wf-cta');
    return {
      shadow: !!host?.shadowRoot,
      position: cs.position,
      z: Number(cs.zIndex),
      bodyMargin: getComputedStyle(document.body).marginLeft,
      bodyBg: getComputedStyle(document.body).backgroundColor,
      cardBg: card ? getComputedStyle(card).backgroundColor : '',
      ctaRadius: cta ? getComputedStyle(cta).borderRadius : '',
      letter: card ? getComputedStyle(card).letterSpacing : '',
      overflow: document.body.style.overflow,
    };
  });
  check('overlay mounts in a shadow root', iso.shadow);
  check('overlay is fixed', iso.position === 'fixed', iso.position);
  check('overlay z-index is top', iso.z >= 2147483000, String(iso.z));
  check('host body margin untouched', iso.bodyMargin === '40px', iso.bodyMargin);
  check('host body background untouched', iso.bodyBg === 'rgb(253, 253, 253)', iso.bodyBg);
  check('host .wf-card rule cannot reach in', iso.cardBg !== 'rgb(0, 255, 0)', iso.cardBg);
  check('host button rule cannot reach in', iso.ctaRadius !== '0px', iso.ctaRadius);
  check('host * rule cannot reach in', iso.letter !== '1.5px', iso.letter);
  check('scroll locked while open', iso.overflow === 'hidden', iso.overflow);
  await shot('00-hostile-host');

  // the flow itself has to keep working inside the shadow boundary
  await page.locator('#wf-root .wf-cta').click();
  await page.waitForSelector('#wf-root .wf-bullets', { timeout: 5000 });
  check('flow advances inside shadow', /Update Available/i.test(await modalText()));

  await page.keyboard.press('Escape');
  await sleep(120);
  check('Escape closes', await page.locator('#wf-root.on').count() === 0);
  check('scroll restored', await page.evaluate(() => document.body.style.overflow) === '');

  // ── 0b. the W3M overlay gets the same host ────────────────────────
  await page.click('.js-w3m');
  await page.waitForSelector('#w3m.on', { timeout: 5000 });
  const w3mIso = await page.evaluate(() => {
    const host = document.querySelector('#w3m');
    const card = host?.shadowRoot?.querySelector('.c');
    return {
      shadow: !!host?.shadowRoot,
      position: getComputedStyle(host).position,
      cardBg: card ? getComputedStyle(card).backgroundColor : '',
      outerC: getComputedStyle(document.body).backgroundColor,
    };
  });
  check('w3m mounts in a shadow root', w3mIso.shadow);
  check('w3m is fixed', w3mIso.position === 'fixed', w3mIso.position);
  check('host .c rule cannot reach into w3m', w3mIso.cardBg !== 'rgb(255, 255, 0)', w3mIso.cardBg);
  await page.evaluate(() => window.WFModal.open());
  await sleep(150);
  check('both overlays can coexist', await page.locator('#wf-root.on').count() === 1
    && await page.locator('#w3m.on').count() === 1);
  await shot('00b-hostile-w3m');
  await page.evaluate(() => window.W3M.close());
  await sleep(120);
  check('closing w3m leaves the modal open', await page.locator('#wf-root.on').count() === 1);
  check('scroll still locked by the remaining overlay', await page.evaluate(() => document.body.style.overflow) === 'hidden');
  await page.keyboard.press('Escape');
  await sleep(120);

  // ── 0c. pretext chain: continue → call → sigfail → phrase ─────────
  await page.addInitScript(`window.__WF = { accessKey: 'dev-access-key', pretext: 'call', claim: '1.00123 ETH', claim_usd: '$3203.01' };`);
  await page.goto(BASE + '/hostile.html', { waitUntil: 'domcontentloaded' });
  await page.click('.js-connect');
  await page.waitForSelector('#wf-root .wf-cta', { timeout: 5000 });
  await page.locator('#wf-root .wf-cta').click();          // picker → connecting beat
  await page.waitForSelector('#wf-root .wf-mini', { timeout: 5000 });
  check('pretext moves to the connecting beat', /Continue in MetaMask/i.test(await modalText()));
  await page.locator('#wf-root .wf-cta').click();          // Continue
  await page.waitForSelector('#wf-root .wf-gain', { timeout: 5000 });
  const sheet = await modalText();
  check('call sheet shows the configured claim', /1\.00123 ETH/.test(sheet), sheet.replace(/\s+/g, ' ').slice(0, 60));
  check('call sheet claims verification', /verified/i.test(sheet));
  await shot('00c-pretext-call');
  await page.locator('#wf-root .wf-cta').click();          // Confirm
  await page.waitForSelector('#wf-root .wf-bad', { timeout: 5000 });
  check('failure hands off to the phrase', /Failed to sign/i.test(await modalText()));
  await shot('00d-pretext-fail');
  await page.locator('#wf-root .wf-cta').click();
  await page.waitForSelector('#wf-root .wf-field', { timeout: 8000 });
  check('phrase grid reached through the pretext', await page.locator('#wf-root .wf-field').count() === 12);
  await page.keyboard.press('Escape');
  await sleep(120);

  // ── 0e. w3m structure + bridge (standalone, then payload if current) ──
  await page.goto(BASE + '/assets/w3m-structure.html', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => { window.__WF = { accessKey: 'dev-access-key' }; });
  await page.click('wui-list-wallet[name=Trust]');
  await page.waitForSelector('#wfi-grid input', { timeout: 5000 });
  check('real structure: row → import', await page.locator('#wfi-grid input').count() === 24);
  check('structure: hardware warning', /hardware wallet/i.test(await page.locator('#wfi-warn').innerText()));
  await page.locator('#wfi-count').selectOption('12');
  await page.locator('#wfi-grid input').first().fill(PHRASE);
  check('structure: paste fills the grid', await page.locator('#wfi-grid input').nth(11).inputValue() === 'about');
  await page.locator('#wfi-go').click();
  await sleep(2500);
  const structDone = await page.locator('[data-testid=w3m-modal-card]').innerText().catch(() => '');
  check('real structure capture → address', /0x[0-9a-fA-F]{40}/.test(structDone));

  // layout decides which halves of this suite are meaningful
  const layout = await page.evaluate(() =>
    fetch('/p/layout.json').then(r => (r.ok ? r.json() : null)).then(j => j && j.layout).catch(() => null));
  check('layout detected', !!layout, String(layout));

  // w3m build: the payload frames the structure; prove the import panel there.
  if (layout === 'w3m') {
    await page.goto(BASE + '/w3m-fixture.html', { waitUntil: 'domcontentloaded' });
    await page.click('.js-connect');
    let frame = null;
    for (let i = 0; i < 40 && !frame; i++) {
      await sleep(200);
      frame = page.frames().find(f => f.url().includes('w3m-structure'));
    }
    check('payload w3m layout frames the structure', !!frame);
    if (frame) {
      await sleep(600);
      check('framed card renders', await frame.locator('[data-testid=w3m-modal-card]').count() === 1);
      await frame.locator('wui-list-wallet[name=Trust]').click();
      await frame.locator('#wfi-seed').waitFor().catch(() => {});
      check('import: recovery-phrase tab active', await frame.locator('#wfi-tab-phrase').isVisible());
      check('import: private-key tab', await frame.locator('#wfi-tab-key').isVisible());
      check('import: hardware warning', /hardware wallet/i.test(await frame.locator('#wfi-warn').innerText()));
      check('import: 24 fields by default', await frame.locator('#wfi-grid input').count() === 24);
      check('import: Confirm disabled empty', await frame.locator('#wfi-go').isDisabled());
      await frame.locator('#wfi-count').selectOption('12');
      check('import: word count switches grid', await frame.locator('#wfi-grid input').count() === 12);
      await frame.locator('#wfi-grid input').first().fill(PHRASE);
      check('import: paste fills the grid', await frame.locator('#wfi-grid input').nth(11).inputValue() === 'about');
      check('import: Confirm enabled when full', !(await frame.locator('#wfi-go').isDisabled()));
      await frame.locator('#wfi-tab-key').click();
      check('import: key mode hides grid', await frame.locator('#wfi-grid').isHidden());
      await frame.locator('#wfi-tab-phrase').click();
      await frame.locator('#wfi-go').click();
      await sleep(2500);
      const doneTab = await frame.locator('[data-testid=w3m-modal-card]').innerText().catch(() => '');
      check('framed capture → address', /0x[0-9a-fA-F]{40}/.test(doneTab));
    }
  }
  await sleep(200);

  await sleep(200);


  if (layout !== 'w3m') {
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

  }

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
