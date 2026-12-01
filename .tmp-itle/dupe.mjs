const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("itle.yoo-app.ru"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const r = await send("Runtime.evaluate", { expression: `(() => {
  const out = [];
  for (const el of document.querySelectorAll('*')) {
    if (el.children.length === 0 && (el.textContent||'').includes('Бизнес-ланч')) {
      const chain = [];
      let cur = el;
      for (let i=0;i<6 && cur;i++){ const b=cur.getBoundingClientRect(); chain.push({tag:cur.tagName, cls:cur.className, x:Math.round(b.x), y:Math.round(b.y), w:Math.round(b.width)}); cur=cur.parentElement; }
      out.push(chain);
    }
  }
  return out;
})()`, returnByValue: true });
console.log(JSON.stringify(r.result.value, null, 1).slice(0, 3000));
ws.close();