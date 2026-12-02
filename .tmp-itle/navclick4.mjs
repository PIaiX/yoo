const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("http://localhost:3100/?cb=77")}`, { method: "PUT" });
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
const link = await send("Runtime.evaluate", { expression: `(() => { const a = Array.from(document.querySelectorAll('.it-nav a')).find(x => x.textContent.trim() === 'Меню'); const r = a.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()`, returnByValue: true });
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: link.result.value.x, y: link.result.value.y, button: "left", clickCount: 1 }); await sleep(120); }
await sleep(2500);
const url = await send("Runtime.evaluate", { expression: "location.pathname", returnByValue: true });
console.log("after real click:", url.result.value);
if (url.result.value === "/categories") {
  const active = await send("Runtime.evaluate", { expression: `(() => { const a = Array.from(document.querySelectorAll('.it-nav a')).find(x => x.textContent.trim() === 'Меню'); return { cls: a.className, color: getComputedStyle(a).color }; })()`, returnByValue: true });
  console.log("active state:", JSON.stringify(active.result.value));
}
ws.close();