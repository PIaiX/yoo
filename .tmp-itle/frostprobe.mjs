const base = "http://127.0.0.1:9333";
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://test.yoo-app.ru/?cb=frost1")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 60000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(14000);
const r = await send("Runtime.evaluate", { expression: `(() => {
  const card = document.querySelector('.mc .product');
  if (!card) return { card: false };
  const chain = [];
  let el = card.querySelector('img')?.parentElement;
  for (let i = 0; el && i < 5; i++, el = el.parentElement) {
    const cs = getComputedStyle(el);
    const af = getComputedStyle(el, '::after');
    chain.push({ cls: el.className, tag: el.tagName, pos: cs.position, afterContent: af.content, afterBg: (af.backgroundImage||'').slice(0,60), afterH: af.height });
  }
  return { card: true, html: card.outerHTML.slice(0,300), chain };
})()`, returnByValue: true });
console.log(JSON.stringify(r.result.value, null, 1));
const fr = await send("Runtime.evaluate", { expression: `(async () => { const r = await fetch('/imgs/frost-overlay.png'); return { status: r.status, type: r.headers.get('content-type'), len: (await r.blob()).size }; })()`, returnByValue: true, awaitPromise: true });
console.log("frost file:", JSON.stringify(fr.result.value));
ws.close();