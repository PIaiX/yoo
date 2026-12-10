import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://dostapushkin.yoo-app.ru/?cb=mb1")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map(); const errs = [];
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception?.description||"").slice(0,120)); });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(15000);
const info = await send("Runtime.evaluate", { expression: `(() => {
  const b = document.querySelector('.hdr-brand');
  return { title: document.title, brandBtn: !!b, label: b?.innerText.trim(), logo: document.querySelector('.hdr-logo img')?.src, cookies: document.cookie };
})()`, returnByValue: true });
console.log("before:", JSON.stringify(info.result.value, null, 1));
if (info.result.value.brandBtn) {
  await send("Runtime.evaluate", { expression: "document.querySelector('.hdr-brand')?.click()" });
  await sleep(1200);
  const modal = await send("Runtime.evaluate", { expression: `(() => ({ modal: !!document.querySelector('.modal'), items: Array.from(document.querySelectorAll('.brand-item')).map(a => a.innerText.replace(/\\n/g,' | ')).slice(0,6) }))()`, returnByValue: true });
  console.log("modal:", JSON.stringify(modal.result.value, null, 1));
  const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
  fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/multibrand-modal.jpg", Buffer.from(shot.data, "base64"));
  // select KEB HOUSE
  await send("Runtime.evaluate", { expression: `(() => { const a = Array.from(document.querySelectorAll('.brand-item')).find(x => x.innerText.includes('KEB HOUSE')); if (a) { a.click(); return true; } return false; })()`, returnByValue: true });
  await sleep(5000);
  const after = await send("Runtime.evaluate", { expression: `(() => ({ title: document.title, label: document.querySelector('.hdr-brand')?.innerText.trim(), logo: document.querySelector('.hdr-logo img')?.src, cookies: document.cookie }))()`, returnByValue: true });
  console.log("after:", JSON.stringify(after.result.value, null, 1));
  const shot2 = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
  fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/multibrand-after.jpg", Buffer.from(shot2.data, "base64"));
}
console.log("errors:", errs.slice(0,3));
ws.close();