const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://itle.yoo-app.ru/?cb=scrollprod")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(16000);
await send("Runtime.evaluate", { expression: "document.querySelector('.it-dish')?.scrollIntoView({block:'center'})" });
await sleep(700);
const before = await send("Runtime.evaluate", { expression: "(() => { const a=document.querySelector('.it-dish a[href*=\"/product/\"]'); const r=a?.getBoundingClientRect(); return { y: Math.round(window.scrollY), href:a?.getAttribute('href'), rect:r?{x:r.x+r.width/2,y:r.y+r.height/2}:null, count:document.querySelectorAll('.it-dish').length }; })()", returnByValue: true });
console.log("before:", JSON.stringify(before.result.value));
if (before.result.value.rect) {
  const {x,y}=before.result.value.rect;
  await send("Input.dispatchMouseEvent",{type:"mouseMoved",x,y});
  await send("Input.dispatchMouseEvent",{type:"mousePressed",x,y,button:"left",clickCount:1});
  await send("Input.dispatchMouseEvent",{type:"mouseReleased",x,y,button:"left",clickCount:1});
  await sleep(3500);
  console.log("after open:", JSON.stringify((await send("Runtime.evaluate", { expression: "({ y: Math.round(window.scrollY), path: location.pathname, modal: !!document.querySelector('.it-modal, .modal.show, .it-product-modal') })", returnByValue: true })).result.value));
  // close via close button
  await send("Runtime.evaluate", { expression: "document.querySelector('.it-modal__close, .it-modal .it-close, .modal .btn-close, .modal button[aria-label=\"Close\"]')?.click()" });
  await sleep(1500);
  console.log("after close:", JSON.stringify((await send("Runtime.evaluate", { expression: "({ y: Math.round(window.scrollY), path: location.pathname, modal: !!document.querySelector('.modal.show') })", returnByValue: true })).result.value));
}
ws.close();