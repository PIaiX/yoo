const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map(); const cons = []; const exs = [];
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Runtime.consoleAPICalled") cons.push((m.params.args||[]).map(a=>a.value||a.description||"").join(" ").slice(0,250)); else if (m.method === "Runtime.exceptionThrown") exs.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || "").slice(0,400)); });
const send = (method, params = {}, ms = 30000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Runtime.enable"); await send("Page.enable");
await send("Page.reload", { ignoreCache: true });
await new Promise(r => setTimeout(r, 12000));
const pos = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-address--mode'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
console.log("btn", JSON.stringify(pos.result.value));
if (pos.result.value) {
  for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: pos.result.value.x, y: pos.result.value.y, button: "left", clickCount: 1 }); await new Promise(r=>setTimeout(r,90)); }
}
await new Promise(r => setTimeout(r, 4000));
const st = await send("Runtime.evaluate", { expression: "({dmodal: !!document.querySelector('.it-dmodal'), modalShow: document.querySelectorAll('.modal.show').length, body: document.body.innerText.slice(0,80)})", returnByValue: true });
console.log("state:", JSON.stringify(st.result.value));
console.log("console:", cons.slice(-10));
console.log("exceptions:", exs.slice(-5));
ws.close();