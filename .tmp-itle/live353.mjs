import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://itle.yoo-app.ru/?cb=101")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 60000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await sleep(11000);
const r = await send("Runtime.evaluate", { expression: `(() => { const c = document.querySelector('body > canvas'); const body = getComputedStyle(document.body).backgroundColor; const shell = getComputedStyle(document.querySelector('.it-shell')).backgroundColor; return { snowZ: c ? getComputedStyle(c).zIndex : null, snowPE: c ? getComputedStyle(c).pointerEvents : null, body, shell }; })()`, returnByValue: true });
console.log("snow:", JSON.stringify(r.result.value));
const shot = await send("Page.captureScreenshot", { format: "png" });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-snow353.png", Buffer.from(shot.data, "base64"));
// modal
const pos = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-address--mode'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: pos.result.value.x, y: pos.result.value.y, button: "left", clickCount: 1 }); await sleep(90); }
await sleep(5000);
const m = await send("Runtime.evaluate", { expression: `(() => { const canvas = document.querySelector('.it-dmodal__map-canvas'); return { filter: canvas ? getComputedStyle(canvas).filter : null, citySelect: !!document.querySelector('.it-dmodal__city select'), cityText: document.querySelector('.it-dmodal__city b')?.innerText, addLink: !!document.querySelector('.it-dmodal__add') }; })()`, returnByValue: true });
console.log("modal:", JSON.stringify(m.result.value));
const shot2 = await send("Page.captureScreenshot", { format: "jpeg", quality: 78 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-modal353.jpg", Buffer.from(shot2.data, "base64"));
ws.close();