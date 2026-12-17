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

  const routes = ['/', '/research/', '/papers/', '/projects/', '/activities/', '/about/'];
  const checkedLinks = new Set();
  async function checkPage(path, layout, theme) {
    await evaluate('document.fonts.ready.then(() => true)');
    const context = [path, layout, theme].join(' ');
    assert.equal(await evaluate('document.documentElement.dataset.theme'), theme, context);
    assert.equal(await evaluate('document.documentElement.scrollWidth === document.documentElement.clientWidth'), true, context);
    assert.equal(await evaluate('document.querySelectorAll("h1").length'), 1, context);
    assert.equal(await evaluate('document.querySelectorAll("nav a").length'), routes.length, context);
    assert.equal(await evaluate('document.querySelector("nav [aria-current]").pathname'), path, context);
    assert.equal(await evaluate('document.querySelector("link[rel=canonical]").href'), 'https://adamzaidan.com' + path, context);
    const links = await evaluate('[...document.links].filter(a => a.origin === location.origin).map(a => a.href)');
    for (const href of links) {
      if (checkedLinks.has(href)) continue;
      const url = new URL(href);
      const response = await fetch(url);
      assert.equal(response.ok, true, href);
      if (url.hash) assert.ok((await response.text()).includes('id="' + url.hash.slice(1) + '"'), href);
      checkedLinks.add(href);
    }
  }
  for (const [layout, width, height] of [['desktop', 1440, 1020], ['tablet', 768, 1024], ['narrow', 320, 1080], ['mobile', 390, 1080]]) {
    await send('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor:1,mobile:false});
    for (const theme of ['dark', 'light']) {
      await go('/', 'Adam Zaidan', '!document.querySelector(".controls").hidden');
      await evaluate(`if (document.documentElement.dataset.theme !== '${theme}') document.querySelector('#theme').click()`);
      await waitFor(() => evaluate(`document.documentElement.dataset.theme === '${theme}'`));
      await delay(200);
      await checkPage('/', layout, theme);
      assert.equal(await evaluate('document.querySelector("output").value'), '0.95');
      if (layout === 'desktop' || layout === 'mobile') {
        const image = await send('Page.captureScreenshot', {captureBeyondViewport:false, format:'png'});
        await writeFile(join(destination, layout + '-' + theme + '.png'), Buffer.from(image.data, 'base64'));
      }
      for (const path of routes.slice(1)) {
        await go(path, path[1].toUpperCase() + path.slice(2, -1));
        await checkPage(path, layout, theme);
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
  await waitFor(() => evaluate('document.querySelector(".controls button").textContent === "Play"'));
  // The whole profile can fit in a tall viewport. Scroll the plot completely out of view.
  await send('Emulation.setDeviceMetricsOverride', {width:390,height:320,deviceScaleFactor:1,mobile:false});
  await evaluate('document.querySelector(".plot").scrollIntoView({block:"center"})');
  await waitFor(() => evaluate('document.querySelector(".plot").getBoundingClientRect().top >= 0'));
  const before = await evaluate('document.querySelector("output").value');
  await evaluate('document.querySelector(".controls button").click()');
  await waitFor(async () => (await evaluate('document.querySelector("output").value')) !== before);
  await evaluate('window.scrollTo(0, 0)');
  await waitFor(() => evaluate('document.querySelector(".plot").getBoundingClientRect().top > innerHeight'));
  await delay(300);
  const stoppedValue = await evaluate('document.querySelector("output").value');
  await delay(500);
  assert.equal(await evaluate('document.querySelector("output").value'), stoppedValue);
  await evaluate('document.querySelector(".plot").scrollIntoView({block:"center"})');
  await waitFor(async () => (await evaluate('document.querySelector("output").value')) !== stoppedValue);
  await send('Emulation.setScriptExecutionDisabled', {value:true});
  await send('Page.navigate', {url:host + '/?static'});
  await waitFor(() => evaluate('location.search === "?static" && document.readyState === "complete"'));
  assert.equal(await evaluate('!document.querySelector(".fallback").hidden && document.querySelector(".controls").hidden'), true);
  assert.equal(await evaluate('document.documentElement.dataset.theme'), 'dark');
  console.log('All six pages passed in both themes at 1440, 768, 320 and 390 px. Four homepage screenshots saved.');
} finally {
  socket?.close();
  chromium.kill();
  server.kill();
}
