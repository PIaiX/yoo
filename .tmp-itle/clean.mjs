const base = "http://127.0.0.1:9333";
async function tab(url, w=1440, h=1000, mobile=false) {
  const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
  const t = await res.json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
  let id = 0; const pending = new Map();
  ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
  const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile });
  await sleep(14000);
  return { ws, send, sleep };
}
// vo calendar click
const V = await tab("https://vo.yoo-app.ru/?cb=calclean");
const boot = await V.send("Runtime.evaluate", { expression: "({ boot: !!document.querySelector('.boot-skeleton-overlay'), sk: !!document.querySelector('.page-loading'), cards: document.querySelectorAll('.mc__grid .product').length })", returnByValue: true });
console.log("no boot:", JSON.stringify(boot.result.value));
const rect = await V.send("Runtime.evaluate", { expression: "document.querySelector('.mc__grid .product')?.scrollIntoView({block:'center'}); (() => { const el=document.querySelector('.mc__grid .product .title, .mc__grid .product h6'); const r=el?.getBoundingClientRect(); return r?{x:r.x+r.width/2,y:r.y+r.height/2}:null; })()", returnByValue: true });
if (rect.result.value) {
  const {x,y}=rect.result.value;
  await V.send("Input.dispatchMouseEvent",{type:"mousePressed",x,y,button:"left",clickCount:1});
  await V.send("Input.dispatchMouseEvent",{type:"mouseReleased",x,y,button:"left",clickCount:1});
  await V.sleep(2200);
  console.log("modal:", JSON.stringify((await V.send("Runtime.evaluate", { expression: "({ open: !!document.querySelector('.product-modal.show'), title: document.querySelector('.product-modal .modal-body')?.innerText.slice(0,40) })", returnByValue: true })).result.value));
}
V.ws.close();
// brand switch no overlay
const D = await tab("https://dostapushkin.yoo-app.ru/?cb=brandclean");
await D.send("Runtime.evaluate", { expression: "document.querySelector('.hdr-brand')?.click()" });
await D.sleep(700);
await D.send("Runtime.evaluate", { expression: "(() => { const a=Array.from(document.querySelectorAll('.brand-item')).find(x=>x.innerText.includes('KEB HOUSE')); if(a) a.click(); return !!a; })()", returnByValue: true });
await D.sleep(500);
console.log("switch overlay:", JSON.stringify((await D.send("Runtime.evaluate", { expression: "({ overlay: !!document.querySelector('.brand-switch-overlay'), modal: !!document.querySelector('.modal.show'), brand: document.querySelector('.hdr-brand')?.innerText, path: location.pathname })", returnByValue: true })).result.value));
await D.sleep(4000);
console.log("after:", JSON.stringify((await D.send("Runtime.evaluate", { expression: "({ brand: document.querySelector('.hdr-brand')?.innerText, kebab: document.body.innerText.includes('Кебабы и донеры') })", returnByValue: true })).result.value));
D.ws.close();