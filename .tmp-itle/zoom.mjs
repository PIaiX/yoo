const base = "http://127.0.0.1:9333";
const pages = await (await fetch(base + "/json/list")).json();
const page = pages.find(p => p.type === "page" && p.url.includes("7yVcem1cMGpgR3TEJimdOh"));
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.addEventListener("open", res, {once:true}); ws.addEventListener("error", rej, {once:true}); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const {res, rej} = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } });
const send = (method, params={}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id:i, method, params})); });
const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true, userGesture: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value; };
await send("Page.enable");
// click the header layer row
const ok = await ev(`(() => { const el = document.querySelector('[data-testid="204:433-layers-panel-row"]'); if (!el) return "no row"; const r = el.getBoundingClientRect(); return {x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2), text: el.innerText}; })()`);
console.log("row", JSON.stringify(ok));
if (ok && ok.x) {
  for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await send("Input.dispatchMouseEvent", { type, x: ok.x, y: ok.y, button: "left", clickCount: 1 }); await new Promise(r=>setTimeout(r,80)); }
  await new Promise(r=>setTimeout(r,800));
  for (const mods of [1]) {
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "2", code: "Digit2", windowsVirtualKeyCode: 50, nativeVirtualKeyCode: 50, modifiers: 8, text: "2" });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "2", code: "Digit2", windowsVirtualKeyCode: 50, nativeVirtualKeyCode: 50, modifiers: 8 });
  }
  await new Promise(r=>setTimeout(r,1500));
  const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 85 });
  const fs = await import("node:fs");
  fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/header-zoom.jpg", Buffer.from(shot.data, "base64"));
  const sel = await ev("document.body.innerText.slice(0,400)");
  console.log("body", sel);
}
ws.close();