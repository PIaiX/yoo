const base = "http://127.0.0.1:9333";
async function tab(url) {
  const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
  const t = await res.json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
  let id = 0; const pending = new Map(); const errs=[];
  ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception?.description||"").slice(0,200)); });
  const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await sleep(15000);
  return { ws, send, sleep, errs };
}
const I = await tab("https://itle.yoo-app.ru/?cb=colorsnew");
const c = await I.send("Runtime.evaluate", { expression: `(() => {
  const root = getComputedStyle(document.documentElement);
  const el = document.querySelector('.it-btn--red, .it-header a.is-active, .it-dock__item.is-active, .it-brand__mark');
  const c = el ? getComputedStyle(el) : null;
  return { main: root.getPropertyValue('--main-color').trim(), red: root.getPropertyValue('--it-red').trim(), redBright: root.getPropertyValue('--it-red-bright').trim(), el: el?.className, bg: c?.backgroundColor, color: c?.color, frame: !!document.querySelector('.home-frame') };
})()`, returnByValue: true });
console.log("itle colors:", JSON.stringify(c.result.value));
// simulate backend color change
await I.send("Runtime.evaluate", { expression: "document.documentElement.style.setProperty('--main-color', '#00ff00'); document.documentElement.style.setProperty('--main-color-btn', '#00ff00')" });
await I.sleep(300);
console.log("itle after override:", JSON.stringify((await I.send("Runtime.evaluate", { expression: `(() => { const el=document.querySelector('.it-btn--red, .it-brand__mark'); const r=getComputedStyle(document.documentElement); const c=el?getComputedStyle(el):null; return {red:r.getPropertyValue('--it-red').trim(), bg:c?.backgroundColor, color:c?.color}; })()`, returnByValue: true })).result.value));
console.log("errors:", I.errs.slice(0,3));
I.ws.close();
const H = await tab("https://vo.yoo-app.ru/?cb=framecheck");
const h = await H.send("Runtime.evaluate", { expression: "({ frame: !!document.querySelector('.home-frame'), widgets: document.querySelectorAll('.home-frame__widget').length, title: document.title })", returnByValue: true });
console.log("home frame after load:", JSON.stringify(h.result.value));
H.ws.close();