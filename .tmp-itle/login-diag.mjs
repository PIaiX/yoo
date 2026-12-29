import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://yakinori.ru/login?cb=diag")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map(); const errs=[];
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception?.description||"").slice(0,160)); });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1553, height: 946, deviceScaleFactor: 1, mobile: false });
await sleep(15000);
const r = await send("Runtime.evaluate", { expression: `(() => {
  const body = getComputedStyle(document.body), html = getComputedStyle(document.documentElement), auth = document.querySelector('.auth-page'), ap = auth ? getComputedStyle(auth) : null;
  const canv = Array.from(document.querySelectorAll('canvas')).map(c => ({ z: getComputedStyle(c).zIndex, pos: getComputedStyle(c).position, cls: c.className, w: c.width, h: c.height }));
  const bgs = [];
  for (const el of document.querySelectorAll('body *')) { const s = getComputedStyle(el); if ((s.backgroundImage && s.backgroundImage !== 'none') || (s.backgroundColor && !['rgba(0, 0, 0, 0)','transparent','rgb(0, 0, 0)'].includes(s.backgroundColor) && el.getBoundingClientRect().width > 1200)) bgs.push({ tag: el.tagName, cls: (typeof el.className === 'string' ? el.className : '').slice(0,60), bg: s.backgroundColor, img: s.backgroundImage.slice(0,100), z: s.zIndex }); }
  return { title: document.title, theme: document.documentElement.getAttribute('data-bs-theme'), tmpl: document.documentElement.getAttribute('data-template'), htmlClass: document.documentElement.className, bodyBg: body.backgroundColor, bodyImg: body.backgroundImage, htmlBg: html.backgroundColor, authBg: ap?.backgroundColor, authImg: ap?.backgroundImage, canv, bgs: bgs.slice(0,15) };
})()`, returnByValue: true });
console.log(JSON.stringify(r.result.value, null, 1));
console.log("errs:", errs.slice(0,2));
const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/yakinori-login.jpg", Buffer.from(shot.data, "base64"));
ws.close();