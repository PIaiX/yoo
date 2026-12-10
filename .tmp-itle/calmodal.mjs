const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://vo.yoo-app.ru/?cb=calmodal")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map(); const errs = []; const logs = [];
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text||"").slice(0,300)); else if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") logs.push(m.params.args.map(a=>a.value||a.description).join(" ").slice(0,250)); });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(16000);
const info = await send("Runtime.evaluate", { expression: `(() => ({
  cal: !!document.querySelector('.mc'),
  cards: document.querySelectorAll('.mc__grid .product').length,
  cardsAll: document.querySelectorAll('.product').length,
  hostState: !!document.querySelector('.product-modal'),
  firstTitle: document.querySelector('.mc__grid .product .title, .mc__grid .product h6')?.innerText
}))()`, returnByValue: true });
console.log("calendar:", JSON.stringify(info.result.value));
// click first product image/title
const clicked = await send("Runtime.evaluate", { expression: `(() => { const p=document.querySelector('.mc__grid .product'); if(!p) return false; const a=p.querySelector('a'); if(!a) return false; a.click(); return true; })()`, returnByValue: true });
console.log("clicked:", clicked.result.value);
await sleep(3500);
const after = await send("Runtime.evaluate", { expression: `(() => ({
  modal: !!document.querySelector('.product-modal.show, .product-modal'),
  modalText: document.querySelector('.product-modal .modal-body')?.innerText?.slice(0,120),
  loader: !!document.querySelector('.product-modal .loader, .product-modal svg'),
  bodyClass: document.querySelector('.product-modal')?.className
}))()`, returnByValue: true });
console.log("after:", JSON.stringify(after.result.value));
console.log("errors:", errs.slice(0,5)); console.log("logs:", logs.slice(0,5));
ws.close();