const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("http://localhost:3100/")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 60000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await sleep(11000);
const info = await send("Runtime.evaluate", { expression: `(() => { const link = Array.from(document.querySelectorAll('.it-nav a')).find(a => a.textContent.trim() === 'Меню'); if (!link) return null; const r = link.getBoundingClientRect(); const el = document.elementFromPoint(Math.round(r.x + r.width/2), Math.round(r.y + r.height/2)); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2), href: link.getAttribute('href'), color: getComputedStyle(link).color, topEl: el?.tagName + '.' + el?.className?.toString().slice(0,40), topHref: el?.closest('a')?.getAttribute('href') }; })()`, returnByValue: true });
console.log("menu link:", JSON.stringify(info.result.value));
if (info.result.value) {
  for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: info.result.value.x, y: info.result.value.y, button: "left", clickCount: 1 }); await sleep(90); }
  await sleep(2500);
  const url = await send("Runtime.evaluate", { expression: "location.pathname", returnByValue: true });
  console.log("after click:", url.result.value);
}
ws.close();