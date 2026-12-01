import { connect, ensureRow } from "./figma-ui.mjs";
import fs from "node:fs";
import path from "node:path";

const OUT = "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/exports";
fs.mkdirSync(OUT, { recursive: true });

const frames = JSON.parse(fs.readFileSync(path.join(OUT, "frames.json"), "utf8"));

const log = (msg) => {
  const line = `[${new Date().toISOString()}] ${msg}`;
  console.log(line);
  fs.appendFileSync(path.join(OUT, "batch.log"), line + "\n");
};

const s = await connect();
await s.send("Page.bringToFront");
await s
  .send("Browser.grantPermissions", {
    permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"],
    origin: "https://www.figma.com",
  })
  .catch(() => {});

const selectedName = () =>
  s.ev(`(() => {
    const p = document.querySelector('[data-testid="properties-panel"]');
    const t = p ? p.innerText : "";
    const m = t.match(/Request access\\n([^\\n]+)/);
    return m ? m[1] : t.slice(0, 60);
  })()`);

const clearClipboard = () =>
  s.ev(`navigator.clipboard.writeText("__cleared__").then(() => "ok").catch(e => "ERR " + e.message)`);

const readClipboardImage = () =>
  s.ev(`(async () => {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        if (item.types.includes('image/png')) {
          const blob = await item.getType('image/png');
          const buf = new Uint8Array(await blob.arrayBuffer());
          let out = ""; const CH = 0x8000;
          for (let i = 0; i < buf.length; i += CH) out += String.fromCharCode.apply(null, buf.subarray(i, i + CH));
          window.__pngB64 = btoa(out);
          return "ok:" + window.__pngB64.length;
        }
      }
      return "no-image";
    } catch (e) { return "ERR " + e.message; }
  })()`);

const saveB64 = async (outPath) => {
  const len = await s.ev("window.__pngB64.length");
  const chunks = [];
  for (let off = 0; off < len; off += 4_000_000) {
    chunks.push(await s.ev(`window.__pngB64.slice(${off}, ${off + 4_000_000})`));
  }
  fs.writeFileSync(outPath, Buffer.from(chunks.join(""), "base64"));
  await s.ev("window.__pngB64 = null");
  return fs.statSync(outPath).size;
};

const only = process.argv.slice(2);

for (const [nodeId, slug] of frames) {
  if (only.length && !only.includes(slug)) continue;
  const out = path.join(OUT, `${slug}.png`);
  if (fs.existsSync(out) && fs.statSync(out).size > 2000) {
    log(`skip ${slug}`);
    continue;
  }
  try {
    const ok = await ensureRow(s, nodeId);
    if (!ok) { log(`FAIL row ${slug} ${nodeId}`); continue; }
    const rect = await s.ev(`(() => {
      const row = document.querySelector('[data-testid="${nodeId}-layers-panel-row"]');
      if (!row) return null;
      const kids = Array.from(row.querySelectorAll('*')).map(el => ({ el, r: el.getBoundingClientRect() })).filter(x => x.r.height > 8 && x.r.width > 20);
      if (!kids.length) return null;
      kids[kids.length - 1].el.scrollIntoView({ block: "center" });
      const r = kids[kids.length - 1].el.getBoundingClientRect();
      return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
    })()`);
    if (!rect) { log(`FAIL rect ${slug}`); continue; }
    for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
      await s.send("Input.dispatchMouseEvent", { type, x: rect.x, y: rect.y, button: "left", clickCount: 1 });
      await s.sleep(80);
    }
    await s.sleep(700);
    const name = await selectedName();
    await clearClipboard();
    await s.sleep(300);
    await s.send("Input.dispatchKeyEvent", { type: "keyDown", key: "C", code: "KeyC", windowsVirtualKeyCode: 67, nativeVirtualKeyCode: 67, modifiers: 10 });
    await s.send("Input.dispatchKeyEvent", { type: "keyUp", key: "C", code: "KeyC", windowsVirtualKeyCode: 67, nativeVirtualKeyCode: 67, modifiers: 10 });
    let res = "";
    for (let i = 0; i < 15; i++) {
      await s.sleep(500);
      res = await readClipboardImage();
      if (typeof res === "string" && res.startsWith("ok:")) break;
    }
    if (typeof res === "string" && res.startsWith("ok:")) {
      const bytes = await saveB64(out);
      log(`saved ${slug} ${bytes} (panel=${String(name).slice(0, 40)})`);
    } else {
      log(`FAIL copy ${slug} panel=${String(name).slice(0, 40)} res=${res}`);
    }
  } catch (e) {
    log(`ERR ${slug} ${e.message}`);
  }
}
s.close();
log("done");
