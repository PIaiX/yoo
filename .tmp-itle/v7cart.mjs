import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://test.yoo-app.ru/cart?cb=clr2")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 60000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await sleep(8000);
await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim() === 'Очистить')?.click()" });
await sleep(700);
await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('.modal button')).find(b => b.innerText.trim() === 'Очистить')?.click()" });
await sleep(2500);
const afterClear = await send("Runtime.evaluate", { expression: "({ items: document.querySelectorAll('.cart-item').length, empty: document.body.innerText.includes('Корзина пуст') || document.body.innerText.includes('пуста') })", returnByValue: true });
console.log("cleared:", JSON.stringify(afterClear.result.value));
// goto home
await send("Page.navigate", { url: "https://test.yoo-app.ru/?cb=add1" });
await sleep(10000);
await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('.mc__day')).find(b=>b.innerText.includes('07.12'))?.click()" });
await sleep(800);
const states = await send("Runtime.evaluate", { expression: `Array.from(document.querySelectorAll('.mc__card-wrap')).map(c => ({ badge: c.querySelector('.mc__badge')?.innerText.replace(/\\n/g,' '), state: c.querySelector('.countInput') ? 'count' : (c.querySelector('button') ? 'add' : 'none') }))`, returnByValue: true });
console.log("states after clear:", JSON.stringify(states.result.value));
// click add buttons for breakfast and lunch (first card each)
const add = await send("Runtime.evaluate", { expression: `(() => {
  const cards = Array.from(document.querySelectorAll('.mc__card-wrap'));
  const out = [];
  for (const label of ['Завтрак', 'Обед']) {
    const card = cards.find(c => c.querySelector('.mc__badge')?.innerText.includes(label));
    const b = card?.querySelector('.product button');
    if (b) { b.click(); out.push(label); }
  }
  return out;
})()`, returnByValue: true });
console.log("clicked:", JSON.stringify(add.result.value));
await sleep(2500);
const modal = await send("Runtime.evaluate", { expression: "({ modal: !!document.querySelector('.product-modal'), btn: Array.from(document.querySelectorAll('.product-modal button')).map(b=>b.innerText.trim()).filter(Boolean) })", returnByValue: true });
console.log("modal:", JSON.stringify(modal.result.value));
if (modal.result.value.modal) {
  await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('.product-modal button')).find(b => b.innerText.includes('корзину'))?.click()" });
  await sleep(2000);
  await send("Runtime.evaluate", { expression: "document.querySelector('.product-modal .btn-close, .product-modal .close')?.click()" });
  await sleep(800);
}
await send("Page.navigate", { url: "https://test.yoo-app.ru/cart?cb=add2" });
await sleep(9000);
const cart = await send("Runtime.evaluate", { expression: `(() => ({ groups: Array.from(document.querySelectorAll('.cart-calendar__group')).map(g => ({ head: g.querySelector('.cart-calendar__head')?.innerText.replace(/\\n/g,' '), items: g.querySelectorAll('.cart-item').length })), regular: Array.from(document.querySelectorAll('.cart-item')).filter(i => !i.closest('.cart-calendar')).length, total: document.querySelectorAll('.cart-item').length }))()`, returnByValue: true });
console.log("cart:", JSON.stringify(cart.result.value, null, 1));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/cart-final.jpg", Buffer.from(shot.data, "base64"));
ws.close();