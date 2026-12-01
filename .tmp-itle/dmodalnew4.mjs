import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 40000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: "http://localhost:3100/" });
await sleep(12000);
const pos = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-address--mode'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
if (pos.result.value.x) {
  for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: pos.result.value.x, y: pos.result.value.y, button: "left", clickCount: 1 }); await sleep(90); }
}
await sleep(5000);
const st = await send("Runtime.evaluate", { expression: `(() => { const pin = document.querySelector('.it-dmodal__pin'); const canvas = document.querySelector('.it-dmodal__map-canvas'); return { show: document.querySelectorAll('.modal.show').length, ymaps: !!document.querySelector('ymaps'), pin: pin ? Math.round(pin.getBoundingClientRect().width) : 0, canvas: !!canvas, close: !!document.querySelector('.it-dmodal__close') }; })()`, returnByValue: true });
console.log(JSON.stringify(st.result.value));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/dmodal-new2.jpg", Buffer.from(shot.data, "base64"));
ws.close();