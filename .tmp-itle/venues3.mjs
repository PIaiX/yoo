import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
let t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100"));
if (!t) { const res = await fetch(`${base}/json/new?${encodeURIComponent("http://localhost:3100/venues")}`, { method: "PUT" }); t = await res.json(); }
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 25000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: "http://localhost:3100/venues" });
await sleep(12000);
const diag = await send("Runtime.evaluate", { expression: `(() => {
  const imgs = Array.from(document.querySelectorAll('.it-address-card__map-img')).map(i => ({ src: i.src.slice(0, 90), ok: i.complete && i.naturalWidth > 0, w: i.naturalWidth, h: i.naturalHeight }));
  const cards = Array.from(document.querySelectorAll('.it-address-card')).map(el => { const b = el.getBoundingClientRect(); return { y: Math.round(b.y), h: Math.round(b.height) }; });
  return { imgs, cards };
})()`, returnByValue: true });
console.log(JSON.stringify(diag.result.value, null, 1));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 75 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/local-venues3.jpg", Buffer.from(shot.data, "base64"));
ws.close();