import fs from "node:fs";
const base = "http://127.0.0.1:9333";
async function tab(url) {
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
  await sleep(16000);
  return { ws, send, sleep };
}
// itle product close scroll
const I = await tab("https://itle.yoo-app.ru/categories?cb=closefix");
await I.send("Runtime.evaluate", { expression: "document.querySelector('.it-product')?.scrollIntoView({block:'center'})" });
await I.sleep(600);
const before = await I.send("Runtime.evaluate", { expression: "(() => { const a=document.querySelector('.it-product a[href*=\"/product/\"]'); const r=a?.getBoundingClientRect(); return { y:Math.round(window.scrollY), rect:r?{x:r.x+r.width/2,y:r.y+r.height/2}:null }; })()", returnByValue: true });
console.log("before:", JSON.stringify(before.result.value));
if (before.result.value.rect) {
  const {x,y}=before.result.value.rect;
  await I.send("Input.dispatchMouseEvent",{type:"mouseMoved",x,y});
  await I.send("Input.dispatchMouseEvent",{type:"mousePressed",x,y,button:"left",clickCount:1});
  await I.send("Input.dispatchMouseEvent",{type:"mouseReleased",x,y,button:"left",clickCount:1});
  await I.sleep(2500);
  console.log("open:", JSON.stringify((await I.send("Runtime.evaluate", { expression: "({ y:Math.round(window.scrollY), path:location.pathname, modal:!!document.querySelector('.modal.show') })", returnByValue: true })).result.value));
  // close via Itle modal close
  await I.send("Runtime.evaluate", { expression: "document.querySelector('.it-modal button, .modal .btn-close, .modal button')?.click()" });
  await I.sleep(1200);
  console.log("close:", JSON.stringify((await I.send("Runtime.evaluate", { expression: "({ y:Math.round(window.scrollY), path:location.pathname, modal:!!document.querySelector('.modal.show') })", returnByValue: true })).result.value));
}
I.ws.close();
// hat position on vo
const V = await tab("https://vo.yoo-app.ru/?cb=hatpos");
const hat = await V.send("Runtime.evaluate", { expression: `(() => { const el=document.querySelector('.hdr-profile'); const p=getComputedStyle(el,'::after'); const r=el?.getBoundingClientRect(); return { top:p.top, left:p.left, w:p.width, h:p.height, icon:{x:r?Math.round(r.x):null,y:r?Math.round(r.y):null,w:r?Math.round(r.width):null,h:r?Math.round(r.height):null} }; })()`, returnByValue: true });
console.log("hat:", JSON.stringify(hat.result.value));
const hs = await V.send("Page.captureScreenshot", { format: "jpeg", quality: 90 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/hat-position.jpg", Buffer.from(hs.data, "base64"));
V.ws.close();