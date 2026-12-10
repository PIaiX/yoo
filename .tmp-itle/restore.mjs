import fs from "node:fs";
const base = "http://127.0.0.1:9333";
async function open(url, w=1440, h=1000, mobile=false) {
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
  return { ws, send, sleep };
}
// A: dost banners + B: brand switch
const A = await open("https://dostapushkin.yoo-app.ru/?cb=restore1");
const b1 = await A.send("Runtime.evaluate", { expression: `(() => { const s=document.querySelector('.banner-slider'); const img=document.querySelector('.banner-slider img'); return { cls:s?.className, parts:s? document.querySelectorAll('.banner-slider .slick-slide').length:0, img: img?.getAttribute('src'), h: img? Math.round(img.getBoundingClientRect().height):null, w: img? Math.round(img.getBoundingClientRect().width):null, brand: document.querySelector('.hdr-brand')?.innerText.replace(/\\n/g,' | ') }; })()`, returnByValue: true });
console.log("dost banner:", JSON.stringify(b1.result.value));
const shot1 = await A.send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/banner-restored.jpg", Buffer.from(shot1.data, "base64"));
// brand switch without reload
await A.send("Runtime.evaluate", { expression: "window.__noReload = 123" });
await A.send("Runtime.evaluate", { expression: "document.querySelector('.hdr-brand')?.click()" });
await A.sleep(900);
await A.send("Runtime.evaluate", { expression: "(() => { const a = Array.from(document.querySelectorAll('.brand-item')).find(x => x.innerText.includes('Ачарули')); if (a) a.click(); return !!a; })()", returnByValue: true });
await A.sleep(300);
const overlay = await A.send("Runtime.evaluate", { expression: "({ overlay: !!document.querySelector('.brand-switch-overlay'), marker: window.__noReload })", returnByValue: true });
console.log("switch overlay:", JSON.stringify(overlay.result.value));
const shot2 = await A.send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/brand-switch-overlay.jpg", Buffer.from(shot2.data, "base64"));
await A.sleep(3500);
const after = await A.send("Runtime.evaluate", { expression: `(() => { const img=document.querySelector('.banner-slider img'); return { marker: window.__noReload, brand: document.querySelector('.hdr-brand')?.innerText.replace(/\\n/g,' | '), href: location.href, img: img?.getAttribute('src'), overlay: !!document.querySelector('.brand-switch-overlay') }; })()`, returnByValue: true });
console.log("after switch:", JSON.stringify(after.result.value));
A.ws.close();
// B: vo single banner
const B = await open("https://vo.yoo-app.ru/?cb=single1");
const vb = await B.send("Runtime.evaluate", { expression: `(() => { const s=document.querySelector('.banner-slider'); const imgs=document.querySelectorAll('.banner-slider img'); const img=imgs[0]; return { cls:s?.className, slides:document.querySelectorAll('.banner-slider .slick-slide').length, imgW: img?Math.round(img.getBoundingClientRect().width):null, imgH: img?Math.round(img.getBoundingClientRect().height):null, container: !!document.querySelector('.banner-slider.container'), img: img?.getAttribute('src') }; })()`, returnByValue: true });
console.log("vo banner:", JSON.stringify(vb.result.value));
const shot3 = await B.send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/banner-single-vo.jpg", Buffer.from(shot3.data, "base64"));
B.ws.close();