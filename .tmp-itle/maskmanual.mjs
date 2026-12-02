const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("http://localhost:3100/login?cb=82")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map(); const errs = [];
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception?.description||"").slice(0,200)); });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable"); await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(17000);
const val = async () => (await send("Runtime.evaluate", { expression: "document.querySelector('#auth-identity')?.value", returnByValue: true })).result.value;
const pos = await send("Runtime.evaluate", { expression: "(() => { const i = document.querySelector('#auth-identity'); if (!i) return null; const r = i.getBoundingClientRect(); return { x: Math.round(r.x + 100), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
console.log("input found:", !!pos.result.value);
if (!pos.result.value) { console.log("errors:", errs.slice(0,2)); process.exit(0); }
await send("Input.dispatchMouseEvent", { type: "mousePressed", x: pos.result.value.x, y: pos.result.value.y, button: "left", clickCount: 1 });
await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: pos.result.value.x, y: pos.result.value.y, button: "left", clickCount: 1 });
await sleep(300);
await send("Input.insertText", { text: "9991234567" });
await sleep(600);
console.log("typed:", JSON.stringify(await val()));
for (let i = 0; i < 3; i++) {
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
  await sleep(120);
}
console.log("after 3 bs:", JSON.stringify(await val()));
for (let i = 0; i < 15; i++) {
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
  await sleep(60);
}
console.log("cleared:", JSON.stringify(await val()));
console.log("errors:", errs.slice(0,2));
ws.close();