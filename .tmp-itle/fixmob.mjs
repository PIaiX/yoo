import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 25000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await send("Page.navigate", { url: "http://localhost:3100/" });
await sleep(12000);
const diag = await send("Runtime.evaluate", { expression: `(() => {
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), pos: cs.position, z: cs.zIndex, disp: cs.display }; };
  const fixed = [];
  document.querySelectorAll('*').forEach(el => { const cs = getComputedStyle(el); if (cs.position === 'fixed') { const b = el.getBoundingClientRect(); fixed.push({ tag: el.tagName, cls: (el.className||'').toString().slice(0,30), w: Math.round(b.width), h: Math.round(b.height), y: Math.round(b.y), z: cs.zIndex }); } });
  return { vw: innerWidth, sw: document.documentElement.scrollWidth, bh: document.body.scrollHeight, header: r(document.querySelector('.it-header')), bar: r(document.querySelector('.it-header__bar')), main: r(document.querySelector('.it-main')), footer: r(document.querySelector('.it-footer')), dock: r(document.querySelector('.it-dock')), drawer: r(document.querySelector('.it-drawer')), mega: r(document.querySelector('.it-mega')), fixed: fixed.filter(f=>f.h>20) };
})()`, returnByValue: true });
console.log(JSON.stringify(diag.result.value, null, 1));
let shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 70 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/fix-mobile.jpg", Buffer.from(shot.data, "base64"));
// open mobile drawer
const pos = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-burger--mob'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
const { x, y } = pos.result.value;
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); await sleep(90); }
await sleep(800);
const dr = await send("Runtime.evaluate", { expression: "(() => { const d = document.querySelector('.it-drawer'); const b = d.getBoundingClientRect(); return { cls: d.className, x: Math.round(b.x), w: Math.round(b.width), h: Math.round(b.height), vh: innerHeight }; })()", returnByValue: true });
console.log("drawer:", JSON.stringify(dr.result.value));
shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 70 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/fix-mobile-menu.jpg", Buffer.from(shot.data, "base64"));
// click outside (left area) to close
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: 40, y: 500, button: "left", clickCount: 1 }); await sleep(90); }
await sleep(700);
const cl = await send("Runtime.evaluate", { expression: "({cls: document.querySelector('.it-drawer').className, scrim: !!document.querySelector('.it-drawer__scrim')})", returnByValue: true });
console.log("after outside:", JSON.stringify(cl.result.value));
ws.close();