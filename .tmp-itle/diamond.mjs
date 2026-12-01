const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const r = await send("Runtime.evaluate", { expression: `(() => {
  const img = document.querySelector('.it-diamond--big img');
  if (!img) return 'no img';
  const cs = getComputedStyle(img);
  const parent = getComputedStyle(img.parentElement);
  return { transform: cs.transform, parentTransform: parent.transform, w: img.getBoundingClientRect().width, h: img.getBoundingClientRect().height, overflow: parent.overflow };
})()`, returnByValue: true });
console.log(JSON.stringify(r.result.value, null, 1));
ws.close();