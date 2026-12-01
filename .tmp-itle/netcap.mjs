import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const page = pages.find(p => p.type === "page" && p.url.includes("/design/"));
if (!page) throw new Error("no design page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.addEventListener("open", res, {once:true}); ws.addEventListener("error", rej, {once:true}); });
let id = 0; const pending = new Map();
const events = [];
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { const {res, rej} = pending.get(msg.id); pending.delete(msg.id); msg.error ? rej(new Error(msg.error.message)) : res(msg.result); }
  else if (msg.method) events.push(msg);
});
const send = (method, params={}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id:i, method, params})); });
await send("Network.enable", { maxPostDataSize: 65536 });
await send("Page.enable");
await send("Page.reload", { ignoreCache: false });
await new Promise(r => setTimeout(r, 12000));
const wants = events.filter(e => e.method === "Network.requestWillBeSent" && /\/api\/files\/|figma\.com\/file\/|view/.test(e.params.request.url));
const list = wants.map(e => ({ id: e.params.requestId, method: e.params.request.method, url: e.params.request.url.slice(0,140), postData: e.params.request.postData ? e.params.request.postData.slice(0,300) : undefined }));
console.log(JSON.stringify(list, null, 1).slice(0, 4000));
const responses = events.filter(e => e.method === "Network.responseReceived" && /\/api\/files\//.test(e.params.response.url));
console.log("responses:", responses.map(r => ({url: r.params.response.url, status: r.params.response.status, mime: r.params.response.mimeType, size: r.params.response.headers["content-length"]})));
for (const r of responses.slice(0,3)) {
  try {
    const body = await send("Network.getResponseBody", { requestId: r.params.requestId });
    console.log("body len", body.body.length, "b64", body.base64Encoded);
    fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/figma-file-body.txt", body.body);
    console.log("head:", body.body.slice(0, 300));
  } catch (e) { console.log("body err", e.message); }
}
ws.close();