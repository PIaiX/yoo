import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const url = "http://localhost:3100/";
const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 25000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await send("Page.navigate", { url });
await sleep(12000);
const diag = await send("Runtime.evaluate", { expression: `(() => {
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), pos: getComputedStyle(el).position, z: getComputedStyle(el).zIndex, disp: getComputedStyle(el).display, tf: getComputedStyle(el).transform }; };
  const fixed = [];
  document.querySelectorAll('*').forEach(el => {
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed') {
      const b = el.getBoundingClientRect();
      fixed.push({ cls: (el.className||'').toString().slice(0,50), w: Math.round(b.width), h: Math.round(b.height), y: Math.round(b.y), z: cs.zIndex });
    }
  });
  return {
    vw: innerWidth, sw: document.documentElement.scrollWidth, bh: document.body.scrollHeight,
    shell: r(document.querySelector('.it-shell')),
    header: r(document.querySelector('.it-header')),
    bar: r(document.querySelector('.it-header__bar')),
    main: r(document.querySelector('.it-main')),
    dock: r(document.querySelector('.it-dock')),
    drawer: r(document.querySelector('.it-drawer')),
    mega: r(document.querySelector('.it-mega')),
    fixed: fixed.filter(f => f.h > 20),
  };
})()`, returnByValue: true });
console.log(JSON.stringify(diag.result.value, null, 1));
let shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 70 });
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/mob-home.jpg", Buffer.from(shot.data, "base64"));
ws.close();