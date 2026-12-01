/**
 * UI-level Figma driver (view-only fallback).
 * Usage: node figma-ui.mjs <cmd> [args...]
 *   pages
 *   rows
 *   select <nodeId>
 *   export <nodeId> <outName>
 *   shot <outPath>
 */
import fs from "node:fs";

const base = "http://127.0.0.1:9333";

export async function connect(match = (p) => p.url.includes("/design/")) {
  const pages = await (await fetch(base + "/json/list")).json();
  const page = pages.find((p) => p.type === "page" && match(p));
  if (!page) throw new Error("no matching figma tab");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.addEventListener("open", res, { once: true });
    ws.addEventListener("error", rej, { once: true });
  });
  let id = 0;
  const pending = new Map();
  ws.addEventListener("message", (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const { res, rej } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? rej(new Error(m.error.message)) : res(m.result);
    }
  });
  const send = (method, params = {}) =>
    new Promise((res, rej) => {
      const i = ++id;
      pending.set(i, { res, rej });
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  const ev = async (expr) => {
    const r = await send("Runtime.evaluate", {
      expression: expr,
      returnByValue: true,
      awaitPromise: true,
      userGesture: true,
    });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 800));
    return r.result.value;
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  return { ws, send, ev, sleep, close: () => ws.close() };
}

const clickAt = async (s, x, y) => {
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
    await s.send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
    await s.sleep(70);
  }
};

export async function ensureRow(s, nodeId) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const has = await s.ev(`!!document.querySelector('[data-testid="${nodeId}-layers-panel-row"]')`);
    if (has) return true;
    const panel = await s.ev(`(() => {
      const el = document.querySelector('[data-testid="left-panel-body"]');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
    })()`);
    if (!panel) return false;
    await s.send("Input.dispatchMouseEvent", {
      type: "mouseWheel",
      x: panel.x,
      y: panel.y,
      deltaX: 0,
      deltaY: attempt < 20 ? 600 : -600,
      button: "none",
    });
    await s.sleep(220);
  }
  return false;
}

export async function selectNode(s, nodeId) {
  await ensureRow(s, nodeId);
  const prep = await s.ev(`(() => {
    const row = document.querySelector('[data-testid="${nodeId}-layers-panel-row"]');
    if (!row) return "no row";
    const kids = Array.from(row.querySelectorAll('*')).map(el => ({ el, r: el.getBoundingClientRect() })).filter(x => x.r.height > 8 && x.r.width > 20);
    if (!kids.length) return "no box";
    kids[kids.length - 1].el.scrollIntoView({ block: "center" });
    return "ok";
  })()`);
  if (prep !== "ok") return prep;
  await s.sleep(500);
  const rect = await s.ev(`(() => {
    const row = document.querySelector('[data-testid="${nodeId}-layers-panel-row"]');
    const kids = Array.from(row.querySelectorAll('*')).map(el => ({ el, r: el.getBoundingClientRect() })).filter(x => x.r.height > 8 && x.r.width > 20);
    if (!kids.length) return null;
    const r = kids[kids.length - 1].el.getBoundingClientRect();
    return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) };
  })()`);
  if (!rect) return "no rect";
  await clickAt(s, rect.x, rect.y);
  await s.sleep(700);
  return "ok";
}

export async function readPanel(s) {
  return s.ev(`(() => {
    const p = document.querySelector('[data-testid="properties-panel"], [data-testid="right-panel"]') || document.body;
    return p.innerText.slice(0, 4000);
  })()`);
}

export async function zoomToSelection(s) {
  await s.send("Input.dispatchKeyEvent", { type: "keyDown", key: "2", code: "Digit2", windowsVirtualKeyCode: 50, nativeVirtualKeyCode: 50, modifiers: 8, text: "2" });
  await s.send("Input.dispatchKeyEvent", { type: "keyUp", key: "2", code: "Digit2", windowsVirtualKeyCode: 50, nativeVirtualKeyCode: 50, modifiers: 8 });
  await s.sleep(1200);
}

export async function screenshot(s, outPath) {
  const shot = await s.send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(outPath, Buffer.from(shot.data, "base64"));
  return outPath;
}

/** Copy the selected node as PNG (Ctrl+Shift+C) and read it from the clipboard. */
export async function copyPng(s, nodeId, outPath) {
  const r = await selectNode(s, nodeId);
  if (r !== "ok") throw new Error(r);
  await s.send("Input.dispatchKeyEvent", { type: "keyDown", key: "C", code: "KeyC", windowsVirtualKeyCode: 67, nativeVirtualKeyCode: 67, modifiers: 10 });
  await s.send("Input.dispatchKeyEvent", { type: "keyUp", key: "C", code: "KeyC", windowsVirtualKeyCode: 67, nativeVirtualKeyCode: 67, modifiers: 10 });
  await s.sleep(1500);
  const len = await s.ev(`(async () => {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        if (item.types.includes('image/png')) {
          const blob = await item.getType('image/png');
          const buf = new Uint8Array(await blob.arrayBuffer());
          window.__pngB64 = btoa(String.fromCharCode(...buf));
          return window.__pngB64.length;
        }
      }
      return -1;
    } catch (e) { return "ERR " + e.message; }
  })()`);
  if (typeof len === "number" && len > 0) {
    const chunks = [];
    for (let off = 0; off < len; off += 4_000_000) {
      chunks.push(await s.ev(`window.__pngB64.slice(${off}, ${off + 4_000_000})`));
    }
    fs.writeFileSync(outPath, Buffer.from(chunks.join(""), "base64"));
    await s.ev("window.__pngB64 = null");
    return { path: outPath, bytes: fs.statSync(outPath).size };
  }
  return { error: len };
}

async function main() {
  const [cmd, ...args] = process.argv.slice(2);
  const s = await connect();
  try {
    if (cmd === "pages") {
      const rows = await s.ev(`Array.from(document.querySelectorAll('[data-testid="PagesRowWrapper"]')).map(el => el.innerText.trim())`);
      console.log(JSON.stringify(rows));
    } else if (cmd === "rows") {
      const rows = await s.ev(`Array.from(document.querySelectorAll('[data-testid$="-layers-panel-row"]')).map(el => ({ id: el.getAttribute('data-testid').replace('-layers-panel-row',''), name: el.innerText.trim() })).filter(r => r.name)`);
      console.log(JSON.stringify(rows, null, 1));
    } else if (cmd === "select") {
      console.log(await selectNode(s, args[0]));
    } else if (cmd === "panel") {
      console.log(await readPanel(s));
    } else if (cmd === "zoom") {
      await zoomToSelection(s);
      console.log("zoomed");
    } else if (cmd === "shot") {
      console.log(await screenshot(s, args[0]));
    } else if (cmd === "export") {
      const [nodeId, outName] = args;
      const r = await selectNode(s, nodeId);
      if (r !== "ok") throw new Error(r);
      const info = await s.ev(`(() => {
        const btns = Array.from(document.querySelectorAll('button')).filter(b => /^Export /.test((b.innerText||'').trim()));
        return btns.map(b => ({ text: b.innerText.trim(), r: (() => { const x = b.getBoundingClientRect(); return { x: Math.round(x.x + x.width/2), y: Math.round(x.y + x.height/2) }; })() }));
      })()`);
      console.log("export buttons", JSON.stringify(info));
      if (!info.length) throw new Error("no export button");
      const b = info[0];
      await clickAt(s, b.r.x, b.r.y);
      console.log("clicked", b.text);
    } else {
      console.log("unknown cmd");
    }
  } finally {
    s.close();
  }
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}`) {
  main().catch((e) => {
    console.error("ERR", e.message);
    process.exit(1);
  });
}
