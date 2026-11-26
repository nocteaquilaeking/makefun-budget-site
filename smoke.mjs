// smoke.mjs — load each hash route of the budget site in headless Chromium via CDP,
// report page exceptions / console errors and confirm each view renders content.
// Usage: node smoke.mjs <baseUrl>   (e.g. http://localhost:8080)
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [base] = process.argv.slice(2);
const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const PORT = 9333;
const profile = mkdtempSync(join(tmpdir(), 'hl-smoke-'));

const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  '--window-size=1280,800',
  '--no-sandbox',
  '--hide-scrollbars',
  'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function pageWsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://localhost:${PORT}/json/list`);
      const targets = await res.json();
      const page = targets.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error('no page target');
}

const ws = new WebSocket(await pageWsUrl());
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

let nextId = 1;
const pending = new Map();
const problems = [];
ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(JSON.stringify(msg.error)));
    else resolve(msg.result);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    problems.push('EXCEPTION: ' + (msg.params.exceptionDetails?.exception?.description ?? msg.params.exceptionDetails?.text));
  } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
    problems.push('CONSOLE: ' + msg.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
  }
};

function send(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

await send('Page.enable');
await send('Runtime.enable');

const routes = ['#/', '#/planner', '#/whatif', '#/goals', '#/bills', '#/guide'];
let failed = false;
for (const route of routes) {
  problems.length = 0;
  await send('Page.navigate', { url: `${base}/${route}` });
  await sleep(1200);
  const r = await send('Runtime.evaluate', {
    expression: `(() => { const v = document.querySelector('#view'); return { len: v ? v.innerText.length : 0, h1: (document.querySelector('h1')||{}).innerText || '', title: document.title, scrollH: document.body.scrollHeight }; })()`,
    returnByValue: true,
  });
  const v = r.result.value;
  const ok = v.len > 500 && !problems.length;
  if (!ok) failed = true;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${route}  text=${v.len} chars  h1="${v.h1}"  scrollH=${v.scrollH}`);
  if (problems.length) console.log('     problems: ' + problems.join(' | '));
}

// Interaction check: planner edit re-prices totals (change dining planned 160 -> 200,
// the planner KPI "Spending planned" must move from $5,325 to $5,365).
await send('Page.navigate', { url: `${base}/#/planner` });
await sleep(900);
const edit = await send('Runtime.evaluate', {
  expression: `(() => {
    const input = document.querySelector('[data-edit="line-planned"][data-id="d1"]');
    if (!input) return { found: false };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(input, '200');
    input.dispatchEvent(new Event('change', { bubbles: true }));
    return { found: true };
  })()`,
  returnByValue: true,
});
await sleep(400);
const after = await send('Runtime.evaluate', {
  expression: `(() => document.querySelector('#view').innerText.includes('$5,365'))()`,
  returnByValue: true,
});
console.log(`EDIT-CHECK dining planned 160->200, totals show $5,365: ${after.result.value === true ? 'OK' : 'FAIL'} (input found: ${edit.result.value.found})`);
if (after.result.value !== true) failed = true;

// localStorage persistence: the edit must have been saved.
const stored = await send('Runtime.evaluate', {
  expression: `(() => { try { const raw = localStorage.getItem('hearth-ledger-book-v1'); return raw ? JSON.parse(raw).categories.find(c=>c.id==='dining').lines.find(l=>l.id==='d1').planned : null; } catch { return 'ERR'; } })()`,
  returnByValue: true,
});
console.log(`PERSIST-CHECK saved dining planned = ${stored.result.value} (expect 200)`);
if (stored.result.value !== 200) failed = true;

ws.close();
chrome.kill();
process.exit(failed ? 1 : 0);
