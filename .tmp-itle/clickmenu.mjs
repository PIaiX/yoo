const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const pos = await send("Runtime.evaluate", { expression: `(() => { const b = document.querySelector('.it-burger'); const r = b.getBoundingClientRect(); const keys = Object.keys(b).filter(k=>k.startsWith('__react')); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2), keys }; })()`, returnByValue: true });
console.log("btn", JSON.stringify(pos.result.value));
const { x, y } = pos.result.value;
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); await new Promise(r=>setTimeout(r,80)); }
await new Promise(r => setTimeout(r, 900));
const state = await send("Runtime.evaluate", { expression: "({cls: document.querySelector('.it-header')?.className, h: Math.round(document.querySelector('.it-mega')?.getBoundingClientRect().height||0)})", returnByValue: true });
console.log("state", JSON.stringify(state.result.value));
ws.close();