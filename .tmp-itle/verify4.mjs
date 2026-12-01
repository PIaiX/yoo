import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const url = "https://itle.yoo-app.ru/";
const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 30000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 0.75, mobile: false });
await sleep(10000);
// hero inset
const hero = await send("Runtime.evaluate", { expression: `(() => { const media = document.querySelector('.it-hero__media').getBoundingClientRect(); const title = document.querySelector('.it-hero__title').getBoundingClientRect(); return { inset: Math.round(title.x - media.x) }; })()`, returnByValue: true });
console.log("hero inset:", JSON.stringify(hero.result.value));
// open menu and check dim + clickability
const pos = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-burger'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
const { x, y } = pos.result.value;
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); await sleep(80); }
await sleep(900);
let st = await send("Runtime.evaluate", { expression: `(() => {
  const scrim = document.querySelector('.it-mega__scrim');
  const a = Array.from(document.querySelectorAll('.it-nav a')).find(el => el.textContent.includes('Интерьер'));
  const r = a.getBoundingClientRect();
  const top = document.elementFromPoint(Math.round(r.x + r.width/2), Math.round(r.y + r.height/2));
  return { open: document.querySelector('.it-header').className, scrimBg: scrim ? getComputedStyle(scrim).backgroundColor : null, headerClickable: top ? top.closest('a')?.getAttribute('href') : null };
})()`, returnByValue: true });
console.log("menu:", JSON.stringify(st.result.value));
let shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 74 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-menu4.jpg", Buffer.from(shot.data, "base64"));
// venues desktop
await send("Page.navigate", { url: "https://itle.yoo-app.ru/venues" });
await sleep(9000);
const v = await send("Runtime.evaluate", { expression: `(() => { const imgs = Array.from(document.querySelectorAll('.it-address-card__map-img')).map(i => i.complete && i.naturalWidth > 0); const cards = Array.from(document.querySelectorAll('.it-address-card')).map(el => { const b = el.getBoundingClientRect(); return { y: Math.round(b.y), h: Math.round(b.height) }; }); return { imgs, cards, gap: (cards[1] && cards[0]) ? cards[1].y - (cards[0].y + cards[0].h) : null }; })()`, returnByValue: true });
console.log("venues:", JSON.stringify(v.result.value));
shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 74 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-venues3.jpg", Buffer.from(shot.data, "base64"));
// mobile venues
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send("Page.navigate", { url: "https://itle.yoo-app.ru/venues" });
await sleep(9000);
shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 70 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/live-venues-mob.jpg", Buffer.from(shot.data, "base64"));
ws.close();