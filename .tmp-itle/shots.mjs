import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://test.yoo-app.ru/?cb=shot")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 60000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
await sleep(15000);
// dismiss city + cookie
await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('button')).find(b=>b.innerText.trim()==='Да')?.click()" });
await sleep(600);
await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('button')).find(b=>b.innerText.trim()==='Принять')?.click()" });
await sleep(1200);
// scroll to calendar
await send("Runtime.evaluate", { expression: "document.querySelector('.mc')?.scrollIntoView({block:'start'})" });
await sleep(1200);
const rect = await send("Runtime.evaluate", { expression: "(() => { const r = document.querySelector('.mc').getBoundingClientRect(); return { y: Math.round(r.y), h: Math.min(900, Math.round(r.height)) }; })()", returnByValue: true });
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 84, clip: { x: 0, y: Math.max(0, rect.result.value.y), width: 1440, height: Math.min(1000, rect.result.value.h), scale: 1 } });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/calendar-days.jpg", Buffer.from(shot.data, "base64"));
// cart
await send("Page.navigate", { url: "https://test.yoo-app.ru/cart" });
await sleep(9000);
await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('button')).find(b=>b.innerText.trim()==='Принять')?.click()" });
await sleep(800);
const cartShot = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/cart-desktop.jpg", Buffer.from(cartShot.data, "base64"));
ws.close();