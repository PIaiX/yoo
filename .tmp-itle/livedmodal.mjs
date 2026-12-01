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
const pos = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-address--mode'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2), label: b.innerText }; })()", returnByValue: true });
console.log("btn:", JSON.stringify(pos.result.value));
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: pos.result.value.x, y: pos.result.value.y, button: "left", clickCount: 1 }); await sleep(90); }
await sleep(1200);
const tabs = await send("Runtime.evaluate", { expression: "({tabs: Array.from(document.querySelectorAll('.it-dmodal__tab')).map(b=>b.innerText), items: Array.from(document.querySelectorAll('.it-dmodal__item')).map(b=>b.innerText.slice(0,50))})", returnByValue: true });
console.log("modal:", JSON.stringify(tabs.result.value));
let shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 78 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-dmodal.jpg", Buffer.from(shot.data, "base64"));
// pickup
const tab = await send("Runtime.evaluate", { expression: "(() => { const b = Array.from(document.querySelectorAll('.it-dmodal__tab')).find(x => x.innerText.includes('Самовывоз')); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: tab.result.value.x, y: tab.result.value.y, button: "left", clickCount: 1 }); await sleep(90); }
await sleep(800);
const items = await send("Runtime.evaluate", { expression: "({items: Array.from(document.querySelectorAll('.it-dmodal__item')).map(b=>b.innerText), foot: document.querySelector('.it-dmodal__time')?.innerText})", returnByValue: true });
console.log("pickup:", JSON.stringify(items.result.value));
shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 78 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-dmodal-pickup.jpg", Buffer.from(shot.data, "base64"));
ws.close();