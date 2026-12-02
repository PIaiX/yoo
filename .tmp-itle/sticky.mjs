const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100/categories"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 30000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const r = await send("Runtime.evaluate", { expression: `(() => {
  let el = document.querySelector('.it-menu-nav');
  const out = [];
  while (el && el !== document.body) {
    const cs = getComputedStyle(el);
    out.push({ tag: el.tagName + '.' + (el.className || '').split(' ').slice(0,2).join('.'), overflow: cs.overflow, overflowX: cs.overflowX, overflowY: cs.overflowY, transform: cs.transform, position: cs.position, contain: cs.contain });
    el = el.parentElement;
  }
  return out;
})()`, returnByValue: true });
console.log(JSON.stringify(r.result.value, null, 1));
ws.close();