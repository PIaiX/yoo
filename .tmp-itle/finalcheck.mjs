import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("http://localhost:3100/login?cb=130")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable"); await send("Network.enable"); await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(17000);
// layout/label
const layout = await send("Runtime.evaluate", { expression: `(() => ({ cols: getComputedStyle(document.querySelector('.auth-wrap')).gridTemplateColumns, labelAlign: getComputedStyle(document.querySelector('.auth-label--left')).textAlign, logos: document.querySelectorAll('.auth-method__logo').length }))()`, returnByValue: true });
console.log("layout:", JSON.stringify(layout.result.value));
// consent
await send("Runtime.evaluate", { expression: "document.querySelectorAll('.auth-check input').forEach(c=>{ if(!c.checked) c.click(); })" });
await sleep(400);
console.log("stored:", (await send("Runtime.evaluate", { expression: "localStorage.getItem('auth_consent_v1')", returnByValue: true })).result.value);
await send("Page.navigate", { url: "http://localhost:3100/login?cb=131" });
await sleep(6000);
console.log("after reload:", JSON.stringify((await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('.auth-check input')).map(c=>c.checked)", returnByValue: true })).result.value));
// paste
const fill = async (value) => send("Runtime.evaluate", { expression: `(() => { const i = document.querySelector('#auth-identity'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(i, ${JSON.stringify(value)}); i.dispatchEvent(new Event('input',{bubbles:true})); return i.value; })()`, returnByValue: true });
await fill("+7(900)111-22-33");
await send("Runtime.evaluate", { expression: "document.querySelector('.auth-submit').click()" });
await sleep(5000);
const verify = await send("Runtime.evaluate", { expression: "({ labels: Array.from(document.querySelectorAll('.auth-method')).map(b=>b.innerText), logos: document.querySelectorAll('.auth-method__logo').length })", returnByValue: true });
console.log("verify:", JSON.stringify(verify.result.value));
await send("Runtime.evaluate", { expression: "document.querySelector('.auth-method--max')?.click()" });
await sleep(5000);
const paste = await send("Runtime.evaluate", { expression: `(() => {
  const input = document.querySelector('.auth-code input');
  const dt = new DataTransfer(); dt.setData('text', '1234');
  input.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  return Array.from(document.querySelectorAll('.auth-code input')).map(i => i.value);
})()`, returnByValue: true });
console.log("after paste:", JSON.stringify(paste.result.value));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/paste-code.jpg", Buffer.from(shot.data, "base64"));
ws.close();