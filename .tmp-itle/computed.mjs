const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100"));
if (!t) { console.log("no tab"); process.exit(0); }
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const r = await send("Runtime.evaluate", { expression: `(() => {
  const cs = (el) => el ? getComputedStyle(el) : null;
  const html = document.documentElement, body = document.body;
  const shell = document.querySelector('.it-shell'), header = document.querySelector('.it-header');
  return {
    htmlClass: html.className, dataTheme: html.dataset.theme, dataBs: html.dataset.bsTheme, dataTpl: html.dataset.template,
    htmlBg: cs(html).backgroundColor, bodyBg: cs(body).backgroundColor, shellBg: shell ? cs(shell).backgroundColor : null,
    headerBg: header ? cs(header).backgroundColor : null,
    headerPos: header ? cs(header).position : null,
    dockDisplay: document.querySelector('.it-dock') ? cs(document.querySelector('.it-dock')).display : null,
    cssLinks: Array.from(document.querySelectorAll('link[rel=stylesheet]')).map(l => l.href.split('/').pop()),
    mainPad: cs(document.querySelector('.it-main')).paddingTop,
  };
})()`, returnByValue: true });
console.log(JSON.stringify(r.result.value, null, 1));
ws.close();