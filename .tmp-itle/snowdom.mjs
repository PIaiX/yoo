const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("itle.yoo-app.ru"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 30000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const r = await send("Runtime.evaluate", { expression: `(() => {
  const els = Array.from(document.querySelectorAll('div[style*="z-index"], canvas')).map(el => ({ tag: el.tagName, cls: el.className, style: el.getAttribute('style'), parent: el.parentElement?.tagName + '.' + el.parentElement?.className }));
  const sw = Array.from(document.querySelectorAll('img')).filter(i => (i.getAttribute('src')||'').includes('sw.png')).length;
  const bodyChildren = Array.from(document.body.children).map(c => c.tagName + '.' + (c.className || '') + (c.getAttribute('style') ? ' [style]' : ''));
  return { els: els.slice(0,6), sw, bodyChildren };
})()`, returnByValue: true });
console.log(JSON.stringify(r.result.value, null, 1));
ws.close();