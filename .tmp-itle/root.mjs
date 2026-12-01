const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const r = await send("Runtime.evaluate", { expression: `(() => {
  const html = document.documentElement;
  const rootKeys = Object.keys(html).filter(k => k.startsWith('__reactContainer') || k.startsWith('__react'));
  const bodyKeys = Object.keys(document.body).filter(k => k.startsWith('__react'));
  return { rootKeys, bodyKeys, nextType: typeof window.next, router: window.next && window.next.router ? 'yes' : 'no', selfScripts: document.scripts.length };
})()`, returnByValue: true });
console.log(JSON.stringify(r.result.value, null, 1));
ws.close();