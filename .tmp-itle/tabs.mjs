const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
console.log(pages.filter(p=>p.type==="page").map(p=>({id:p.id, url:p.url.slice(0,80), title:p.title})));
for (const p of pages.filter(p => p.type === "page" && /localhost:3100|itle.yoo-app.ru/.test(p.url))) {
  const ws = new WebSocket(p.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
  let id = 0; const pending = new Map();
  ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const r = await send("Runtime.evaluate", { expression: `(() => { const s = document.querySelector('.it-shell'); const b = s ? s.getBoundingClientRect() : null; return { url: location.href, shell: b ? {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)} : null, hiddenAncestor: (() => { let el = s; while (el) { if (el.hidden) return el.tagName + ' hidden'; el = el.parentElement; } return null; })() }; })()`, returnByValue: true });
  console.log(p.id, JSON.stringify(r.result.value));
  ws.close();
}