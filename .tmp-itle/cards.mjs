const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const files = pages.find(p => p.url.includes("figma.com/files"));
const ws = new WebSocket(files.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.addEventListener("open", res, {once:true}); ws.addEventListener("error", rej, {once:true}); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const {res, rej} = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params={}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id:i, method, params})); });
const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true, userGesture: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value; };
const cands = await ev(`(() => {
  const all = Array.from(document.querySelectorAll('*')).filter(el => (el.textContent||'').includes('Стейк-кафе (Copy)'));
  return all.map(el => { const r = el.getBoundingClientRect(); return { tag: el.tagName, tid: el.getAttribute('data-testid'), role: el.getAttribute('role'), cls: (el.className||'').toString().slice(0,60), text: (el.innerText||'').trim().slice(0,50), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; }).filter(x => x.w > 40);
})()`);
console.log(JSON.stringify(cands, null, 1).slice(0, 4000));
ws.close();