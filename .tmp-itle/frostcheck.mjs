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
  await send("Runtime.evaluate", { expression: "document.querySelector('.mc .product, .it-product')?.scrollIntoView({block:'center'})" });
  await sleep(1200);
  const info = await send("Runtime.evaluate", { expression: `(() => {
    const p = document.querySelector('.product .product-img, .it-product__media');
    const a = p ? getComputedStyle(p, '::after') : null;
    return { found: !!p, cls: p?.className, bg: (a?.backgroundImage||'').slice(0,70), h: a?.height, userHat: (() => { const u=document.querySelector('.it-user, .hdr-profile'); const c=u?getComputedStyle(u,'::after'):null; return c?.backgroundImage?.slice(0,60); })() };
  })()`, returnByValue: true });
  console.log(file, JSON.stringify(info.result.value));
  const rect = await send("Runtime.evaluate", { expression: "(() => { const e = document.querySelector('.mc .product, .it-product'); if (!e) return null; const r=e.getBoundingClientRect(); return {x:Math.max(0,r.x-20), y:Math.max(0,r.y-20), w:Math.min(1380, r.width+40), h:Math.min(900, r.height+40)}; })()", returnByValue: true });
  const clip = rect.result.value;
  const data = await send("Page.captureScreenshot", { format: "jpeg", quality: 84, ...(clip ? { clip: { ...clip, scale: 1 } } : {}) });
  fs.writeFileSync(file, Buffer.from(data.data, "base64"));
  ws.close();
}
await grab("https://test.yoo-app.ru/?cb=fz1", "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/frost-test.jpg");
await grab("https://itle.yoo-app.ru/?cb=fz2", "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/frost-itle.jpg");