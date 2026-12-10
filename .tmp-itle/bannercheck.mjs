import fs from "node:fs";
const base = "http://127.0.0.1:9333";
async function grab(url, file, w, h, mobile) {
  const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
  const t = await res.json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
  let id = 0; const pending = new Map();
  ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
  const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile });
  await sleep(14000);
  const info = await send("Runtime.evaluate", { expression: `(() => {
    const sec = document.querySelector('.sec-banner');
    const img = document.querySelector('.banner-slide__img');
    const cont = document.querySelector('.sec-banner .container');
    const brand = document.querySelector('.hdr-brand');
    if (!img) return { banner: false, brand: brand?.innerText };
    const ir = img.getBoundingClientRect(); const cr = cont?.getBoundingClientRect();
    return {
      banner: true,
      containerW: cr ? Math.round(cr.width) : null,
      imgW: Math.round(ir.width), imgH: Math.round(ir.height),
      natural: img.naturalWidth + 'x' + img.naturalHeight,
      objectFit: getComputedStyle(img).objectFit,
      heightCss: getComputedStyle(img).height,
      scrollW: document.documentElement.scrollWidth,
      clientW: document.documentElement.clientWidth,
      brandText: brand?.innerText.replace(/\\n/g,' | '),
      dots: document.querySelectorAll('.banner-slider .slick-dots li').length
    };
  })()`, returnByValue: true });
  console.log(file, JSON.stringify(info.result.value, null, 1));
  const data = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
  fs.writeFileSync(file, Buffer.from(data.data, "base64"));
  ws.close();
}
await grab("https://dostapushkin.yoo-app.ru/?cb=bn1", "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/banner-desktop.jpg", 1440, 1000, false);
await grab("https://dostapushkin.yoo-app.ru/?cb=bn2", "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/banner-mobile.jpg", 390, 844, true);