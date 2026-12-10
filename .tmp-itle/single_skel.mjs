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
// vo single
const V = await open("https://vo.yoo-app.ru/?cb=singlex");
const vi = await V.send("Runtime.evaluate", { expression: `(() => { const sec=document.querySelector('.sec-banner--single'); const c=document.querySelector('.sec-banner--single .container'); const img=document.querySelector('.banner-slider--single img'); const r=img?.getBoundingClientRect(); const cr=c?.getBoundingClientRect(); return { sec:!!sec, container:!!c, imgW:r?Math.round(r.width):null, imgH:r?Math.round(r.height):null, contW:cr?Math.round(cr.width):null, natural:img?img.naturalWidth+'x'+img.naturalHeight:null, objectFit:img?getComputedStyle(img).objectFit:null, hCss:img?getComputedStyle(img).height:null }; })()`, returnByValue: true });
console.log("vo single:", JSON.stringify(vi.result.value));
const vs = await V.send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/single-container-vo.jpg", Buffer.from(vs.data, "base64"));
V.ws.close();
// dost multi
const D = await open("https://dostapushkin.yoo-app.ru/?cb=multix");
const di = await D.send("Runtime.evaluate", { expression: `(() => { const s=document.querySelector('.banner-slider'); const img=document.querySelector('.banner-slider img'); const r=img?.getBoundingClientRect(); return { cls:s?.className, slides:document.querySelectorAll('.banner-slider .slick-slide').length, imgW:r?Math.round(r.width):null, imgH:r?Math.round(r.height):null, objectFit:img?getComputedStyle(img).objectFit:null }; })()`, returnByValue: true });
console.log("dost multi:", JSON.stringify(di.result.value));
D.ws.close();
// categories first-load skeleton with slow network
const C = await open("https://dostapushkin.yoo-app.ru/categories?cb=skel1", 1440, 1000, false);
// reopen with slow network? current already loaded; navigate with network emulation
await C.send("Network.enable");
await C.send("Network.setCacheDisabled", { cacheDisabled: true });
await C.send("Network.emulateNetworkConditions", { offline: false, latency: 1200, downloadThroughput: 200 * 1024, uploadThroughput: 100 * 1024 });
await C.send("Page.navigate", { url: "https://dostapushkin.yoo-app.ru/categories?cb=skel2" });
await C.sleep(700);
const early = await C.send("Runtime.evaluate", { expression: "({ loading: !!document.querySelector('.page-loading'), grid: !!document.querySelector('.sk-grid'), text: document.body.innerText.slice(0,60) })", returnByValue: true });
console.log("early skeleton:", JSON.stringify(early.result.value));
const cs = await C.send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/categories-skeleton.jpg", Buffer.from(cs.data, "base64"));
await C.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
C.ws.close();