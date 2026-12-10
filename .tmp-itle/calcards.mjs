const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://vo.yoo-app.ru/?cb=calcards")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map(); const errs = [];
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception?.description||"").slice(0,200)); });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await sleep(16000);
for (let i = 0; i < 3; i++) {
  const info = await send("Runtime.evaluate", { expression: `(() => { const cards=document.querySelectorAll('.mc__grid .product'); const p=cards[${i}]; return { count: cards.length, title: p?.innerText?.split('\\n')[0], closed: p?.closest('.mc__card-wrap')?.classList.contains('is-closed') }; })()`, returnByValue: true });
  console.log("card", i, JSON.stringify(info.result.value));
  if (!info.result.value?.title) continue;
  await send("Runtime.evaluate", { expression: `(() => { const cards=document.querySelectorAll('.mc__grid .product'); cards[${i}]?.querySelector('a')?.click(); })()` });
  await sleep(2200);
  const state = await send("Runtime.evaluate", { expression: "({ modal: !!document.querySelector('.product-modal.show'), title: document.querySelector('.product-modal .modal-body h1, .product-modal .modal-body h2, .product-modal .modal-body h5')?.innerText.slice(0,40) })", returnByValue: true });
  console.log("open", i, JSON.stringify(state.result.value));
  await send("Runtime.evaluate", { expression: "document.querySelector('.product-modal .btn-close, .product-modal button.btn-close')?.click()" });
  await sleep(700);
}
console.log("errors:", errs.slice(0,4));
ws.close();