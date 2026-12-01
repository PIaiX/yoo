import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
let t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100"));
if (!t) { const res = await fetch(`${base}/json/new?${encodeURIComponent("http://localhost:3100/")}`, { method: "PUT" }); t = await res.json(); }
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 30000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: "http://localhost:3100/" });
await sleep(11000);
// open modal
const pos = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-address--mode'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
const { x, y } = pos.result.value;
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); await sleep(90); }
await sleep(1200);
const info = await send("Runtime.evaluate", { expression: `(() => {
  const modal = document.querySelector('.it-dmodal.modal.show') || document.querySelector('.it-dmodal.show') || document.querySelector('.modal.show');
  const tabs = Array.from(document.querySelectorAll('.it-dmodal__tab')).map(b => b.innerText);
  const items = Array.from(document.querySelectorAll('.it-dmodal__item')).map(b => b.innerText.slice(0,60));
  return { modal: !!document.querySelector('.it-dmodal'), tabs, items, text: (modal?.innerText || '').slice(0,200) };
})()`, returnByValue: true });
console.log(JSON.stringify(info.result.value, null, 1));
let shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 78 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/dmodal-delivery.jpg", Buffer.from(shot.data, "base64"));
// switch to pickup tab
const tabPos = await send("Runtime.evaluate", { expression: "(() => { const b = Array.from(document.querySelectorAll('.it-dmodal__tab')).find(x => x.innerText.includes('Самовывоз')); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
if (tabPos.result.value) {
  for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: tabPos.result.value.x, y: tabPos.result.value.y, button: "left", clickCount: 1 }); await sleep(90); }
  await sleep(900);
  const pickup = await send("Runtime.evaluate", { expression: `(() => ({ items: Array.from(document.querySelectorAll('.it-dmodal__item')).map(b => b.innerText.slice(0,80)), delivery: document.querySelector('.it-address--mode')?.innerText }))()`, returnByValue: true });
  console.log("pickup:", JSON.stringify(pickup.result.value));
  shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 78 });
  fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/dmodal-pickup.jpg", Buffer.from(shot.data, "base64"));
}
// mobile drawer CTA height
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send("Page.navigate", { url: "http://localhost:3100/" });
await sleep(9000);
const bp = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-burger--mob'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: bp.result.value.x, y: bp.result.value.y, button: "left", clickCount: 1 }); await sleep(90); }
await sleep(800);
const cta = await send("Runtime.evaluate", { expression: "(() => { const a = document.querySelector('.it-drawer__cta'); const r = a.getBoundingClientRect(); return { h: Math.round(r.height), w: Math.round(r.width), bottom: Math.round(r.y + r.height), vh: innerHeight }; })()", returnByValue: true });
console.log("drawer cta:", JSON.stringify(cta.result.value));
shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 74 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/drawer-cta.jpg", Buffer.from(shot.data, "base64"));
ws.close();