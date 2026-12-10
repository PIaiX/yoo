import fs from "node:fs";
const base = "http://127.0.0.1:9333";
async function newTab(url) {
  const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
  const t = await res.json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
  let id = 0; const pending = new Map();
  ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
  const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  await send("Page.enable");
  return { ws, send, sleep };
}
const T = await newTab("https://vo.yoo-app.ru/?cb=boot1");
await T.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await T.sleep(600);
const early = await T.send("Runtime.evaluate", { expression: "({ boot: !!document.querySelector('.boot-skeleton-overlay'), sk: !!document.querySelector('.sk-grid'), text: document.body.innerText.slice(0,40) })", returnByValue: true });
console.log("early:", JSON.stringify(early.result.value));
const shot0 = await T.send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/boot-skeleton.jpg", Buffer.from(shot0.data, "base64"));
await T.sleep(1000);
console.log("after boot:", JSON.stringify((await T.send("Runtime.evaluate", { expression: "({ boot: !!document.querySelector('.boot-skeleton-overlay'), brand: document.querySelector('.hdr-brand')?.innerText })", returnByValue: true })).result.value));
await T.sleep(12000);
const vi = await T.send("Runtime.evaluate", { expression: `(() => { const img=document.querySelector('.banner-slider--single img'); const r=img?.getBoundingClientRect(); const c=document.querySelector('.sec-banner--single .container'); return { c:!!c, imgW:r?Math.round(r.width):null, imgH:r?Math.round(r.height):null, natural:img?img.naturalWidth+'x'+img.naturalHeight:null, fit:img?getComputedStyle(img).objectFit:null, hCss:img?getComputedStyle(img).height:null }; })()`, returnByValue: true });
console.log("single:", JSON.stringify(vi.result.value));
const shot1 = await T.send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/single-container-vo2.jpg", Buffer.from(shot1.data, "base64"));
T.ws.close();