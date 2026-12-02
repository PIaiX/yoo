import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100/login"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 60000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
// benefits icons
const icons = await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('.auth-benefits__icon svg')).map(s => s.innerHTML.length)", returnByValue: true });
console.log("benefit icon path lengths:", JSON.stringify(icons.result.value));
// fill new phone + consents -> verify screen
const fill = async (value) => send("Runtime.evaluate", { expression: `(() => { const i = document.querySelector('#auth-identity'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(i, ${JSON.stringify(value)}); i.dispatchEvent(new Event('input',{bubbles:true})); return i.value; })()`, returnByValue: true });
await fill("+7(900)111-22-33");
await send("Runtime.evaluate", { expression: "document.querySelectorAll('.auth-check input').forEach(c=>{ if(!c.checked) c.click(); })" });
await sleep(300);
await send("Runtime.evaluate", { expression: "document.querySelector('.auth-submit').click()" });
await sleep(4500);
const v = await send("Runtime.evaluate", { expression: `(() => ({ title: document.querySelector('.auth-card h2')?.innerText, methods: Array.from(document.querySelectorAll('.auth-method')).map(b => b.className + ' :: ' + b.innerText), note: document.querySelector('.auth-note')?.innerText }))()`, returnByValue: true });
console.log("verify:", JSON.stringify(v.result.value, null, 1));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 84, clip: { x: 760, y: 220, width: 560, height: 480, scale: 1.5 } });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/verify-methods.jpg", Buffer.from(shot.data, "base64"));
ws.close();