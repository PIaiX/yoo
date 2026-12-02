import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("http://localhost:3100/?cb=81")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable"); await send("Network.enable"); await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await sleep(18000);
const snow = await send("Runtime.evaluate", { expression: `(() => { const c = document.querySelector('body > canvas'); const bodyBg = getComputedStyle(document.body).backgroundColor; const shellBg = getComputedStyle(document.querySelector('.it-shell')).backgroundColor; const htmlBg = getComputedStyle(document.documentElement).backgroundColor; return { canvas: !!c, z: c ? c.getAttribute('style')?.match(/z-index[^;]*/)?.[0] : null, bodyBg, shellBg, htmlBg }; })()`, returnByValue: true });
console.log("snow:", JSON.stringify(snow.result.value));
const shot = await send("Page.captureScreenshot", { format: "png" });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/snow-local.png", Buffer.from(shot.data, "base64"));
// modal
const pos = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-address--mode'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: pos.result.value.x, y: pos.result.value.y, button: "left", clickCount: 1 }); await sleep(90); }
await sleep(5000);
const modal = await send("Runtime.evaluate", { expression: `(() => { const canvas = document.querySelector('.it-dmodal__map-canvas'); const filter = canvas ? getComputedStyle(canvas).filter : null; const add = document.querySelector('.it-dmodal__add'); const citySelect = document.querySelector('.it-dmodal__city select'); const cityText = document.querySelector('.it-dmodal__city b'); const items = document.querySelectorAll('.it-dmodal__item').length; return { filter, addLink: !!add, citySelect: !!citySelect, cityText: cityText?.innerText, items }; })()`, returnByValue: true });
console.log("modal:", JSON.stringify(modal.result.value));
const shot2 = await send("Page.captureScreenshot", { format: "jpeg", quality: 78 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/modal-light.jpg", Buffer.from(shot2.data, "base64"));
ws.close();