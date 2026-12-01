import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 30000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
// legal row
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: "http://localhost:3100/" });
await sleep(10000);
const legal = await send("Runtime.evaluate", { expression: `(() => { const el = document.querySelector('.it-footer__made'); if (!el) return null; const b = el.getBoundingClientRect(); return { text: el.innerText, x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), svg: !!el.querySelector('svg') }; })()`, returnByValue: true });
console.log("made:", JSON.stringify(legal.result.value));
await send("Runtime.evaluate", { expression: "window.scrollTo(0, document.body.scrollHeight)" });
await sleep(800);
let shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 76 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/new-footer2.jpg", Buffer.from(shot.data, "base64"));
// mobile header
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await send("Page.navigate", { url: "http://localhost:3100/" });
await sleep(10000);
const mh = await send("Runtime.evaluate", { expression: `(() => { const bar = document.querySelector('.it-header__bar'); const burger = document.querySelector('.it-burger--mob'); const b = burger.getBoundingClientRect(); const barR = bar.getBoundingClientRect(); return { barRight: Math.round(barR.x + barR.width), burgerRight: Math.round(b.x + b.width), burgerX: Math.round(b.x), logoMark: getComputedStyle(document.querySelector('.it-header__bar .it-logo__mark')).display, logoHalal: getComputedStyle(document.querySelector('.it-header__bar .it-logo__halal')).display, cart: !!document.querySelector('.it-mob-cart') }; })()`, returnByValue: true });
console.log("mobile header:", JSON.stringify(mh.result.value));
shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 74, clip: { x: 0, y: 0, width: 390, height: 260, scale: 2 } });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/new-header-mob.jpg", Buffer.from(shot.data, "base64"));
// venues iframe quality
await send("Page.navigate", { url: "http://localhost:3100/venues" });
await sleep(9000);
const map = await send("Runtime.evaluate", { expression: `(() => { const f = document.querySelector('.it-address-card__map-frame'); if (!f) return null; const b = f.getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height), src: f.src.slice(0,100) }; })()`, returnByValue: true });
console.log("map:", JSON.stringify(map.result.value));
shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 76 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/new-venues.jpg", Buffer.from(shot.data, "base64"));
ws.close();