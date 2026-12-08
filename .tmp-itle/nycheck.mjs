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
  const info = await send("Runtime.evaluate", { expression: `(() => {
    const hr = document.querySelector('.hdr-profile, .it-user');
    const after = hr ? getComputedStyle(hr, '::after') : null;
    const prod = document.querySelector('.product .left, .it-product__media');
    const pAfter = prod ? getComputedStyle(prod, '::after') : null;
    const hatImg = hr ? after?.backgroundImage : '';
    return {
      isNy: document.documentElement.classList.contains('is-ny'),
      isWinter: document.documentElement.classList.contains('is-winter'),
      garland: !!document.querySelector('.winter-garland'),
      flakes: document.querySelectorAll('.winter-flake').length,
      profile: !!hr,
      hatCss: after?.content,
      hatBg: (hatImg || '').slice(0, 90),
      frostHeight: pAfter?.height,
      frostBg: (pAfter?.backgroundImage || '').slice(0, 80),
      cards: document.querySelectorAll('.product').length
    };
  })()`, returnByValue: true });
  console.log(file, JSON.stringify(info.result.value, null, 1));
  const data = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
  fs.writeFileSync(file, Buffer.from(data.data, "base64"));
  ws.close();
}
await grab("https://test.yoo-app.ru/?cb=ny1", "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/ny-test.jpg");
await grab("https://itle.yoo-app.ru/?cb=ny2", "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/ny-itle.jpg");