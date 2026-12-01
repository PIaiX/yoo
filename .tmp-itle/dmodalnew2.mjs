import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const url = "http://localhost:3100/";
const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map(); const exs = [];
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Runtime.exceptionThrown") exs.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || "").slice(0,200)); });
const send = (method, params = {}, ms = 30000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await sleep(12000);
const btn = await send("Runtime.evaluate", { expression: "(() => { const all = Array.from(document.querySelectorAll('.it-address--mode')); return all.map(b => { const r = b.getBoundingClientRect(); const h = (() => { let e = b; while (e) { if (e.hidden) return true; e = e.parentElement; } return false; })(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), hidden: h }; }); })()", returnByValue: true });
console.log("buttons:", JSON.stringify(btn.result.value));
const visible = (btn.result.value || []).find(b => b.w > 0);
if (visible) {
  for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: visible.x + Math.round(visible.w/2), y: visible.y + 20, button: "left", clickCount: 1 }); await sleep(90); }
}
await sleep(4000);
const st = await send("Runtime.evaluate", { expression: `(() => {
  const d = document.querySelector('.it-dmodal');
  const map = document.querySelector('.it-dmodal__map');
  return { dmodal: !!d, show: document.querySelectorAll('.modal.show').length, mapH: map ? Math.round(map.getBoundingClientRect().height) : 0, ymaps: !!document.querySelector('ymaps'), tabs: Array.from(document.querySelectorAll('.it-dmodal__tab')).map(b=>b.innerText) };
})()`, returnByValue: true });
console.log("modal:", JSON.stringify(st.result.value));
console.log("exceptions:", exs.slice(0,3));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/dmodal-new.jpg", Buffer.from(shot.data, "base64"));
ws.close();