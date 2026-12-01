const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const page = pages.find(p => p.type === "page" && p.url.includes("/design/"));
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.addEventListener("open", res, {once:true}); ws.addEventListener("error", rej, {once:true}); });
let id = 0; const pending = new Map(); const ctxs = [];
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { const {res, rej} = pending.get(msg.id); pending.delete(msg.id); msg.error ? rej(new Error(msg.error.message)) : res(msg.result); }
  else if (msg.method === "Runtime.executionContextCreated") ctxs.push(msg.params.context);
});
const send = (method, params={}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id:i, method, params})); });
await send("Page.enable"); await send("Runtime.enable");
await new Promise(r => setTimeout(r, 2000));
const tree = await send("Page.getFrameTree");
console.log("frames:", JSON.stringify(tree.frameTree, (k,v) => k === "frame" ? {id: v.id, url: v.url.slice(0,80), name: v.name} : (k==="childFrames"? v.map(c=>({id:c.frame.id,url:c.frame.url.slice(0,80)})) : v)).slice(0,1500));
console.log("contexts:", ctxs.map(c => ({id: c.id, origin: c.origin, name: c.name, aux: c.auxData && c.auxData.frameId})).slice(0,40));
for (const c of ctxs) {
  try {
    const r = await send("Runtime.evaluate", { expression: "({fig: typeof figma, keys: typeof figma !== 'undefined' ? Object.keys(figma).slice(0,10) : null, href: (typeof location !== 'undefined' ? location.href : null)})", contextId: c.id, returnByValue: true });
    if (r.result && r.result.value) console.log("ctx", c.id, c.origin, JSON.stringify(r.result.value));
  } catch (e) { /* context gone */ }
}
ws.close();