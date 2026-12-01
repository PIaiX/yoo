import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const url = "https://itle.yoo-app.ru/";
const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 25000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await sleep(11000);
const diag = await send("Runtime.evaluate", { expression: `(() => {
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), pos: getComputedStyle(el).position, z: getComputedStyle(el).zIndex }; };
  const fixed = [];
  document.querySelectorAll('*').forEach(el => { const cs = getComputedStyle(el); if (cs.position === 'fixed') { const b = el.getBoundingClientRect(); if (b.width > 100 && b.height > 40) fixed.push({ tag: el.tagName, cls: (el.className||'').toString().slice(0,26), w: Math.round(b.width), h: Math.round(b.height), y: Math.round(b.y), z: cs.zIndex }); } });
  return { vw: innerWidth, sw: document.documentElement.scrollWidth, bh: document.body.scrollHeight, header: r(document.querySelector('.it-header')), footer: r(document.querySelector('.it-footer')), dock: r(document.querySelector('.it-dock')), drawer: r(document.querySelector('.it-drawer')), fixed };
})()`, returnByValue: true });
console.log(JSON.stringify(diag.result.value, null, 1));
let shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 70 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-mob2.jpg", Buffer.from(shot.data, "base64"));
// open drawer
const pos = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-burger--mob'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
const { x, y } = pos.result.value;
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); await sleep(90); }
await sleep(800);
console.log("drawer:", JSON.stringify((await send("Runtime.evaluate", { expression: "(() => { const d = document.querySelector('.it-drawer'); const b = d.getBoundingClientRect(); return { cls: d.className, w: Math.round(b.width), h: Math.round(b.height) }; })()", returnByValue: true })).result.value));
shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 70 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-mob2-menu.jpg", Buffer.from(shot.data, "base64"));
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: 8, y: 500, button: "left", clickCount: 1 }); await sleep(90); }
await sleep(700);
console.log("closed:", JSON.stringify((await send("Runtime.evaluate", { expression: "document.querySelector('.it-drawer').className", returnByValue: true })).result.value));
ws.close();