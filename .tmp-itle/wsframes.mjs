const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const page = pages.find(p => p.type === "page" && p.url.includes("/design/"));
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.addEventListener("open", res, {once:true}); ws.addEventListener("error", rej, {once:true}); });
let id = 0; const pending = new Map(); const frames = []; const created = [];
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { const {res, rej} = pending.get(msg.id); pending.delete(msg.id); msg.error ? rej(new Error(msg.error.message)) : res(msg.result); }
  else if (msg.method === "Network.webSocketFrameReceived") frames.push(msg.params);
  else if (msg.method === "Network.webSocketCreated") created.push(msg.params.url);
});
const send = (method, params={}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id:i, method, params})); });
await send("Network.enable");
await send("Page.enable");
await send("Page.reload", {});
await new Promise(r => setTimeout(r, 12000));
console.log("sockets:", created.map(u => u.slice(0,100)));
console.log("frames:", frames.length);
const sizes = frames.map(f => f.response.payloadData.length).sort((a,b)=>b-a).slice(0,10);
console.log("largest:", sizes);
for (const f of frames.slice(0, 8)) console.log("op", f.response.opcode, "len", f.response.payloadData.length, "head", String(f.response.payloadData).slice(0, 160).replace(/\n/g, " "));
ws.close();