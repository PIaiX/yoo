import fs from "node:fs";
const base = "http://127.0.0.1:9333";
async function probe(url, file) {
  const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
  const t = await res.json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
  let id = 0; const pending = new Map(); const errs=[];
  ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception?.description||"").slice(0,120)); });
  const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await sleep(13000);
  const r = await send("Runtime.evaluate", { expression: `(() => { const p=document.querySelector('.hdr-profile'); return { hat: p ? getComputedStyle(p,'::after').content : null, homeFrame: !!document.querySelector('.home-frame'), shell: !!document.querySelector('.shell-fallback'), deliveryLoader: !!document.querySelector('.delivery-loader'), spinner: document.querySelectorAll('.route-loading__spinner').length, title: document.title, text: document.body.innerText.slice(0,70) }; })()`, returnByValue: true });
  console.log(url, JSON.stringify(r.result.value), "errs", errs.length);
  const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
  fs.writeFileSync(file, Buffer.from(shot.data, "base64"));
  ws.close();
}
await probe("https://yakinori.ru/?cb=noloaders", "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/home-final-noloaders.jpg");
await probe("https://itle.yoo-app.ru/?cb=noloaders", "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/itle-final-noloaders.jpg");