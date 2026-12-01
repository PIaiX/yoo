import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const url = "https://itle.yoo-app.ru/";
const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 30000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await sleep(10000);
// delivery button + modal
const pos = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-address--mode'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2), text: b.innerText }; })()", returnByValue: true });
console.log("delivery btn:", JSON.stringify(pos.result.value));
const { x, y } = pos.result.value;
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); await sleep(90); }
await sleep(1200);
const modal = await send("Runtime.evaluate", { expression: "({modals: document.querySelectorAll('.modal.show').length, text: (document.querySelector('.modal.show')?.innerText || '').slice(0,120)})", returnByValue: true });
console.log("modal:", JSON.stringify(modal.result.value));
await send("Runtime.evaluate", { expression: "document.querySelector('.modal.show .btn-close')?.click()" });
await sleep(600);
// footer
await send("Runtime.evaluate", { expression: "document.querySelector('.cookie')?.remove(); window.scrollTo(0, document.body.scrollHeight)" });
await sleep(900);
let shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-footer-new.jpg", Buffer.from(shot.data, "base64"));
const leg = await send("Runtime.evaluate", { expression: "({made: document.querySelector('.it-footer__made')?.innerText, socials: document.querySelectorAll('.it-socials').length, buttons: Array.from(document.querySelectorAll('.it-venue-line__actions .it-btn')).map(b=>Math.round(b.getBoundingClientRect().height))})", returnByValue: true });
console.log("footer:", JSON.stringify(leg.result.value));
// mobile header
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await send("Page.navigate", { url: "https://itle.yoo-app.ru/" });
await sleep(9000);
const mh = await send("Runtime.evaluate", { expression: `(() => { const bar = document.querySelector('.it-header__bar').getBoundingClientRect(); const b = document.querySelector('.it-burger--mob').getBoundingClientRect(); return { barRight: Math.round(bar.x + bar.width), burgerRight: Math.round(b.x + b.width), logoMark: getComputedStyle(document.querySelector('.it-header__bar .it-logo__mark')).display, cart: !!document.querySelector('.it-mob-cart') }; })()`, returnByValue: true });
console.log("mobile:", JSON.stringify(mh.result.value));
shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 74, clip: { x: 0, y: 0, width: 390, height: 240, scale: 2 } });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-header-mob.jpg", Buffer.from(shot.data, "base64"));
// venues mobile map
await send("Page.navigate", { url: "https://itle.yoo-app.ru/venues" });
await sleep(9000);
const map = await send("Runtime.evaluate", { expression: "(() => { const f = document.querySelector('.it-address-card__map-frame'); const b = f.getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height), pin: !!document.querySelector('.it-address-card__pin'), pinImg: !!document.querySelector('.it-address-card__pin img') }; })()", returnByValue: true });
console.log("venues:", JSON.stringify(map.result.value));
ws.close();