import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://test.yoo-app.ru/?cb=finf")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(15000);
await send("Runtime.evaluate", { expression: "document.querySelector('.product-card-mini')?.scrollIntoView({block:'center'})" });
await sleep(1000);
const info = await send("Runtime.evaluate", { expression: `(() => ({
  mini: Array.from(document.querySelectorAll('.product-card-mini > a')).map(a => ({ cls: a.className, bg: (getComputedStyle(a,'::after').backgroundImage||'').slice(0,50) })).slice(0,4),
  productImg: Array.from(document.querySelectorAll('.mc .product .product-img')).map(e => e.className).slice(0,4),
  hat: (getComputedStyle(document.querySelector('.hdr-profile'),'::after').backgroundImage||'').slice(0,60),
  winter: { garland: !!document.querySelector('.winter-garland'), isWinter: document.documentElement.classList.contains('is-winter') }
}))()`, returnByValue: true });
console.log(JSON.stringify(info.result.value, null, 1));
const data = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/frost-final.jpg", Buffer.from(data.data, "base64"));
ws.close();