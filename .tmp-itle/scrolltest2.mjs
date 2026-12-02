const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("itle.yoo-app.ru") && p.url.endsWith("/"));
if (!t) { console.log("no tab", pages.map(p=>p.url)); process.exit(1); }
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 30000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Runtime.evaluate", { expression: "window.scrollTo(0, 2200)" });
await new Promise(r => setTimeout(r, 400));
console.log("before:", (await send("Runtime.evaluate", { expression: "Math.round(window.scrollY)", returnByValue: true })).result.value);
await send("Runtime.evaluate", { expression: `(() => { const a = Array.from(document.querySelectorAll('.it-nav a')).find(x => x.textContent.trim() === 'Меню'); a.click(); return true; })()`, returnByValue: true });
await new Promise(r => setTimeout(r, 3500));
const after = await send("Runtime.evaluate", { expression: "({ path: location.pathname, y: Math.round(window.scrollY) })", returnByValue: true });
console.log("after:", JSON.stringify(after.result.value));
ws.close();