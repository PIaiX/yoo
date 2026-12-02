const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const t = pages.find(p => p.type === "page" && p.url.includes("localhost:3100/login"));
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params = {}, ms = 30000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const r = await send("Runtime.evaluate", { expression: `(async () => {
  const res = await fetch("https://api.yooapp.ru/auth/login?projectName=itle.yoo-app.ru", { method: "POST", headers: { "Content-Type": "application/json", versionapi: "v2", projectname: "itle.yoo-app.ru", device: JSON.stringify({brand:"Next",osName:"Web",osVersion:"0",language:"ru",lang:"ru"}) }, body: JSON.stringify({ phone: "79999999999", password: "wrong-password" }) });
  return { status: res.status, body: await res.text() };
})()`, returnByValue: true, awaitPromise: true });
console.log(JSON.stringify(r.result.value));
ws.close();