const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://itle.yoo-app.ru/?cb=colorfinal")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map(); const errs=[];
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception?.description||"").slice(0,160)); });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(15000);
const r = await send("Runtime.evaluate", { expression: `(() => {
  const root = getComputedStyle(document.documentElement);
  const btn = document.querySelector('.it-btn--red');
  return { main: root.getPropertyValue('--main-color').trim(), red: root.getPropertyValue('--it-red').trim(), btnBg: btn ? getComputedStyle(btn).backgroundColor : null, products: document.querySelectorAll('.it-product, .product').length };
})()`, returnByValue: true });
console.log("itle colors:", JSON.stringify(r.result.value));
// override like a backend color change pushed at runtime
await send("Runtime.evaluate", { expression: "document.documentElement.style.setProperty('--main-color', '#0066ff'); document.documentElement.style.setProperty('--main-color-btn', '#0066ff');" });
await sleep(200);
console.log("after runtime branding:", JSON.stringify((await send("Runtime.evaluate", { expression: `(() => { const root=getComputedStyle(document.documentElement); const btn=document.querySelector('.it-btn--red'); return { red:root.getPropertyValue('--it-red').trim(), btnBg:btn?getComputedStyle(btn).backgroundColor:null }; })()`, returnByValue: true })).result.value));
console.log("errors:", errs.slice(0,3));
ws.close();