import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const url = "https://itle.yoo-app.ru/";
const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map(); const exs = [];
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Runtime.exceptionThrown") { exs.push((m.params.exceptionDetails.exception?.description || "").slice(0,160)); } });
const send = (method, params = {}, ms = 40000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await sleep(11000);
console.log("exceptions after load:", exs.length, exs.slice(0,2));
const pos = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-address--mode'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2), label: b.innerText }; })()", returnByValue: true });
console.log("btn:", JSON.stringify(pos.result.value));
if (pos.result.value) for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: pos.result.value.x, y: pos.result.value.y, button: "left", clickCount: 1 }); await sleep(90); }
await sleep(6000);
const st = await send("Runtime.evaluate", { expression: `(() => ({ show: document.querySelectorAll('.modal.show').length, ymaps: !!document.querySelector('ymaps'), pin: !!document.querySelector('.it-dmodal__pin'), tabs: Array.from(document.querySelectorAll('.it-dmodal__tab')).map(b=>b.innerText), items: Array.from(document.querySelectorAll('.it-dmodal__item')).map(b=>b.innerText) }))()`, returnByValue: true });
console.log("modal:", JSON.stringify(st.result.value, null, 1));
console.log("exceptions now:", exs.length, exs.slice(-2));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-dmodal-map2.jpg", Buffer.from(shot.data, "base64"));
// pickup selection test
const item = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelectorAll('.it-dmodal__item')[1]; if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
if (item.result.value) {
  for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: item.result.value.x, y: item.result.value.y, button: "left", clickCount: 1 }); await sleep(90); }
  await sleep(900);
  const lab = await send("Runtime.evaluate", { expression: "document.querySelector('.it-address--mode')?.innerText", returnByValue: true });
  console.log("header label after pickup:", lab.result.value);
}
ws.close();