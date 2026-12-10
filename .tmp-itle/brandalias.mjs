import fs from "node:fs";
const base = "http://127.0.0.1:9333";
async function open(url) {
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
  await sleep(13000);
  return { ws, send, sleep };
}
const A = await open("https://dostapushkin.yoo-app.ru/?cb=brandui");
const info = await A.send("Runtime.evaluate", { expression: `(() => {
  const b = document.querySelector('.hdr-brand');
  const links = Array.from(document.querySelectorAll('.categories-box a, .product-card-mini a, .it-product__media, .category-card a')).map(a => a.getAttribute('href')).filter(Boolean).slice(0,10);
  return { brand: b ? { text: b.innerText.replace(/\\n/g,' | '), cls: b.className } : null, links };
})()`, returnByValue: true });
console.log("header:", JSON.stringify(info.result.value, null, 1));
await A.send("Runtime.evaluate", { expression: "document.querySelector('.hdr-brand')?.click()" });
await A.sleep(1200);
const modal = await A.send("Runtime.evaluate", { expression: `(() => { const list = document.querySelector('.brand-list'); const modal = document.querySelector('.modal.show, .modal'); return { modal: !!modal, items: document.querySelectorAll('.brand-item').length, listW: list?.clientWidth, listScrollW: list?.scrollWidth, overX: (modal ? getComputedStyle(modal).overflowX : null), titles: Array.from(document.querySelectorAll('.brand-item__title')).map(e=>e.innerText) }; })()`, returnByValue: true });
console.log("modal:", JSON.stringify(modal.result.value, null, 1));
const shot = await A.send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/brand-modal-new.jpg", Buffer.from(shot.data, "base64"));
A.ws.close();
const B = await open("https://itle.yoo-app.ru/venues/rossiya-g-kazan-ul-meridiannaya-d-1?cb=alias");
const venue = await B.send("Runtime.evaluate", { expression: "({ title: document.title, url: location.pathname, body: document.body.innerText.slice(0,80) })", returnByValue: true });
console.log("venue alias:", JSON.stringify(venue.result.value));
B.ws.close();