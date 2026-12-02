import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("http://localhost:3100/categories")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await sleep(16000);
const nav = await send("Runtime.evaluate", { expression: `(() => { const nav = document.querySelector('.it-menu-nav__scroll'); const arrow = document.querySelector('.it-menu-nav__arrow'); return { scrollW: nav.scrollWidth, clientW: nav.clientWidth, scrollLeft: nav.scrollLeft, arrowDisabled: arrow?.disabled, expand: document.querySelector('.it-menu-nav__expand')?.innerText }; })()`, returnByValue: true });
console.log("nav:", JSON.stringify(nav.result.value));
// click next arrow
const arrow = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelectorAll('.it-menu-nav__arrow')[1]; const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2), disabled: b.disabled }; })()", returnByValue: true });
console.log("next arrow:", JSON.stringify(arrow.result.value));
if (!arrow.result.value.disabled) {
  for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: arrow.result.value.x, y: arrow.result.value.y, button: "left", clickCount: 1 }); await sleep(80); }
  await sleep(700);
  const after = await send("Runtime.evaluate", { expression: "({scrollLeft: Math.round(document.querySelector('.it-menu-nav__scroll').scrollLeft), leftDisabled: document.querySelectorAll('.it-menu-nav__arrow')[0].disabled})", returnByValue: true });
  console.log("after arrow:", JSON.stringify(after.result.value));
}
// expand
const exp = await send("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.it-menu-nav__expand'); const r = b.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()", returnByValue: true });
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: exp.result.value.x, y: exp.result.value.y, button: "left", clickCount: 1 }); await sleep(80); }
await sleep(600);
const expanded = await send("Runtime.evaluate", { expression: "({expanded: document.querySelector('.it-menu-nav').classList.contains('is-expanded'), wrap: getComputedStyle(document.querySelector('.it-menu-nav__scroll')).flexWrap, label: document.querySelector('.it-menu-nav__expand').innerText})", returnByValue: true });
console.log("expanded:", JSON.stringify(expanded.result.value));
// hover product image transform
const hov = await send("Runtime.evaluate", { expression: `(() => { const img = document.querySelector('.it-product__media img'); const art = document.querySelector('.it-product'); art.dispatchEvent(new MouseEvent('mouseover', {bubbles:true})); return { transform: getComputedStyle(img).transform, transition: getComputedStyle(img).transition, icon: getComputedStyle(document.querySelector('.it-product__add svg')).width }; })()`, returnByValue: true });
console.log("product img:", JSON.stringify(hov.result.value));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 78 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/menu-nav-new.jpg", Buffer.from(shot.data, "base64"));
ws.close();