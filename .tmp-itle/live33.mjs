import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://itle.yoo-app.ru/categories")}`, { method: "PUT" });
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
const svg = await send("Runtime.evaluate", { expression: `(() => ({ svgW: getComputedStyle(document.querySelector('.it-product__add svg')).width, imgTransition: getComputedStyle(document.querySelector('.it-product__media img')).transition, weights: Array.from(document.querySelectorAll('.it-product__weight')).slice(0,8).map(e=>e.innerText), arrows: document.querySelectorAll('.it-menu-nav__arrow').length, expand: document.querySelector('.it-menu-nav__expand')?.innerText }))()`, returnByValue: true });
console.log(JSON.stringify(svg.result.value));
// add to cart + count position
const btn = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-product__add'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), cx: Math.round(r.x + r.width/2), cy: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: btn.result.value.cx, y: btn.result.value.cy, button: "left", clickCount: 1 }); await sleep(90); }
await sleep(2500);
const cnt = await send("Runtime.evaluate", { expression: "(() => { const c = document.querySelector('.it-product__action .countInput'); if (!c) return null; const r = c.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; })()", returnByValue: true });
console.log("count:", JSON.stringify(cnt.result.value), "btn was:", btn.result.value.x, btn.result.value.y);
// product modal in place
const card = await send("Runtime.evaluate", { expression: "(() => { const a = document.querySelector('.it-product__title a'); const r = a.getBoundingClientRect(); return { cx: Math.round(r.x + r.width/2), cy: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: card.result.value.cx, y: card.result.value.cy, button: "left", clickCount: 1 }); await sleep(90); }
await sleep(3000);
const st = await send("Runtime.evaluate", { expression: "({path: location.pathname, title: document.title.slice(0,60), modal: !!document.querySelector('.it-dish-modal.show'), menu: !!document.querySelector('.it-menu-sections')})", returnByValue: true });
console.log("modal:", JSON.stringify(st.result.value));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 78 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-modal-inplace.jpg", Buffer.from(shot.data, "base64"));
ws.close();