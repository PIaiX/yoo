import fs from "node:fs";
const base = "http://127.0.0.1:9333";
async function shot(url, file) {
  const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
  const t = await res.json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
  let id = 0; const pending = new Map(); const errs = [];
  ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception?.description||"").slice(0,100)); });
  const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await sleep(13000);
  const winter = await send("Runtime.evaluate", { expression: "({ isWinter: document.documentElement.classList.contains('is-winter'), garland: !!document.querySelector('.winter-garland'), title: document.title })", returnByValue: true });
  console.log(file, JSON.stringify(winter.result.value));
  const data = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
  fs.writeFileSync(file, Buffer.from(data.data, "base64"));
  await sleep(800);
  return { ws, send, sleep, errs };
}
// Test-site analytics flow
const A = await shot("https://test.yoo-app.ru/?cb=fin1", "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/winter-default.jpg");
// add a calendar product
await A.send("Runtime.evaluate", { expression: `(() => { const b = document.querySelector('.mc .product button'); if (b) { b.click(); return true; } return false; })()` });
await A.sleep(2500);
await A.send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('.product-modal button')).find(b=>b.innerText.includes('корзину'))?.click()" });
await A.sleep(1500);
// phone click if any
await A.send("Runtime.evaluate", { expression: `(() => { const a = document.querySelector('a[href^="tel:"]'); if (a) { a.click(); return a.getAttribute('href'); } return null; })()`, returnByValue: true });
// scroll + navigate
await A.send("Runtime.evaluate", { expression: "window.scrollTo(0, document.body.scrollHeight)" });
await A.sleep(1200);
await A.send("Page.navigate", { url: "https://test.yoo-app.ru/categories?cb=fin2" });
await A.sleep(9000);
await A.ws.close();
// itle shot
const B = await shot("https://itle.yoo-app.ru/?cb=finw", "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/winter-itle.jpg");
await B.ws.close();