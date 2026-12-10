const base = "http://127.0.0.1:9333";
async function grab(url) {
  const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
  const t = await res.json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
  let id = 0; const pending = new Map();
  ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
  const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await sleep(15000);
  const r = await send("Runtime.evaluate", { expression: `(() => {
    const root = getComputedStyle(document.documentElement);
    const vars = ['--main-color','--main-color-btn','--main-color-outline','--bg-btn','--bg-main','--main-color-text','--main-color-text-title'];
    const out = { vars: {} }; vars.forEach(v => out.vars[v] = root.getPropertyValue(v).trim());
    const sels = ['.hdr-tab.active','.hdr-address__icon','.hdr-profile svg','.hdr-logo','.btn-primary','.btn-40','.btn-main','.btn-deepgreen','.btn-green','.product .btn-cart','.mc__badge','.mc__days button.active','.slick-dots li.slick-active button:before','footer','.site-header'];
    out.sel = {};
    for (const s of sels) { const el=document.querySelector(s); if(el){ const c=getComputedStyle(el); out.sel[s]={color:c.color,bg:c.backgroundColor,border:c.borderColor,fill:c.fill}; } }
    const all = Array.from(document.querySelectorAll('button,a,.btn,.badge,[class*=active]')).slice(0,1500);
    const hard = {};
    for (const el of all) {
      const c=getComputedStyle(el); const key = c.backgroundColor+' | '+c.color;
      if (c.backgroundColor && !['rgba(0, 0, 0, 0)','transparent'].includes(c.backgroundColor) && c.backgroundColor !== 'rgb(255, 255, 255)') {
        hard[key]=(hard[key]||0)+1;
      }
    }
    out.hard = Object.entries(hard).sort((a,b)=>b[1]-a[1]).slice(0,15);
    return out;
  })()`, returnByValue: true });
  console.log(url, JSON.stringify(r.result.value, null, 1));
  const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
  return { ws, shot };
}
const a = await grab("https://test.yoo-app.ru/?cb=colors");
(await import("node:fs")).writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/colors-test.jpg", Buffer.from(a.shot.data, "base64"));
a.ws.close();