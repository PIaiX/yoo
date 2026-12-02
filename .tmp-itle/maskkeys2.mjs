import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("http://localhost:3100/login?cb=33")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable"); await send("Network.enable"); await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(16000);
const pos = await send("Runtime.evaluate", { expression: "(() => { const i = document.querySelector('#auth-identity'); const r = i.getBoundingClientRect(); return { x: Math.round(r.x + 60), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
await send("Input.dispatchMouseEvent", { type: "mousePressed", x: pos.result.value.x, y: pos.result.value.y, button: "left", clickCount: 1 });
await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: pos.result.value.x, y: pos.result.value.y, button: "left", clickCount: 1 });
await sleep(300);
await send("Input.insertText", { text: "9991234567" });
await sleep(500);
const typed = await send("Runtime.evaluate", { expression: "({ val: document.querySelector('#auth-identity').value, prefix: document.querySelector('.auth-phone-prefix')?.innerText })", returnByValue: true });
console.log("typed:", JSON.stringify(typed.result.value));
for (let i = 0; i < 2; i++) {
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
  await sleep(120);
}
const after = await send("Runtime.evaluate", { expression: "document.querySelector('#auth-identity').value", returnByValue: true });
console.log("after 2 backspaces:", after.result.value);
for (let i = 0; i < 12; i++) {
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
  await sleep(80);
}
const cleared = await send("Runtime.evaluate", { expression: "document.querySelector('#auth-identity').value", returnByValue: true });
console.log("after clear:", JSON.stringify(cleared.result.value));
const canType = await send("Runtime.evaluate", { expression: "(() => { const i = document.querySelector('#auth-identity'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(i, '999'); i.dispatchEvent(new Event('input',{bubbles:true})); return i.value; })()", returnByValue: true });
console.log("type 999:", canType.result.value);
ws.close();