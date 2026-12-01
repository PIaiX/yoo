const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const files = pages.find(p => p.url.includes("figma.com/files"));
const ws = new WebSocket(files.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.addEventListener("open", res, {once:true}); ws.addEventListener("error", rej, {once:true}); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const {res, rej} = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params={}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id:i, method, params})); });
const x = 740, y = 400;
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) {
  await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
  await new Promise(r => setTimeout(r, 120));
}
await new Promise(r => setTimeout(r, 9000));
const after = await (await fetch(base + "/json/list")).json();
console.log(after.filter(p=>p.type==="page").map(p=>p.url.slice(0,110)));
ws.close();