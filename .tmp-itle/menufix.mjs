import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 25000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Page.navigate", { url: "http://localhost:3100/" });
await sleep(11000);
// hero text offset
const hero = await send("Runtime.evaluate", { expression: `(() => {
  const media = document.querySelector('.it-hero__media').getBoundingClientRect();
  const title = document.querySelector('.it-hero__title').getBoundingClientRect();
  const tag = document.querySelector('.it-tag').getBoundingClientRect();
  return { mediaX: Math.round(media.x), titleX: Math.round(title.x), leftInset: Math.round(title.x - media.x), tagX: Math.round(tag.x), tagInset: Math.round(tag.x - media.x) };
})()`, returnByValue: true });
console.log("hero insets:", JSON.stringify(hero.result.value));
// open menu
const pos = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-burger'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
const { x, y } = pos.result.value;
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); await sleep(80); }
await sleep(800);
const st = await send("Runtime.evaluate", { expression: `(() => {
  const scrim = document.querySelector('.it-mega__scrim');
  const bar = document.querySelector('.it-header__bar');
  const sc = scrim ? getComputedStyle(scrim) : null;
  return { open: document.querySelector('.it-header').className, scrimBg: sc ? sc.backgroundColor : null, scrimZ: sc ? sc.zIndex : null, barZ: getComputedStyle(bar).zIndex };
})()`, returnByValue: true });
console.log("menu:", JSON.stringify(st.result.value));
let shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 74 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/menu-fixed2.jpg", Buffer.from(shot.data, "base64"));
// while menu open, click the "Интерьер" nav link in the bar
const link = await send("Runtime.evaluate", { expression: "(() => { const a = Array.from(document.querySelectorAll('.it-nav a')).find(a => a.textContent.includes('Интерьер')); const r = a.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
const L = link.result.value;
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: L.x, y: L.y, button: "left", clickCount: 1 }); await sleep(80); }
await sleep(2500);
const after = await send("Runtime.evaluate", { expression: "location.pathname", returnByValue: true });
console.log("after header click:", after.result.value);
ws.close();