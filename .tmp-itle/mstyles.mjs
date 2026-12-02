const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("itle.yoo-app.ru/categories"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 30000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout " + method)); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
await send("DOM.enable"); await send("CSS.enable");
const doc = await send("DOM.getDocument", { depth: -1 });
const q = await send("DOM.querySelector", { nodeId: doc.root.nodeId, selector: ".it-product__add svg" });
const styles = await send("CSS.getMatchedStylesForNode", { nodeId: q.nodeId });
const rules = [];
for (const item of styles.matchedCSSRules || []) {
  const sel = item.rule.selectorList?.text;
  for (const prop of item.rule.style.cssProperties || []) {
    if (prop.name === "width" || prop.name === "height") rules.push({ sel, name: prop.name, value: prop.value, important: prop.important });
  }
}
console.log(JSON.stringify(rules, null, 1));
const inline = styles.inlineStyle;
console.log("inline:", inline ? JSON.stringify(inline.cssProperties) : null);
ws.close();