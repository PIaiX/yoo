import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://itle.yoo-app.ru/categories")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 60000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await sleep(12000);
let shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 78 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-menu-top.jpg", Buffer.from(shot.data, "base64"));
// click chip "СУПЫ"
const chip = await send("Runtime.evaluate", { expression: "(() => { const c = Array.from(document.querySelectorAll('.it-menu-nav__chip')).find(x => x.innerText === 'СУПЫ'); if (!c) return null; const r = c.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
if (chip.result.value) { for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: chip.result.value.x, y: chip.result.value.y, button: "left", clickCount: 1 }); await sleep(90); } }
await sleep(2200);
const st = await send("Runtime.evaluate", { expression: `(() => { const nav = document.querySelector('.it-menu-nav').getBoundingClientRect(); const active = document.querySelector('.it-menu-nav__chip.is-active'); return { navTop: Math.round(nav.top), active: active?.innerText, scrollY: Math.round(window.scrollY) }; })()`, returnByValue: true });
console.log("after chip:", JSON.stringify(st.result.value));
shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 78 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-menu-scrolled.jpg", Buffer.from(shot.data, "base64"));
// mobile
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await send("Page.navigate", { url: "https://itle.yoo-app.ru/categories" });
await sleep(9000);
shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 74 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-menu-mob.jpg", Buffer.from(shot.data, "base64"));
ws.close();