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
// mobile
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await sleep(10000);
let shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 70 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/mob2.jpg", Buffer.from(shot.data, "base64"));
const pos = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-burger--mob'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
const { x, y } = pos.result.value;
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); await sleep(90); }
await sleep(800);
const dr = await send("Runtime.evaluate", { expression: "(() => { const d = document.querySelector('.it-drawer'); const b = d.getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height), vw: innerWidth }; })()", returnByValue: true });
console.log("drawer:", JSON.stringify(dr.result.value));
shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 70 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/mob2-menu.jpg", Buffer.from(shot.data, "base64"));
// click on visible scrim area (left edge)
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: 8, y: 500, button: "left", clickCount: 1 }); await sleep(90); }
await sleep(700);
console.log("after outside:", JSON.stringify((await send("Runtime.evaluate", { expression: "document.querySelector('.it-drawer').className", returnByValue: true })).result.value));
ws.close();