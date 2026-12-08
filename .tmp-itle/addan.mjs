const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://test.yoo-app.ru/?cb=addan")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map(); const netErrs = [];
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Network.responseReceived" && m.params.response.url.includes("analytics/collect")) { netErrs.push(m.params.response.status); } });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(14000);
const addState = await send("Runtime.evaluate", { expression: `(() => { const cards = Array.from(document.querySelectorAll('.mc__card-wrap')); const target = cards.find(c => c.querySelector('button.btn-primary')); if (!target) return { found: false, cards: cards.length, buttons: cards.map(c=>c.querySelector('button')?.className) }; const b = target.querySelector('button.btn-primary'); b.click(); return { found: true, cls: b.className }; })()`, returnByValue: true });
console.log("add click:", JSON.stringify(addState.result.value));
await sleep(3000);
const modal = await send("Runtime.evaluate", { expression: "({ modal: !!document.querySelector('.product-modal'), addButtons: Array.from(document.querySelectorAll('.product-modal button')).filter(b=>b.innerText.includes('корзину')).length })", returnByValue: true });
console.log("modal:", JSON.stringify(modal.result.value));
if (modal.result.value.modal) {
  await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('.product-modal button')).find(b=>b.innerText.includes('корзину'))?.click()" });
}
await sleep(7000);
console.log("analytics responses:", JSON.stringify(netErrs));
ws.close();