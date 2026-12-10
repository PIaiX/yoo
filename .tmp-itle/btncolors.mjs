const base = "http://127.0.0.1:9333";
async function probe(url) {
  const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
  const t = await res.json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
  let id = 0; const pending = new Map();
  ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
  const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  await send("Page.enable"); await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await sleep(15000);
  const r = await send("Runtime.evaluate", { expression: `(() => {
    const main = getComputedStyle(document.documentElement).getPropertyValue('--main-color').trim();
    const btn = getComputedStyle(document.documentElement).getPropertyValue('--main-color-btn').trim();
    const out=[];
    for (const el of document.querySelectorAll('button, .btn, a.btn, [class*=btn-]')) {
      const r=el.getBoundingClientRect(); if(r.width<10||r.height<10||r.top>window.innerHeight*2) continue;
      const c=getComputedStyle(el); const cls=typeof el.className==='string'?el.className:'';
      if(c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.borderTopColor !== 'rgba(0, 0, 0, 0)') {
        out.push({cls:cls.slice(0,60), text:(el.innerText||'').trim().slice(0,25), bg:c.backgroundColor, col:c.color, border:c.borderTopColor});
      }
      if(out.length>40) break;
    }
    return {main,btn,out};
  })()`, returnByValue: true });
  console.log(url, JSON.stringify(r.result.value, null, 1));
  ws.close();
}
await probe("https://vo.yoo-app.ru/?cb=btncolors");
await probe("https://test.yoo-app.ru/?cb=btncolors");