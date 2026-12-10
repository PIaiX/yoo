import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://vo.yoo-app.ru/?cb=coloraudit")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(16000);
const r = await send("Runtime.evaluate", { expression: `(() => {
  const root = getComputedStyle(document.documentElement);
  const main = root.getPropertyValue('--main-color').trim();
  const btn = root.getPropertyValue('--main-color-btn').trim();
  const old = ['rgb(201, 17, 0)','rgb(224, 30, 0)','rgb(0, 171, 85)','rgb(2, 181, 76)','rgb(3, 128, 54)','rgb(255, 5, 5)','rgb(255, 0, 0)','rgb(76, 165, 248)'];
  const out = { main, btn, items: [] };
  for (const el of document.querySelectorAll('body *')) {
    if (out.items.length > 60) break;
    const c = getComputedStyle(el); const r = el.getBoundingClientRect();
    if (r.width < 6 || r.height < 6 || r.bottom < 0 || r.top > window.innerHeight*2) continue;
    const text = (el.innerText || '').trim().slice(0, 40);
    const bg = c.backgroundColor, col = c.color, border = c.borderTopColor;
    if (old.includes(bg) || old.includes(col) || old.includes(border)) {
      const cls = typeof el.className === 'string' ? el.className : '';
      out.items.push({ tag: el.tagName, cls: cls.slice(0,80), text, bg, col, border: border.slice(0,40) });
    }
  }
  return out;
})()`, returnByValue: true });
console.log(JSON.stringify(r.result.value, null, 1));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/colors-vo.jpg", Buffer.from(shot.data, "base64"));
ws.close();