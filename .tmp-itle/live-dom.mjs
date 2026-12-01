const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("itle.yoo-app.ru"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const r = await send("Runtime.evaluate", { expression: `(() => {
  const rect = (sel) => { const el = document.querySelector(sel); if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), count: document.querySelectorAll(sel).length }; };
  return {
    viewport: innerWidth,
    hero: rect('.it-hero'),
    media: rect('.it-hero__media'),
    inner: rect('.it-hero__inner'),
    content: rect('.it-hero__content'),
    features: rect('.it-hero__features'),
    feats: Array.from(document.querySelectorAll('.it-hero__features')).map(el => { const b = el.getBoundingClientRect(); return { x: Math.round(b.x), w: Math.round(b.width), items: el.children.length, cls: el.className }; }),
    heroHTML: document.querySelector('.it-hero')?.outerHTML.slice(0, 400),
  };
})()`, returnByValue: true });
console.log(JSON.stringify(r.result.value, null, 1));
ws.close();