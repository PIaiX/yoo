import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://itle.yoo-app.ru/login?cb=90")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 60000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(11000);
const val = async () => (await send("Runtime.evaluate", { expression: "document.querySelector('#auth-identity')?.value", returnByValue: true })).result.value;
const pos = await send("Runtime.evaluate", { expression: "(() => { const i = document.querySelector('#auth-identity'); const r = i.getBoundingClientRect(); return { x: Math.round(r.x + 100), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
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
const page = await send("Runtime.evaluate", { expression: "({ pageZ: getComputedStyle(document.querySelector('.auth-page')).zIndex, pageBg: getComputedStyle(document.querySelector('.auth-page')).backgroundColor, snowZ: getComputedStyle(document.querySelector('body > canvas')).zIndex, icons: Array.from(document.querySelectorAll('.auth-benefits__icon svg')).map(s=>s.innerHTML.length) })", returnByValue: true });
console.log("page:", JSON.stringify(page.result.value));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-mask373.jpg", Buffer.from(shot.data, "base64"));
ws.close();