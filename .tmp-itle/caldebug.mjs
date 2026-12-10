const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://vo.yoo-app.ru/?cb=caldebug")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map(); const errs=[];
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception?.description||"").slice(0,200)); });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(15000);
// scroll & info
const info = await send("Runtime.evaluate", { expression: `(() => { const card=document.querySelector('.mc__grid .product'); card?.scrollIntoView({block:'center'}); const a=card?.querySelector('a'); const r=a?.getBoundingClientRect(); return { card: !!card, a: !!a, rect: r?{x:r.x,y:r.y,w:r.width,h:r.height}:null }; })()`, returnByValue: true });
console.log("info:", JSON.stringify(info.result.value));
await sleep(800);
const el = await send("Runtime.evaluate", { expression: `(() => { const a=document.querySelector('.mc__grid .product a'); const r=a.getBoundingClientRect(); const x=r.x+r.width/2, y=r.y+r.height/2; const e=document.elementFromPoint(x,y); return { x, y, tag: e?.tagName, cls: e?.className, html: e?.outerHTML?.slice(0,120) }; })()`, returnByValue: true });
console.log("element:", JSON.stringify(el.result.value));
// real click with move
if (el.result.value) {
  const {x,y}=el.result.value;
  await send("Input.dispatchMouseEvent",{type:"mouseMoved",x,y});
  await send("Input.dispatchMouseEvent",{type:"mousePressed",x,y,button:"left",clickCount:1});
  await send("Input.dispatchMouseEvent",{type:"mouseReleased",x,y,button:"left",clickCount:1});
  await sleep(2500);
  console.log("after real:", JSON.stringify((await send("Runtime.evaluate", { expression: "({open:!!document.querySelector('.product-modal.show'), body:document.querySelector('.product-modal .modal-body')?.innerText.slice(0,40)})", returnByValue: true })).result.value));
}
// js click
await send("Runtime.evaluate", { expression: "document.querySelector('.mc__grid .product a')?.click()" });
await sleep(2500);
console.log("after js:", JSON.stringify((await send("Runtime.evaluate", { expression: "({open:!!document.querySelector('.product-modal.show'), body:document.querySelector('.product-modal .modal-body')?.innerText.slice(0,40)})", returnByValue: true })).result.value));
console.log("errs:", errs.slice(0,3));
ws.close();