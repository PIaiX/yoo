const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://dostapushkin.yoo-app.ru/categories?cb=navspa2")}`, { method: "PUT" });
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
await send("Runtime.evaluate", { expression: "window.scrollTo(0, 1200)" });
await sleep(500);
const link = await send("Runtime.evaluate", { expression: "(() => { const a=document.querySelector('a[href*=\"/category/\"]'); if(!a) return null; return { href:a.getAttribute('href'), text:a.innerText } })()", returnByValue: true });
console.log("link:", JSON.stringify(link.result.value));
if (link.result.value) {
  await send("Runtime.evaluate", { expression: "document.querySelector('a[href*=\"/category/\"]').click()" });
  await sleep(3000);
  console.log("after:", JSON.stringify((await send("Runtime.evaluate", { expression: "({ path: location.pathname, y: Math.round(window.scrollY), fade: !!document.querySelector('.page-transition') })", returnByValue: true })).result.value));
}
ws.close();