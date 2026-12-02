import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("http://localhost:3100/categories?cb=51")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable"); await send("Network.enable"); await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await sleep(18000);
const info = await send("Runtime.evaluate", { expression: `(() => { const sw = document.querySelector('.it-menu-nav__slider'); const slides = document.querySelectorAll('.it-menu-nav__slide'); const nav = document.querySelector('.it-menu-nav'); const header = document.querySelector('.it-header').getBoundingClientRect(); window.scrollTo(0, 1800); return new Promise(r => setTimeout(() => { const nr = nav.getBoundingClientRect(); r({ slides: slides.length, swiper: !!sw?.swiper, navTop: Math.round(nr.top), headerH: Math.round(header.height), top: getComputedStyle(nav).top }); }, 500)); })()`, returnByValue: true, awaitPromise: true });
console.log("nav:", JSON.stringify(info.result.value));
// arrow click
const arrow = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelectorAll('.it-menu-nav__arrow')[1]; const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2), disabled: b.disabled }; })()", returnByValue: true });
console.log("arrow:", JSON.stringify(arrow.result.value));
if (!arrow.result.value.disabled) {
  for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: arrow.result.value.x, y: arrow.result.value.y, button: "left", clickCount: 1 }); await sleep(90); }
  await sleep(700);
  const st = await send("Runtime.evaluate", { expression: "({ firstSlideX: Math.round(document.querySelector('.it-menu-nav__slide').getBoundingClientRect().x), leftDisabled: document.querySelectorAll('.it-menu-nav__arrow')[0].disabled })", returnByValue: true });
  console.log("after arrow:", JSON.stringify(st.result.value));
}
// expand
const exp = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-menu-nav__expand'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2), text: b.innerText }; })()", returnByValue: true });
console.log("expand btn:", JSON.stringify(exp.result.value));
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: exp.result.value.x, y: exp.result.value.y, button: "left", clickCount: 1 }); await sleep(80); }
await sleep(600);
const ex = await send("Runtime.evaluate", { expression: "({expanded: document.querySelector('.it-menu-nav').classList.contains('is-expanded'), chips: document.querySelectorAll('.it-menu-nav__grid .it-menu-nav__chip').length})", returnByValue: true });
console.log("expanded:", JSON.stringify(ex.result.value));
// image fit
const img = await send("Runtime.evaluate", { expression: `(() => { const media = Array.from(document.querySelectorAll('.it-product__media')).find(m => m.querySelector('img')); if (!media) return null; const i = media.querySelector('img'); const mr = media.getBoundingClientRect(); const ir = i.getBoundingClientRect(); return { media: [Math.round(mr.width), Math.round(mr.height)], img: [Math.round(ir.width), Math.round(ir.height)], overflowY: Math.round(ir.height - mr.height), fit: getComputedStyle(i).objectFit }; })()`, returnByValue: true });
console.log("img:", JSON.stringify(img.result.value));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 78 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/local-swiper.jpg", Buffer.from(shot.data, "base64"));
ws.close();