import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://test.yoo-app.ru/cart?cb=cal9")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 60000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
await sleep(9000);
const cart = await send("Runtime.evaluate", { expression: `(() => ({
  days: Array.from(document.querySelectorAll('.cal-day')).map(d => ({ head: d.querySelector('.cal-day__head')?.innerText, meals: Array.from(d.querySelectorAll('.cal-meal__head')).map(m => m.innerText.replace(/\\n/g,' ')), items: d.querySelectorAll('.cart-item').length })),
  comment: document.body.innerText.includes('Календарь:'),
  removeComment: document.body.innerText.includes('Удалить комментарий'),
  total: document.querySelectorAll('.cart-item').length
}))()`, returnByValue: true });
console.log(JSON.stringify(cart.result.value, null, 1));
// dadata fetch from page origin
const dd = await send("Runtime.evaluate", { expression: `(async () => { try { const r = await fetch('https://suggestions.dadata.ru/suggestions/api/4_1/rs/suggest/address', { method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json','Authorization':'Token 4d27eca79bad502b4b7c7691d0bdf9116618806a'}, body: JSON.stringify({query:'Меридианная',count:3}) }); const j = await r.json(); return { status: r.status, count: j?.suggestions?.length ?? 0, first: j?.suggestions?.[0]?.value }; } catch (e) { return { error: String(e) }; } })()`, returnByValue: true, awaitPromise: true });
console.log("dadata:", JSON.stringify(dd.result.value));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/cart-day-group.jpg", Buffer.from(shot.data, "base64"));
ws.close();