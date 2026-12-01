import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const url = "http://localhost:3100/";
const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 25000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await sleep(12000);
const diag = await send("Runtime.evaluate", { expression: `(() => {
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), pos: cs.position, z: cs.zIndex }; };
  return { header: r(document.querySelector('.it-header')), bar: r(document.querySelector('.it-header__bar')), footer: r(document.querySelector('.it-footer')), main: r(document.querySelector('.it-main')), shell: r(document.querySelector('.it-shell')), mega: r(document.querySelector('.it-mega')), drawer: r(document.querySelector('.it-drawer')) };
})()`, returnByValue: true });
console.log("desktop:", JSON.stringify(diag.result.value));
// open menu
const pos = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-burger'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
const { x, y } = pos.result.value;
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); await sleep(80); }
await sleep(700);
const open = await send("Runtime.evaluate", { expression: "(() => { const m = document.querySelector('.it-mega'); const b = m.getBoundingClientRect(); const h = document.querySelector('.it-header').getBoundingClientRect(); return { cls: document.querySelector('.it-header').className, mega: {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)}, headerH: Math.round(h.height), scrimZ: getComputedStyle(document.querySelector('.it-mega__scrim')).zIndex }; })()", returnByValue: true });
console.log("open:", JSON.stringify(open.result.value));
let shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 74 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/fix-desktop-menu.jpg", Buffer.from(shot.data, "base64"));
// click outside (below menu) to close
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: 700, y: 800, button: "left", clickCount: 1 }); await sleep(80); }
await sleep(600);
const closed = await send("Runtime.evaluate", { expression: "({cls: document.querySelector('.it-header').className, h: Math.round(document.querySelector('.it-mega').getBoundingClientRect().height)})", returnByValue: true });
console.log("after outside click:", JSON.stringify(closed.result.value));
ws.close();