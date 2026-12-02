import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 60000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: "http://localhost:3100/categories" });
await sleep(14000);
const w = await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('.it-product__weight')).slice(0,10).map(e=>e.innerText)", returnByValue: true });
console.log("weights:", JSON.stringify(w.result.value));
// find a product with weight 570.001 or 200.996
const target = await send("Runtime.evaluate", { expression: `(() => { const items = Array.from(document.querySelectorAll('.it-product')); const el = items.find(i => /570|200/.test(i.innerText)); if (!el) return null; el.scrollIntoView({block:'center'}); const r = el.getBoundingClientRect(); return { y: Math.round(r.y), text: el.innerText.slice(0,60) }; })()`, returnByValue: true });
console.log("target:", JSON.stringify(target.result.value));
// add-to-cart position test on the first product: record button rect, click, wait, record countInput rect
await send("Page.navigate", { url: "http://localhost:3100/categories" });
await sleep(12000);
const btn = await send("Runtime.evaluate", { expression: `(() => { const b = document.querySelector('.it-product__add'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), cx: Math.round(r.x + r.width/2), cy: Math.round(r.y + r.height/2) }; })()`, returnByValue: true });
console.log("add btn:", JSON.stringify(btn.result.value));
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: btn.result.value.cx, y: btn.result.value.cy, button: "left", clickCount: 1 }); await sleep(90); }
await sleep(3000);
const cnt = await send("Runtime.evaluate", { expression: `(() => { const c = document.querySelector('.it-product__action .countInput'); if (!c) return { found: false }; const r = c.getBoundingClientRect(); const b = document.querySelector('.it-product__add'); return { found: true, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), stillBtn: !!b }; })()`, returnByValue: true });
console.log("count:", JSON.stringify(cnt.result.value));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 78 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/count-inplace.jpg", Buffer.from(shot.data, "base64"));
ws.close();