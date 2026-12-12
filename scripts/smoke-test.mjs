import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PORT = 4189;
const BASE_URL = `http://127.0.0.1:${PORT}/`;

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/chromium',
    '/usr/bin/google-chrome',
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('No Chromium/Edge binary found. Set CHROME_PATH to run smoke tests.');
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function startPreview() {
  const srv = spawn('node', ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--host', '127.0.0.1'], {
    stdio: 'ignore',
    windowsHide: true,
  });
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(BASE_URL);
      if (res.ok) return srv;
    } catch {}
    await sleep(150);
  }
  srv.kill();
  throw new Error('Vite preview failed to start');
}

async function openCDP(exe, dbgPort) {
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-smoke-'));
  const proc = spawn(exe, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    `--remote-debugging-port=${dbgPort}`,
    `--user-data-dir=${profileDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank',
  ], { stdio: 'ignore', windowsHide: true });

  let wsUrl = null;
  for (let i = 0; i < 50; i++) {
    try {
      const list = await fetch(`http://127.0.0.1:${dbgPort}/json/list`).then(r => r.json());
      const page = list.find(t => t.type === 'page');
      if (page?.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch {}
    await sleep(150);
  }
  if (!wsUrl) { proc.kill(); throw new Error('CDP timeout'); }
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
  let seq = 1;
  const pending = new Map();
  ws.addEventListener('message', ev => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? p.rej(new Error(msg.error.message)) : p.res(msg.result);
    }
  });
  function send(method, params = {}) {
    const id = seq++;
    return new Promise((res, rej) => { pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  }
  async function evalJS(expression) {
    const res = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (res.exceptionDetails) throw new Error(res.exceptionDetails.text || JSON.stringify(res.exceptionDetails));
    return res.result?.value;
  }
  async function close() {
    try { ws.close(); } catch {}
    try { proc.kill(); } catch {}
    await sleep(300);
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch {}
  }
  await send('Page.enable');
  await send('Runtime.enable');
  return { send, evalJS, close };
}

// 1. Static HTML & asset checks
const distHtml = fs.readFileSync('dist/index.html', 'utf8');
assert.ok(distHtml.includes('<h1 class="nameplay in"'), 'dist/index.html should contain prerendered hero HTML');
assert.ok(!distHtml.includes('<html lang="en" class="js">'), 'html must not hardcode js class');
assert.ok(!fs.existsSync('dist/images/sonexa-vinyl.jpg'), 'Unused sonexa-vinyl.jpg must not be in dist/images');

const exe = findBrowser();
const srv = await startPreview();
const cdp = await openCDP(exe, 9341);

try {
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await cdp.send('Page.navigate', { url: BASE_URL });
  await sleep(1000);

  // 2. Contact failure fallback
  const copyFail = await cdp.evalJS(`(async () => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('denied')) } });
    document.execCommand = () => false;
    document.querySelector('.big-mail').click();
    await new Promise(r => setTimeout(r, 80));
    return {
      tag: document.querySelector('.big-mail').tagName,
      live: document.querySelector('.site-foot [aria-live="polite"]').textContent,
      hasMailto: !!document.querySelector('.mail-copy-fallback a[href="mailto:xiao@gmail.com"]'),
      pop: document.querySelector('.mail-cursor-pop').textContent
    };
  })()`);
  assert.equal(copyFail.tag, 'BUTTON');
  assert.ok(copyFail.live.includes('Copy failed'), 'Live announcement should report failure');
  assert.equal(copyFail.pop, 'Copy failed');
  assert.ok(copyFail.hasMailto, 'Failure should expose mailto link');

  // 3. History Back/Forward
  const hist = await cdp.evalJS(`(async () => {
    document.querySelector('.pillnav a[href="#about"]').click();
    await new Promise(r => setTimeout(r, 150));
    document.querySelector('.pillnav a[href="#contact"]').click();
    await new Promise(r => setTimeout(r, 150));
    document.querySelector('.pillnav a[href="#work"]').click();
    await new Promise(r => setTimeout(r, 150));
    history.back();
    await new Promise(r => setTimeout(r, 250));
    const back1 = { hash: location.hash, scrollY, active: document.querySelector('.pillnav a.is-active').getAttribute('href') };
    history.back();
    await new Promise(r => setTimeout(r, 250));
    const back2 = { hash: location.hash, scrollY, active: document.querySelector('.pillnav a.is-active').getAttribute('href') };
    history.forward();
    await new Promise(r => setTimeout(r, 250));
    const fwd = { hash: location.hash, scrollY, active: document.querySelector('.pillnav a.is-active').getAttribute('href') };
    return { back1, back2, fwd };
  })()`);
  assert.equal(hist.back1.hash, '#contact');
  assert.equal(hist.back1.active, '#contact');
  assert.ok(hist.back1.scrollY > 500, 'Back to #contact should scroll down');
  assert.equal(hist.back2.hash, '#about');
  assert.equal(hist.back2.active, '#about');
  assert.equal(hist.fwd.hash, '#contact');
  assert.equal(hist.fwd.active, '#contact');

  // 4. Dialog focus restoration even when activeElement is body (WebKit pointer behavior)
  const focusRes = await cdp.evalJS(`(async () => {
    window.scrollTo(0, 0);
    const btn = document.querySelector('.tile.te-whatu .tile-hit');
    document.body.focus();
    btn.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    for (let i = 0; i < 40; i++) {
      if (document.querySelector('dialog[open] .dlg-close')) break;
      await new Promise(r => setTimeout(r, 25));
    }
    document.querySelector('dialog[open] .dlg-close').click();
    await new Promise(r => setTimeout(r, 80));
    return document.activeElement === btn;
  })()`);
  assert.equal(focusRes, true, 'Closing dialog should restore focus to clicked trigger');

  // 5. Journey swipe -> Tab -> Enter activation & reduced motion
  const journeyRes = await cdp.evalJS(`(async () => {
    document.querySelector('.me-plus-btn').click();
    for (let i = 0; i < 40; i++) {
      if (document.querySelector('.carousel-stage')) break;
      await new Promise(r => setTimeout(r, 25));
    }
    const stage = document.querySelector('.carousel-stage');
    stage.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 500, pointerId: 1 }));
    stage.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: 350, pointerId: 1 }));
    await new Promise(r => setTimeout(r, 50));
    const closeBtn = document.querySelector('.fan-close');
    closeBtn.focus();
    closeBtn.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }));
    await new Promise(r => setTimeout(r, 80));
    const closedAfterSwipeEnter = !document.querySelector('dialog.me-dlg[open]');

    const retroBtn = document.querySelector('.tile.te-whatu .tile-hit');
    retroBtn.focus();
    await new Promise(r => setTimeout(r, 50));
    const retroSubOpacity = getComputedStyle(document.querySelector('.tile.te-whatu .cap-sub')).opacity;
    return { closedAfterSwipeEnter, retroSubOpacity };
  })()`);
  assert.equal(journeyRes.closedAfterSwipeEnter, true, 'Enter after swipe should close Journey');
  assert.equal(journeyRes.retroSubOpacity, '0.94', 'Focused project tile should reveal caption under reduced motion');

  // 6. Tablet 768px Xiwat caption/pill non-overlap
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 768, height: 900, deviceScaleFactor: 1, mobile: false });
  await sleep(250);
  const overlap768 = await cdp.evalJS(`(() => {
    const pill = document.querySelector('.tile.ev .ev-pill').getBoundingClientRect();
    const cap = document.querySelector('.tile.ev .cap').getBoundingClientRect();
    return Math.max(0, Math.min(pill.bottom, cap.bottom) - Math.max(pill.top, cap.top));
  })()`);
  assert.equal(overlap768, 0, 'Xiwat pill and caption must not overlap at 768px');

  console.log('ALL SMOKE TESTS PASSED');
} finally {
  await cdp.close();
  srv.kill();
}
