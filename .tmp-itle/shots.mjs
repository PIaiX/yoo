import fs from "node:fs";

const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find((p) => p.type === "page" && p.url.includes("localhost:3100"));
if (!t) throw new Error("no local tab");
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => {
  ws.addEventListener("open", r, { once: true });
  ws.addEventListener("error", j, { once: true });
});
let id = 0;
const pending = new Map();
ws.addEventListener("message", (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const { res, rej } = pending.get(m.id);
    pending.delete(m.id);
    m.error ? rej(new Error(m.error.message)) : res(m.result);
  }
});
const send = (method, params = {}) =>
  new Promise((res, rej) => {
    const i = ++id;
    pending.set(i, { res, rej });
    ws.send(JSON.stringify({ id: i, method, params }));
  });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", {
  width: 1440,
  height: 900,
  deviceScaleFactor: 0.75,
  mobile: false,
});

const routes = process.argv.slice(2);
for (const route of routes) {
  const file = route === "/" ? "home" : route.replace(/\//g, "_").replace(/^_/, "");
  await send("Page.navigate", { url: `http://localhost:3100${route}` });
  await sleep(6500);
  const height = await send("Runtime.evaluate", {
    expression: "Math.max(document.body.scrollHeight, document.documentElement.scrollHeight)",
    returnByValue: true,
  });
  const h = Math.min(height.result.value || 900, 5000);
  const shot = await send("Page.captureScreenshot", {
    format: "jpeg",
    quality: 72,
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: 1440, height: h, scale: 0.75 },
  });
  fs.writeFileSync(
    `C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/local-${file}.jpg`,
    Buffer.from(shot.data, "base64")
  );
  console.log("shot", route, h);
}
ws.close();
