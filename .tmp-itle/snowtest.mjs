import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("itle.yoo-app.ru"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 30000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
let shot = await send("Page.captureScreenshot", { format: "png" });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/snow-before.png", Buffer.from(shot.data, "base64"));
// inject: body + shell transparent
await send("Runtime.evaluate", { expression: `(() => { const st = document.createElement('style'); st.id='snowtest'; st.textContent = 'html[data-template="itle"] body{background:transparent!important} html[data-template="itle"] .it-shell{background:transparent!important}'; document.head.appendChild(st); return { body: getComputedStyle(document.body).backgroundColor, shell: getComputedStyle(document.querySelector('.it-shell')).backgroundColor, html: getComputedStyle(document.documentElement).backgroundColor }; })()`, returnByValue: true });
await sleep(700);
shot = await send("Page.captureScreenshot", { format: "png" });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/snow-after.png", Buffer.from(shot.data, "base64"));
ws.close();