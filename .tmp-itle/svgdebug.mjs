const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("itle.yoo-app.ru/categories"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 30000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const r = await send("Runtime.evaluate", { expression: `(() => {
  const b = document.querySelector('.it-product__add');
  const svg = b?.querySelector('svg');
  const cs = svg ? getComputedStyle(svg) : null;
  const sheets = Array.from(document.styleSheets).map(s => s.href || 'inline').slice(0, 8);
  return { btnClass: b?.className, btnParent: b?.parentElement?.className, svgOuter: svg?.outerHTML?.slice(0, 160), w: cs?.width, attrW: svg?.getAttribute('width'), style: svg?.getAttribute('style'), sheets };
})()`, returnByValue: true });
console.log(JSON.stringify(r.result.value, null, 1));
ws.close();