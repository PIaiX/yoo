import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://itle.yoo-app.ru/categories?cb=31")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 60000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await sleep(12000);
const r = await send("Runtime.evaluate", { expression: `(() => { const b = document.querySelector('.it-product__add'); const s = b.querySelector('svg'); const br = s.getBoundingClientRect(); return { icon: [Math.round(br.width), Math.round(br.height)], btn: Math.round(b.getBoundingClientRect().width), sheets: Array.from(document.styleSheets).map(x=>x.href).filter(Boolean).slice(-1) }; })()`, returnByValue: true });
console.log(JSON.stringify(r.result.value));
// clear cart to test count position
await send("Runtime.evaluate", { expression: "try { localStorage.removeItem('persist:root'); } catch(e) {}" });
await send("Page.reload", { ignoreCache: true });
await sleep(11000);
const btn = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-product__add'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), cx: Math.round(r.x + r.width/2), cy: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
console.log("add:", JSON.stringify(btn.result.value));
if (btn.result.value) {
  for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: btn.result.value.cx, y: btn.result.value.cy, button: "left", clickCount: 1 }); await sleep(90); }
  await sleep(2600);
  const c = await send("Runtime.evaluate", { expression: "(() => { const el = document.querySelector('.it-product__action .countInput'); if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; })()", returnByValue: true });
  console.log("count:", JSON.stringify(c.result.value));
}
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live331.jpg", Buffer.from(shot.data, "base64"));
ws.close();