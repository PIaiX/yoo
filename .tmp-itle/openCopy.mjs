const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const files = pages.find(p => p.url.includes("figma.com/files"));
const ws = new WebSocket(files.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.addEventListener("open", res, {once:true}); ws.addEventListener("error", rej, {once:true}); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const {res, rej} = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params={}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id:i, method, params})); });
const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true, userGesture: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value; };
const rect = await ev(`(() => {
  const leaves = Array.from(document.querySelectorAll('*')).filter(el => el.children.length === 0 && (el.textContent||'').trim() === 'ИТЛЕ - Стейк-кафе (Copy)');
  if (!leaves.length) return null;
  let el = leaves[0];
  for (let i = 0; i < 8 && el; i++) { const r = el.getBoundingClientRect(); if (r.width > 150 && r.height > 80) return { x: r.x + r.width/2, y: r.y + r.height/2, w: r.width, h: r.height, tid: el.getAttribute('data-testid') }; el = el.parentElement; }
  const r = leaves[0].getBoundingClientRect(); return { x: r.x + r.width/2, y: r.y + r.height/2, w: r.width, h: r.height, fallback: true };
})()`);
console.log("rect", JSON.stringify(rect));
if (rect) {
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: rect.x, y: rect.y });
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: rect.x, y: rect.y, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: rect.x, y: rect.y, button: "left", clickCount: 1 });
  await new Promise(r => setTimeout(r, 8000));
  const after = await (await fetch(base + "/json/list")).json();
  console.log("tabs now:", after.filter(p => p.type === "page").map(p => p.url.slice(0, 100)));
}
ws.close();