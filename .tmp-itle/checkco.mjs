const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://test.yoo-app.ru/checkout?cb=co1")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 60000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await sleep(9000);
const co = await send("Runtime.evaluate", { expression: "({ url: location.pathname, login: document.body.innerText.includes('Войдите'), days: document.querySelectorAll('.cal-day').length, meals: document.querySelectorAll('.cal-meal').length, order: document.body.innerText.includes('Ваш заказ') })", returnByValue: true });
console.log("checkout:", JSON.stringify(co.result.value));
// home days
await send("Page.navigate", { url: "https://test.yoo-app.ru/?cb=days9" });
await sleep(9000);
const days = await send("Runtime.evaluate", { expression: "({ texts: Array.from(document.querySelectorAll('.mc__day')).map(d=>d.innerText.replace(/\\n/g,' ')), heights: Array.from(document.querySelectorAll('.mc__day')).map(d=>Math.round(d.getBoundingClientRect().height)) })", returnByValue: true });
console.log("days:", JSON.stringify(days.result.value));
ws.close();