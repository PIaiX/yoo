import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100/login"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 60000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: "http://localhost:3100/login" });
await sleep(9000);
// phone
await send("Runtime.evaluate", { expression: `(() => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; const i = document.querySelector('#auth-phone'); set.call(i, '+7 (999) 999-99-99'); i.dispatchEvent(new Event('input',{bubbles:true})); document.querySelectorAll('.auth-check input').forEach(c=>c.click()); document.querySelector('.auth-submit').click(); })()` });
await sleep(4000);
// wrong password
await send("Runtime.evaluate", { expression: `(() => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; const i = document.querySelector('#auth-password'); set.call(i, 'wrong-password'); i.dispatchEvent(new Event('input',{bubbles:true})); document.querySelector('.auth-submit').click(); })()` });
await sleep(5000);
const err = await send("Runtime.evaluate", { expression: `(() => ({ alert: document.querySelector('.auth-alert')?.innerText, step: document.querySelector('.auth-card h2')?.innerText }))()`, returnByValue: true });
console.log("wrong password:", JSON.stringify(err.result.value));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/auth-error.jpg", Buffer.from(shot.data, "base64"));
// new phone -> verify step
await send("Runtime.evaluate", { expression: `(() => { document.querySelectorAll('.auth-links button')[1]?.click(); })()` });
await sleep(800);
await send("Runtime.evaluate", { expression: `(() => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; const i = document.querySelector('#auth-phone'); set.call(i, '+7 (900) 123-45-67'); i.dispatchEvent(new Event('input',{bubbles:true})); document.querySelectorAll('.auth-check input').forEach(c=>c.click()); document.querySelector('.auth-submit').click(); })()` });
await sleep(5000);
const nw = await send("Runtime.evaluate", { expression: `(() => ({ title: document.querySelector('.auth-card h2')?.innerText, sub: document.querySelector('.auth-sub')?.innerText, info: document.querySelector('.auth-alert')?.innerText, buttons: Array.from(document.querySelectorAll('.auth-alt__grid button')).map(b=>b.innerText) }))()`, returnByValue: true });
console.log("new phone:", JSON.stringify(nw.result.value, null, 1));
const shot2 = await send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/auth-verify.jpg", Buffer.from(shot2.data, "base64"));
ws.close();