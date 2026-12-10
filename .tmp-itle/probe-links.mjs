const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://dostapushkin.yoo-app.ru/?cb=linksprobe")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 60000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(14000);
const r = await send("Runtime.evaluate", { expression: `(() => ({
  productLinks: Array.from(document.querySelectorAll('a[href*="/product/"]')).map(a => ({ href: a.getAttribute('href'), cls: a.className, parent: a.parentElement?.className })).slice(0,10),
  miniCards: document.querySelectorAll('.product-card-mini').length,
  products: document.querySelectorAll('.product').length,
  bodyH: document.body.scrollHeight
}))()`, returnByValue: true });
console.log(JSON.stringify(r.result.value, null, 1));
ws.close();