const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://itle.yoo-app.ru/login?cb=61")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await sleep(11000);
// phone input type/delete
const pos = await send("Runtime.evaluate", { expression: "(() => { const i = document.querySelector('#auth-identity'); const r = i.getBoundingClientRect(); return { x: Math.round(r.x + 80), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
await send("Input.dispatchMouseEvent", { type: "mousePressed", x: pos.result.value.x, y: pos.result.value.y, button: "left", clickCount: 1 });
await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: pos.result.value.x, y: pos.result.value.y, button: "left", clickCount: 1 });
await send("Input.insertText", { text: "9991234567" });
await sleep(400);
console.log("typed:", (await send("Runtime.evaluate", { expression: "document.querySelector('#auth-identity').value", returnByValue: true })).result.value);
for (let i = 0; i < 3; i++) {
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 });
  await sleep(100);
}
console.log("after 3 bs:", (await send("Runtime.evaluate", { expression: "document.querySelector('#auth-identity').value", returnByValue: true })).result.value);
const snow = await send("Runtime.evaluate", { expression: "(() => { const c = document.querySelector('body > canvas'); return { z: c ? getComputedStyle(c).zIndex : null, pe: c ? getComputedStyle(c).pointerEvents : null }; })()", returnByValue: true });
console.log("snow:", JSON.stringify(snow.result.value));
// scroll reset on nav
await send("Page.navigate", { url: "https://itle.yoo-app.ru/" });
await sleep(9000);
await send("Runtime.evaluate", { expression: "window.scrollTo(0, 2200)" });
await sleep(400);
const link = await send("Runtime.evaluate", { expression: `(() => { const a = Array.from(document.querySelectorAll('.it-nav a')).find(x => x.textContent.trim() === 'Меню'); const r = a.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()`, returnByValue: true });
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: link.result.value.x, y: link.result.value.y, button: "left", clickCount: 1 }); await sleep(100); }
await sleep(3000);
const after = await send("Runtime.evaluate", { expression: "({ path: location.pathname, y: Math.round(window.scrollY) })", returnByValue: true });
console.log("after nav:", JSON.stringify(after.result.value));
ws.close();