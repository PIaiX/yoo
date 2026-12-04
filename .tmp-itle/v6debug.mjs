const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("test.yoo-app.ru") && p.url.includes("cb=v6"));
if (!t) { console.log("no tab"); process.exit(1); }
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 30000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
// navigate home and select Monday
await send("Page.navigate", { url: "https://test.yoo-app.ru/?cb=v6c" });
await sleep(9000);
await send("Runtime.evaluate", { expression: "Array.from(document.querySelectorAll('.mc__day')).find(b=>b.innerText.includes('07.12'))?.click()" });
await sleep(800);
const info = await send("Runtime.evaluate", { expression: `(() => {
  const cards = Array.from(document.querySelectorAll('.mc__card-wrap'));
  return cards.map(c => ({
    badge: c.querySelector('.mc__badge')?.innerText.replace(/\\n/g,' '),
    buttons: Array.from(c.querySelectorAll('.product button')).map(b => ({ cls: b.className, disabled: b.disabled, text: b.innerText.trim().slice(0,20) }))
  }));
})()`, returnByValue: true });
console.log(JSON.stringify(info.result.value, null, 1));
ws.close();