import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("itle.yoo-app.ru"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 0.7, mobile: false });
for (const [route, name] of [["/", "live-home3"], ["/venues/272", "live-venue"], ["/jobs", "live-jobs"], ["/categories", "live-categories"]]) {
  await send("Page.navigate", { url: "https://itle.yoo-app.ru" + route });
  await sleep(7000);
  const height = await send("Runtime.evaluate", { expression: "Math.min(document.body.scrollHeight, 4200)", returnByValue: true });
  const h = Math.max(700, height.result.value);
  const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 72, captureBeyondViewport: true, clip: { x: 0, y: 0, width: 1440, height: h, scale: 0.7 } });
  fs.writeFileSync(`C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/${name}.jpg`, Buffer.from(shot.data, "base64"));
  console.log("shot", route, h);
}
ws.close();