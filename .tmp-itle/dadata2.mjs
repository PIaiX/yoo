const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("test.yoo-app.ru") && p.url.includes("dadata"));
if (!t) { console.log("no tab"); process.exit(1); }
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 30000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const probe = await send("Runtime.evaluate", { expression: `(() => { const els = Array.from(document.querySelectorAll('button, a')).filter(b => b.innerText.includes('адрес')); return els.map(e => ({tag:e.tagName, cls:e.className, text:e.innerText.slice(0,40)})); })()`, returnByValue: true });
console.log("els:", JSON.stringify(probe.result.value));
const click = await send("Runtime.evaluate", { expression: `(() => { const e = Array.from(document.querySelectorAll('button, a')).find(b => b.innerText.includes('Укажите адрес')); if (!e) return 'none'; e.click(); return e.className; })()`, returnByValue: true });
console.log("clicked:", click.result.value);
await sleep(2000);
const after = await send("Runtime.evaluate", { expression: "({ modal: document.querySelectorAll('.modal').length, inputs: Array.from(document.querySelectorAll('input')).map(i=>i.placeholder) })", returnByValue: true });
console.log(JSON.stringify(after.result.value));
ws.close();