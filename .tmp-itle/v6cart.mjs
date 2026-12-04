import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://test.yoo-app.ru/?cb=v6")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map(); const errs = [];
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception?.description||"").slice(0,140)); });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable"); await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(15000);
await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('.mc__day')).find(b=>b.innerText.includes('07.12'))?.click()" });
await sleep(700);
async function addByMeal(label) {
  await send("Runtime.evaluate", { expression: `(() => { const card = Array.from(document.querySelectorAll('.mc__card-wrap')).find(c => c.querySelector('.mc__badge')?.innerText.includes('${label}')); card?.querySelector('.product button')?.click(); return !!card; })()`, returnByValue: true });
  await sleep(2200);
  const modal = await send("Runtime.evaluate", { expression: "!!document.querySelector('.product-modal')", returnByValue: true });
  if (modal.result.value) {
    await send("Runtime.evaluate", { expression: "(() => { const b = Array.from(document.querySelectorAll('.product-modal button')).find(x => x.innerText.includes('корзину')); if (b) { b.click(); return true; } return false; })()", returnByValue: true });
    await sleep(2000);
  }
  const added = await send("Runtime.evaluate", { expression: "document.querySelector('[class*=cart]')?.innerText?.slice(0,15)", returnByValue: true });
  console.log(label, "modal:", modal.result.value, "cart:", JSON.stringify(added.result.value));
}
await addByMeal('Завтрак');
await addByMeal('Обед');
await send("Page.navigate", { url: "https://test.yoo-app.ru/cart?cb=v6b" });
await sleep(9000);
const cart = await send("Runtime.evaluate", { expression: `(() => ({ groups: Array.from(document.querySelectorAll('.cart-calendar__group')).map(g => ({ head: g.querySelector('.cart-calendar__head')?.innerText.replace(/\\n/g,' '), items: g.querySelectorAll('.cart-item').length })), regular: Array.from(document.querySelectorAll('.cart-item')).filter(i => !i.closest('.cart-calendar')).length }))()`, returnByValue: true });
console.log("cart:", JSON.stringify(cart.result.value, null, 1));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/cart-v6.jpg", Buffer.from(shot.data, "base64"));
console.log("errors:", errs.slice(0,2));
ws.close();