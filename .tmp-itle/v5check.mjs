import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://test.yoo-app.ru/?cb=v5")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map(); const errs = [];
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception?.description||"").slice(0,120)); });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable"); await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(15000);
const info = await send("Runtime.evaluate", { expression: `(() => {
  const days = Array.from(document.querySelectorAll('.mc__day'));
  const cont = document.querySelector('.mc .container')?.getBoundingClientRect();
  const rects = days.map(d => Math.round(d.getBoundingClientRect().width));
  return {
    dayCount: days.length,
    dayTexts: days.map(d => d.innerText.replace(/\\n/g,' ')),
    dayWidths: rects,
    sum: rects.reduce((a,b)=>a+b,0),
    container: cont ? Math.round(cont.width) : null,
    meals: Array.from(document.querySelectorAll('.mc__meal')).map(b => ({t:b.innerText.replace(/\\n/g,' '), closed:b.classList.contains('is-closed')})),
    closedCards: document.querySelectorAll('.mc__card-wrap.is-closed').length,
    cards: document.querySelectorAll('.mc .product').length,
    notice: document.querySelector('.mc__notice')?.innerText,
    today: new Date().toString().slice(0,24)
  };
})()`, returnByValue: true });
console.log(JSON.stringify(info.result.value, null, 1));
console.log("errors:", errs.slice(0,2));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/calendar-v5.jpg", Buffer.from(shot.data, "base64"));
ws.close();