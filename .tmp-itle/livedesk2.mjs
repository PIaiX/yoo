import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("itle.yoo-app.ru"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 25000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 0.75, mobile: false });
await send("Emulation.setTouchEmulationEnabled", { enabled: false });
await send("Page.navigate", { url: "https://itle.yoo-app.ru/contact" });
await sleep(9000);
let shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 74 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-contact.jpg", Buffer.from(shot.data, "base64"));
// check spacing between grid and buttons
const sp = await send("Runtime.evaluate", { expression: `(() => {
  const grid = document.querySelector('.it-contacts__grid');
  const links = document.querySelector('.it-contact-links');
  if (!grid || !links) return null;
  const g = grid.getBoundingClientRect(); const l = links.getBoundingClientRect();
  return { gap: Math.round(l.y - (g.y + g.height)), marginTop: getComputedStyle(links).marginTop };
})()`, returnByValue: true });
console.log("contact spacing:", JSON.stringify(sp.result.value));
// open menu on desktop
await send("Page.navigate", { url: "https://itle.yoo-app.ru/" });
await sleep(8000);
const pos = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-burger'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
const { x, y } = pos.result.value;
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); await sleep(80); }
await sleep(800);
const st = await send("Runtime.evaluate", { expression: "(() => { const m = document.querySelector('.it-mega'); const b = m.getBoundingClientRect(); const h = document.querySelector('.it-header').getBoundingClientRect(); return { cls: document.querySelector('.it-header').className, megaY: Math.round(b.y), megaW: Math.round(b.width), megaH: Math.round(b.height), headerH: Math.round(h.height), cols: document.querySelectorAll('.it-mega__col--nav ul').length }; })()", returnByValue: true });
console.log("desktop menu:", JSON.stringify(st.result.value));
shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 74 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-mega3.jpg", Buffer.from(shot.data, "base64"));
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: 700, y: 820, button: "left", clickCount: 1 }); await sleep(80); }
await sleep(600);
console.log("after outside:", JSON.stringify((await send("Runtime.evaluate", { expression: "document.querySelector('.it-header').className", returnByValue: true })).result.value));
ws.close();