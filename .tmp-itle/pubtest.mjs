const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("http://localhost:3100/?cb=pub1")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout ")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable"); await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(22000);
const st = await send("Runtime.evaluate", { expression: "({ mc: !!document.querySelector('.mc'), title: document.querySelector('.mc__section-title')?.innerText, cards: document.querySelectorAll('.mc__card').length, days: Array.from(document.querySelectorAll('.mc__day')).map(b=>b.innerText.replace('\\n',' ')) })", returnByValue: true });
console.log(JSON.stringify(st.result.value, null, 1));
// click the day with +2 (unpublished) if present and check empty
const click = await send("Runtime.evaluate", { expression: "(() => { const d = new Date(); d.setDate(d.getDate()+2); const key = String(d.getDate()).padStart(2,'0') + '.' + String(d.getMonth()+1).padStart(2,'0'); const btn = Array.from(document.querySelectorAll('.mc__day')).find(b=>b.innerText.includes(key)); if (btn) btn.click(); return key; })()", returnByValue: true });
await sleep(700);
const after = await send("Runtime.evaluate", { expression: "({ empty: document.querySelector('.mc__empty')?.innerText, cards: document.querySelectorAll('.mc__card').length })", returnByValue: true });
console.log("clicked +2:", click.result.value, JSON.stringify(after.result.value));
ws.close();