const base = "http://127.0.0.1:9333";
async function open(url) {
  const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
  const t = await res.json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
  let id = 0; const pending = new Map();
  ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
  const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await sleep(14000);
  return { ws, send, sleep };
}
// SPA nav scroll reset on default
const A = await open("https://dostapushkin.yoo-app.ru/?cb=navspa");
await A.send("Runtime.evaluate", { expression: "window.scrollTo(0, 2000)" });
await A.sleep(400);
await A.send("Runtime.evaluate", { expression: "(() => { const a=document.querySelector('a[href*=\"/category/\"]'); if (a) { a.click(); return a.getAttribute('href'); } return null; })()", returnByValue: true });
await A.sleep(4000);
console.log("default nav:", JSON.stringify((await A.send("Runtime.evaluate", { expression: "({ path: location.pathname, y: Math.round(window.scrollY), fade: !!document.querySelector('.page-transition') })", returnByValue: true })).result.value));
A.ws.close();
// itle product links probe
const B = await open("https://itle.yoo-app.ru/categories?cb=itlinks");
const info = await B.send("Runtime.evaluate", { expression: "({ productLinks: Array.from(document.querySelectorAll('a[href*=\"/product/\"]')).map(a=>a.getAttribute('href')).slice(0,5), dishCards: document.querySelectorAll('.it-dish, .it-product').length, body: document.body.innerText.slice(0,80) })", returnByValue: true });
console.log("itle links:", JSON.stringify(info.result.value));
B.ws.close();