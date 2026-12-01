const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map(); const reqs = []; const cons = []; const exs = [];
ws.addEventListener("message", (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
  else if (m.method === "Network.responseReceived" && m.params.type === "Script") reqs.push(m.params.response.status + " " + m.params.response.url.slice(0, 120));
  else if (m.method === "Runtime.consoleAPICalled") cons.push((m.params.args||[]).map(a=>a.value||a.description||"").join(" ").slice(0,200));
  else if (m.method === "Runtime.exceptionThrown") exs.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || "").slice(0,300));
});
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Network.enable"); await send("Runtime.enable"); await send("Page.enable");
await send("Page.reload", { ignoreCache: true });
await new Promise(r => setTimeout(r, 12000));
const info = await send("Runtime.evaluate", { expression: "({scripts: Array.from(document.scripts).map(s=>s.src.slice(0,90)).filter(Boolean), next: typeof window.next, data: typeof window.__NEXT_DATA__, err: window.__next_error__ || null})", returnByValue: true });
console.log("scripts:", JSON.stringify(info.result.value.scripts, null, 1).slice(0,1500));
console.log("console:", cons.slice(0,10));
console.log("exceptions:", exs.slice(0,5));
console.log("responses:", reqs.slice(0,20));
ws.close();