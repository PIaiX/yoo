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
  // hover profile
  const rect = await send("Runtime.evaluate", { expression: "(() => { const e=document.querySelector('.hdr-profile, .it-user'); if(!e) return null; const r=e.getBoundingClientRect(); return {x:Math.round(r.x+r.width/2), y:Math.round(r.y+r.height/2)}; })()", returnByValue: true });
  if (rect.result.value) {
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: rect.result.value.x, y: rect.result.value.y });
    await sleep(500);
  }
  const info = await send("Runtime.evaluate", { expression: `(() => {
    const u = document.querySelector('.hdr-profile, .it-user');
    const a = u ? getComputedStyle(u,'::after') : null;
    const f = document.querySelector('.product .product-img.has-image, .it-product__media.has-image, .product-card-mini > a.has-image');
    const fa = f ? getComputedStyle(f,'::after') : null;
    return { hoverTransform: a?.transform, hatTop: a?.top, hatLeft: a?.left, frostOverflow: f ? getComputedStyle(f).overflow : null, frostRadius: f ? getComputedStyle(f).borderRadius : null, frostHeight: fa?.height, frostOpacity: fa?.opacity };
  })()`, returnByValue: true });
  console.log(file, JSON.stringify(info.result.value));
  const data = await send("Page.captureScreenshot", { format: "jpeg", quality: 85 });
  fs.writeFileSync(file, Buffer.from(data.data, "base64"));
  ws.close();
}
await grab("https://test.yoo-app.ru/?cb=hat1", "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/hat-hover-test.jpg");
await grab("https://itle.yoo-app.ru/categories?cb=frost9", "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/frost-refined-itle.jpg");