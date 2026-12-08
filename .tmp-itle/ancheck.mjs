import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://test.yoo-app.ru/?cb=an1")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map(); const errs = [];
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception?.description||"").slice(0,140)); });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(15000);
const winter = await send("Runtime.evaluate", { expression: "({ isWinter: document.documentElement.classList.contains('is-winter'), garland: !!document.querySelector('.winter-garland'), flakes: document.querySelectorAll('.winter-flake').length })", returnByValue: true });
console.log("winter:", JSON.stringify(winter.result.value));
// scroll to trigger depth
await send("Runtime.evaluate", { expression: "window.scrollTo(0, document.body.scrollHeight)" });
await sleep(1500);
await send("Runtime.evaluate", { expression: "window.scrollTo(0, 0)" });
await sleep(1000);
// navigate to categories to produce a second pageview
await send("Page.navigate", { url: "https://test.yoo-app.ru/categories?cb=an2" });
await sleep(9000);
await sleep(5000);
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/winter-test.jpg", Buffer.from(shot.data, "base64"));
console.log("errors:", errs.slice(0,3));
ws.close();