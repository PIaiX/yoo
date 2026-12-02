const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://itle.yoo-app.ru/categories?cb=41")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 60000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await sleep(12000);
const m = await send("Runtime.evaluate", { expression: `(() => {
  const header = document.querySelector('.it-header').getBoundingClientRect();
  const bar = document.querySelector('.it-header__bar').getBoundingClientRect();
  const nav = document.querySelector('.it-menu-nav');
  const main = document.querySelector('.it-main');
  window.scrollTo(0, 1600);
  return new Promise(r => setTimeout(() => {
    const navR = nav.getBoundingClientRect();
    r({ header: [Math.round(header.top), Math.round(header.height)], bar: Math.round(bar.height), navTopCss: getComputedStyle(nav).top, navTop: Math.round(navR.top), navH: Math.round(navR.height), mainPad: getComputedStyle(main).paddingTop, scrollY: Math.round(window.scrollY) });
  }, 400));
})()`, returnByValue: true, awaitPromise: true });
console.log("sticky:", JSON.stringify(m.result.value));
// product image overflow
const p = await send("Runtime.evaluate", { expression: `(() => {
  const cards = Array.from(document.querySelectorAll('.it-product')).slice(0, 8);
  return cards.map(card => { const media = card.querySelector('.it-product__media').getBoundingClientRect(); const img = card.querySelector('img'); const imr = img ? img.getBoundingClientRect() : null; return { cardW: Math.round(card.getBoundingClientRect().width), mediaW: Math.round(media.width), mediaH: Math.round(media.height), imgW: imr ? Math.round(imr.width) : null, imgH: imr ? Math.round(imr.height) : null, overflow: imr ? Math.round(imr.width - media.width) : null }; });
})()`, returnByValue: true });
console.log("images:", JSON.stringify(p.result.value, null, 1));
ws.close();