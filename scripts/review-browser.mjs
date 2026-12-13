import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [, , browser, destination] = process.argv;
if (!browser || !destination) throw Error('Pass a Chromium executable and a screenshot directory.');
await mkdir(resolve(destination), {recursive:true});
const profile = await mkdtemp(join(tmpdir(), 'az-review-'));
const host = 'http://127.0.0.1:4187';
const server = spawn(process.execPath, ['scripts/serve.mjs', '4187'], {stdio:'ignore'});
const chromium = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run',
  '--remote-debugging-port=9227', '--user-data-dir=' + profile, 'about:blank'], {stdio:'ignore'});
const delay = ms => new Promise(done => setTimeout(done, ms));

async function waitFor(read) {
  for (let attempt = 0; attempt < 80; attempt++) {
    try {
      const result = await read();
      if (result) return result;
    } catch {}
    await delay(150);
  }
  throw Error('Timed out waiting for local review.');
}

let socket;
try {
  const target = await waitFor(async () =>
    (await (await fetch('http://127.0.0.1:9227/json/list')).json()).find(item => item.type === 'page'));
  await waitFor(async () => (await fetch(host)).ok);
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((done, fail) => {
    socket.addEventListener('open', done, {once:true});
    socket.addEventListener('error', fail, {once:true});
  });
  let counter = 0;
  const pending = new Map();
  socket.addEventListener('message', event => {
    const response = JSON.parse(event.data);
    const pair = pending.get(response.id);
    if (!pair) return;
    pending.delete(response.id);
    if (response.error) pair.reject(Error(response.error.message));
    else pair.resolve(response.result);
  });
  function send(method, params = {}) {
    const id = ++counter;
    return new Promise((resolve, reject) => {
      pending.set(id, {resolve, reject});
      socket.send(JSON.stringify({id, method, params}));
    });
  }
  async function evaluate(expression) {
    const response = await send('Runtime.evaluate', {expression, returnByValue:true, awaitPromise:true});
    if (response.exceptionDetails) throw Error(response.exceptionDetails.exception?.description ?? 'Evaluation failed');
    return response.result.value;
  }
  async function go(path, heading, ready = 'true') {
    await send('Page.navigate', {url:host + path});
    await waitFor(() => evaluate(`document.querySelector('h1')?.textContent === ${JSON.stringify(heading)} && document.readyState === 'complete' && (${ready})`));
  }

  for (const [layout, width, height] of [['desktop', 1440, 1020], ['tablet', 768, 1024], ['mobile', 390, 1080]]) {
    await send('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor:1,mobile:false});
    for (const theme of ['dark', 'light']) {
      await go('/', 'Adam Zaidan', '!document.querySelector(".controls").hidden');
      await evaluate(`if (document.documentElement.dataset.theme !== '${theme}') document.querySelector('#theme').click()`);
      await waitFor(() => evaluate(`document.documentElement.dataset.theme === '${theme}'`));
      await delay(200);
      assert.equal(await evaluate('document.documentElement.scrollWidth === document.documentElement.clientWidth'), true, layout + ' ' + theme);
      assert.equal(await evaluate('document.querySelector("output").value'), '0.95');
      assert.equal(await evaluate('document.querySelectorAll("nav a").length'), 6);
      if (layout !== 'tablet') {
        const image = await send('Page.captureScreenshot', {captureBeyondViewport:false, format:'png'});
        await writeFile(join(destination, layout + '-' + theme + '.png'), Buffer.from(image.data, 'base64'));
      }
    }
  }
  await go('/', 'Adam Zaidan', 'document.documentElement.dataset.theme === "light" && !document.querySelector(".controls").hidden');
  await evaluate('document.querySelector("#k").focus()');
  await send('Input.dispatchKeyEvent', {type:'keyDown', key:'End', code:'End', windowsVirtualKeyCode:35});
  await send('Input.dispatchKeyEvent', {type:'keyUp', key:'End', code:'End', windowsVirtualKeyCode:35});
  await waitFor(() => evaluate('document.querySelector("canvas").getAttribute("aria-label").includes("6.00")'));
  await evaluate('document.querySelector(".controls button").click()');
  await waitFor(() => evaluate('document.querySelector("output").value !== "6.00"'));
  await send('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion', value:'reduce'}]});
  await waitFor(() => evaluate('document.querySelector(".controls button").textContent === "Play sweep"'));
  await evaluate('document.querySelector(".controls button").click(); window.scrollTo(0, document.body.scrollHeight)');
  await delay(300);
  const stoppedValue = await evaluate('document.querySelector("output").value');
  await delay(500);
  assert.equal(await evaluate('document.querySelector("output").value'), stoppedValue);
  for (const path of ['research', 'papers', 'projects', 'activities', 'about']) {
    await go('/' + path + '/', path[0].toUpperCase() + path.slice(1));
    assert.equal(await evaluate('document.documentElement.scrollWidth === document.documentElement.clientWidth'), true, path);
    assert.equal(await evaluate('document.querySelector("nav [aria-current]").pathname'), '/' + path + '/');
    const links = await evaluate('[...document.links].filter(a => a.origin === location.origin).map(a => a.href)');
    for (const href of new Set(links)) {
      const url = new URL(href);
      assert.equal((await fetch(url)).ok, true, href);
      if (url.hash) {
        const html = await (await fetch(url)).text();
        assert.ok(html.includes('id="' + url.hash.slice(1) + '"'), href);
      }
    }
  }
  await send('Emulation.setScriptExecutionDisabled', {value:true});
  await send('Page.navigate', {url:host + '/?static'});
  await waitFor(() => evaluate('location.search === "?static" && document.readyState === "complete"'));
  assert.equal(await evaluate('!document.querySelector(".fallback").hidden && document.querySelector(".controls").hidden'), true);
  assert.equal(await evaluate('document.documentElement.dataset.theme'), 'dark');
  console.log('Browser checks passed at 1440, 768, and 390 px. Four homepage screenshots saved.');
} finally {
  socket?.close();
  chromium.kill();
  server.kill();
}
