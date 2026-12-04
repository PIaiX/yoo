import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://test.yoo-app.ru/cart?cb=clr3")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 60000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await sleep(8000);
// clear if any
await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim() === 'Очистить')?.click()" });
await sleep(700);
await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('.modal button')).find(b => b.innerText.trim() === 'Очистить')?.click()" });
await sleep(2500);
// go home / Monday
await send("Page.navigate", { url: "https://test.yoo-app.ru/?cb=id1" });
await sleep(10000);
await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('.mc__day')).find(b=>b.innerText.includes('07.12'))?.click()" });
await sleep(800);
for (const label of ['Завтрак', 'Обед']) {
  await send("Runtime.evaluate", { expression: `(() => { const card = Array.from(document.querySelectorAll('.mc__card-wrap')).find(c => c.querySelector('.mc__badge')?.innerText.includes('${label}')); card?.querySelector('.product button')?.click(); return true; })()` });
  await sleep(3500);
}
await send("Page.navigate", { url: "https://test.yoo-app.ru/cart?cb=id2" });
await sleep(9000);
const cart = await send("Runtime.evaluate", { expression: `(() => ({ groups: Array.from(document.querySelectorAll('.cart-calendar__group')).map(g => ({ head: g.querySelector('.cart-calendar__head')?.innerText.replace(/\\n/g,' '), items: g.querySelectorAll('.cart-item').length, titles: Array.from(g.querySelectorAll('.cart-item h6')).map(h=>h.innerText.trim()) })), total: document.querySelectorAll('.cart-item').length }))()`, returnByValue: true });
console.log(JSON.stringify(cart.result.value, null, 1));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/cart-groups.jpg", Buffer.from(shot.data, "base64"));
ws.close();