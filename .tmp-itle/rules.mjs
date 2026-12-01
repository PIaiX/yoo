const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const r = await send("Runtime.evaluate", { expression: `(() => {
  const header = document.querySelector('.it-header');
  const out = [];
  for (const sheet of document.styleSheets) {
    let rules; try { rules = sheet.cssRules } catch { continue }
    for (const rule of rules || []) {
      if (rule.type !== 1) continue;
      try {
        if (header.matches(rule.selectorText)) {
          const bg = rule.style && (rule.style.background || rule.style.backgroundColor);
          if (bg) out.push({ href: (sheet.href||'inline').split('/').pop(), sel: rule.selectorText.slice(0,80), bg });
        }
      } catch {}
    }
  }
  return out;
})()`, returnByValue: true });
console.log(JSON.stringify(r.result.value, null, 1));
ws.close();