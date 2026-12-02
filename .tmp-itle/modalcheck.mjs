import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100/categories"));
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
// weights
const w = await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('.it-product__weight')).slice(0,8).map(e=>e.innerText)", returnByValue: true });
console.log("weights:", JSON.stringify(w.result.value));
// open product modal via card click
const card = await send("Runtime.evaluate", { expression: "(() => { const a = document.querySelector('.it-product__title a'); const r = a.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2), href: a.getAttribute('href') }; })()", returnByValue: true });
console.log("card:", JSON.stringify(card.result.value));
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: card.result.value.x, y: card.result.value.y, button: "left", clickCount: 1 }); await sleep(80); }
await sleep(2500);
const st = await send("Runtime.evaluate", { expression: `(() => ({ path: location.pathname, title: document.title, modal: !!document.querySelector('.it-dish-modal.show'), hasMenu: !!document.querySelector('.it-menu-sections'), chips: document.querySelectorAll('.it-menu-nav__chip').length }))()`, returnByValue: true });
console.log("after open:", JSON.stringify(st.result.value));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 78 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/modal-inplace.jpg", Buffer.from(shot.data, "base64"));
// close
const closeBtn = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-dish-modal__close'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
if (closeBtn.result.value) { for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: closeBtn.result.value.x, y: closeBtn.result.value.y, button: "left", clickCount: 1 }); await sleep(80); } }
await sleep(1200);
const closed = await send("Runtime.evaluate", { expression: "({path: location.pathname, modal: !!document.querySelector('.it-dish-modal.show'), title: document.title})", returnByValue: true });
console.log("after close:", JSON.stringify(closed.result.value));
ws.close();