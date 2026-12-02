const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100/login"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 30000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
await send("DOM.enable"); await send("CSS.enable");
const doc = await send("DOM.getDocument", { depth: -1 });
const q = await send("DOM.querySelector", { nodeId: doc.root.nodeId, selector: ".auth-check__box" });
const styles = await send("CSS.getMatchedStylesForNode", { nodeId: q.nodeId });
const rules = [];
for (const item of styles.matchedCSSRules || []) {
  const sel = item.rule.selectorList?.text;
  const props = (item.rule.style.cssProperties || []).filter(p => p.name === "background" || p.name === "background-color" || p.name === "border-color" || p.name === "border");
  if (props.length) rules.push({ sel, props: props.map(p => `${p.name}:${p.value}${p.important ? " !important" : ""}`) });
}
console.log(JSON.stringify(rules, null, 1));
const val = await send("Runtime.evaluate", { expression: "getComputedStyle(document.querySelector('.auth-check__box')).getPropertyValue('--auth-accent')", returnByValue: true });
console.log("accent var:", JSON.stringify(val.result.value));
ws.close();