import fs from "node:fs";
const base = "http://127.0.0.1:9333";
// live tab
const pages = await (await fetch(base + "/json/list")).json();
let t = pages.find(p => p.type === "page" && p.url.includes("itle.yoo-app.ru"));
if (!t) { const res = await fetch(`${base}/json/new?${encodeURIComponent("https://itle.yoo-app.ru/")}`, { method: "PUT" }); t = await res.json(); }
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 20000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1000, deviceScaleFactor: 0.6, mobile: false });
await send("Page.navigate", { url: "https://itle.yoo-app.ru/" });
await new Promise(r => setTimeout(r, 9000));
const pos = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-burger'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
const { x, y } = pos.result.value;
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); await new Promise(r=>setTimeout(r,80)); }
await new Promise(r => setTimeout(r, 900));
const st = await send("Runtime.evaluate", { expression: "(() => { const m = document.querySelector('.it-mega'); const b = m.getBoundingClientRect(); return { open: document.querySelector('.it-header').className, bg: getComputedStyle(m).backgroundColor, h: Math.round(b.height) }; })()", returnByValue: true });
console.log("live menu:", JSON.stringify(st.result.value));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 75 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-mega.jpg", Buffer.from(shot.data, "base64"));
ws.close();