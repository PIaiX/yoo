import fs from "node:fs";
const base = "http://127.0.0.1:9333";
async function grab(url, file) {
  const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
  const t = await res.json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
  let id = 0; const pending = new Map();
  ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
  const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await sleep(15000);
  await send("Runtime.evaluate", { expression: "document.querySelector('.it-product__media, .product .product-img')?.scrollIntoView({block:'center'})" });
  await sleep(1200);
  const data = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
  fs.writeFileSync(file, Buffer.from(data.data, "base64"));
  const info = await send("Runtime.evaluate", { expression: "(() => { const p=document.querySelector('.it-product__media, .product .product-img'); const a=p?getComputedStyle(p,'::after'):null; return { h:a?.height, op:a?.opacity, bg:(a?.backgroundImage||'').slice(0,60) }; })()", returnByValue: true });
  console.log(file, JSON.stringify(info.result.value));
  ws.close();
}
await grab("https://itle.yoo-app.ru/categories?cb=sub1", "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/frost-itle-sub.jpg");
await grab("https://test.yoo-app.ru/?cb=sub2", "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/frost-test-sub.jpg");