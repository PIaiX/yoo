import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("test.yoo-app.ru"));
if (!t) { console.log("no tab"); process.exit(1); }
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 30000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const r = await send("Runtime.evaluate", { expression: `(() => { const h = document.querySelector('.mc__head'); const t = document.querySelector('.mc__title'); const e = document.querySelector('.mc__eyebrow'); return { head: h?.innerText, title: t?.innerText, eyebrow: e?.innerText, headRect: h ? [Math.round(h.getBoundingClientRect().x), Math.round(h.getBoundingClientRect().y), Math.round(h.getBoundingClientRect().width)] : null, mcTop: Math.round(document.querySelector('.mc').getBoundingClientRect().top), prev: document.querySelector('.mc').previousElementSibling?.className }; })()`, returnByValue: true });
console.log(JSON.stringify(r.result.value, null, 1));
// click a card image -> modal
const click = await send("Runtime.evaluate", { expression: `(() => { const a = document.querySelector('.mc .product a'); if (!a) return 'no a'; a.click(); return 'clicked'; })()`, returnByValue: true });
console.log("card click:", click.result.value);
await sleep(2500);
const modal = await send("Runtime.evaluate", { expression: "({ modal: !!document.querySelector('.product-modal, .modal.show'), path: location.pathname })", returnByValue: true });
console.log("modal:", JSON.stringify(modal.result.value));
// close modal
await send("Runtime.evaluate", { expression: "document.querySelector('.product-modal .btn-close, .product-modal .close, .modal .btn-close')?.click()" });
await sleep(800);
// meal filter
const before = await send("Runtime.evaluate", { expression: "document.querySelectorAll('.mc .product').length", returnByValue: true });
await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('.mc__meal')).find(b=>b.innerText.startsWith('Завтрак'))?.click()" });
await sleep(700);
const after = await send("Runtime.evaluate", { expression: "({ cards: document.querySelectorAll('.mc .product').length, title: document.querySelector('.mc__section-title')?.innerText })", returnByValue: true });
console.log("meal filter:", before.result.value, "->", JSON.stringify(after.result.value));
// mobile screenshot
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 900, deviceScaleFactor: 1, mobile: true });
await sleep(1200);
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/calendar-mobile.jpg", Buffer.from(shot.data, "base64"));
ws.close();