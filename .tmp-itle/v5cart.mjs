import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://test.yoo-app.ru/?cb=v5b")}`, { method: "PUT" });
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
const info = await send("Runtime.evaluate", { expression: `(() => ({ title: document.querySelector('.mc__section-title')?.innerText, meals: Array.from(document.querySelectorAll('.mc__meal')).map(b => ({t:b.innerText.replace(/\\n/g,' '), closed:b.classList.contains('is-closed')})), closedCards: document.querySelectorAll('.mc__card-wrap.is-closed').length, closedTags: Array.from(document.querySelectorAll('.mc__closed-tag')).map(e=>e.innerText), notice: document.querySelector('.mc__notice')?.innerText }))()`, returnByValue: true });
console.log("today:", JSON.stringify(info.result.value, null, 1));
// switch to tomorrow
await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('.mc__day')).find(b=>b.innerText.includes('ЗАВТРА'))?.click()" });
await sleep(800);
const tom = await send("Runtime.evaluate", { expression: "({ title: document.querySelector('.mc__section-title')?.innerText, closed: document.querySelectorAll('.mc__card-wrap.is-closed').length, cards: document.querySelectorAll('.mc .product').length })", returnByValue: true });
console.log("tomorrow:", JSON.stringify(tom.result.value));
// add one breakfast and one lunch card
const add = await send("Runtime.evaluate", { expression: `(() => {
  const cards = Array.from(document.querySelectorAll('.mc__card-wrap'));
  const pick = (label) => cards.find(c => c.querySelector('.mc__badge')?.innerText.includes(label));
  const clicked = [];
  for (const label of ['Завтрак', 'Обед']) {
    const card = pick(label);
    const btn = card?.querySelector('.product button');
    if (btn) { btn.click(); clicked.push(label); }
  }
  return clicked;
})()`, returnByValue: true });
console.log("added:", JSON.stringify(add.result.value));
await sleep(1800);
const cartBadge = await send("Runtime.evaluate", { expression: "document.querySelector('[class*=cart]')?.innerText?.slice(0,20) || document.body.innerText.match(/Корзина/) ? 'cart present' : 'no'", returnByValue: true });
console.log("cart:", cartBadge.result.value);
// go to cart
await send("Page.navigate", { url: "https://test.yoo-app.ru/cart?cb=v5c" });
await sleep(9000);
const cart = await send("Runtime.evaluate", { expression: `(() => ({ groups: Array.from(document.querySelectorAll('.cart-calendar__group')).map(g => ({ head: g.querySelector('.cart-calendar__head')?.innerText.replace(/\\n/g,' '), items: g.querySelectorAll('.cart-item').length })), title: document.querySelector('.cart-calendar__title')?.innerText, regular: document.querySelectorAll('.cart-item').length }))()`, returnByValue: true });
console.log("cart page:", JSON.stringify(cart.result.value, null, 1));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/cart-calendar.jpg", Buffer.from(shot.data, "base64"));
console.log("errors:", errs.slice(0,3));
ws.close();