import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const url = "http://localhost:3100/";
const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 40000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await sleep(22000);
const st = await send("Runtime.evaluate", { expression: `(() => ({ ready: document.readyState, url: location.href, title: document.title, header: !!document.querySelector('.it-header'), buttons: document.querySelectorAll('.it-address--mode').length, body: document.body.innerText.slice(0,120) }))()`, returnByValue: true });
console.log(JSON.stringify(st.result.value, null, 1));
if (st.result.value.buttons > 0) {
  const pos = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-address--mode'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
  for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: pos.result.value.x, y: pos.result.value.y, button: "left", clickCount: 1 }); await sleep(90); }
  await sleep(5000);
  const m = await send("Runtime.evaluate", { expression: `(() => { const map = document.querySelector('.it-dmodal__map'); return { dmodal: !!document.querySelector('.it-dmodal'), show: document.querySelectorAll('.modal.show').length, mapH: map ? Math.round(map.getBoundingClientRect().height) : 0, ymaps: !!document.querySelector('ymaps'), tabs: Array.from(document.querySelectorAll('.it-dmodal__tab')).map(b=>b.innerText) }; })()`, returnByValue: true });
  console.log("modal:", JSON.stringify(m.result.value));
  const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
  fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/dmodal-new.jpg", Buffer.from(shot.data, "base64"));
}
ws.close();