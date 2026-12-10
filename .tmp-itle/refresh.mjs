import fs from "node:fs";
const base = "http://127.0.0.1:9333";
async function tab(url) {
  const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
  const t = await res.json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
  let id = 0; const pending = new Map();
  ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
  const send = (method, params = {}, ms = 60000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  await send("Page.enable");
  await send("Network.enable");
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  return { ws, send, sleep };
}
const V = await tab("https://vo.yoo-app.ru/?cb=refreshblank");
await V.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await V.sleep(700);
const early = await V.send("Runtime.evaluate", { expression: "({ header: !!document.querySelector('.site-header'), frame: !!document.querySelector('.home-frame'), widgets: document.querySelectorAll('.product, .mc__card').length, text: document.body.innerText.slice(0,80), loading: !!document.querySelector('.route-loading') })", returnByValue: true });
console.log("early:", JSON.stringify(early.result.value));
const shot = await V.send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/refresh-early.jpg", Buffer.from(shot.data, "base64"));
await V.sleep(3000);
console.log("late:", JSON.stringify((await V.send("Runtime.evaluate", { expression: "({ header: !!document.querySelector('.site-header'), widgets: document.querySelectorAll('.product, .mc__card').length, frame: !!document.querySelector('.home-frame') })", returnByValue: true })).result.value));
V.ws.close();
// login loader check
const L = await tab("https://vo.yoo-app.ru/login?cb=noloader");
await L.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await L.sleep(2500);
console.log("login:", JSON.stringify((await L.send("Runtime.evaluate", { expression: "({ loader: !!document.querySelector('.route-loading'), form: !!document.querySelector('form'), text: document.body.innerText.slice(0,60) })", returnByValue: true })).result.value));
const ls = await L.send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/login-noloader.jpg", Buffer.from(ls.data, "base64"));
L.ws.close();