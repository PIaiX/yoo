const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://vo.yoo-app.ru/?cb=realclick")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await sleep(16000);
await send("Runtime.evaluate", { expression: "document.querySelector('.mc__grid .product')?.scrollIntoView({block:'center'})" });
await sleep(700);
const rect = await send("Runtime.evaluate", { expression: "(() => { const el=document.querySelector('.mc__grid .product .title, .mc__grid .product h6'); const r=el?.getBoundingClientRect(); return r?{x:r.x+r.width/2,y:r.y+r.height/2,text:el.innerText}:null; })()", returnByValue: true });
console.log("rect:", JSON.stringify(rect.result.value));
if (rect.result.value) {
  const {x,y} = rect.result.value;
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
  await sleep(2500);
  console.log("modal:", JSON.stringify((await send("Runtime.evaluate", { expression: "({ modal: !!document.querySelector('.product-modal.show'), text: document.querySelector('.product-modal .modal-body')?.innerText.slice(0,80) })", returnByValue: true })).result.value));
}
ws.close();