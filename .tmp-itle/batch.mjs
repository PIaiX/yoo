import { connect, ensureRow, selectNode } from "./figma-ui.mjs";
import fs from "node:fs";
import path from "node:path";

const OUT = "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/exports";
fs.mkdirSync(OUT, { recursive: true });

const frames = [
  ["2:2", "home"],
  ["204:1034", "menu"],
  ["205:2000", "interior"],
  ["255:814", "location"],
  ["241:480", "dish-modal"],
  ["685:2331", "checkout"],
  ["212:910", "checkout-2"],
  ["209:918", "events"],
  ["251:1071", "bonuses"],
  ["253:697", "jobs"],
  ["253:1025", "sales"],
  ["253:1296", "delivery"],
  ["253:1627", "reviews"],
  ["253:2043", "contacts"],
  ["207:2555", "addresses"],
  ["685:1919", "addons"],
  ["685:4488", "404"],
  ["211:703", "cart"],
  ["212:1532", "order-done"],
  ["209:1276", "event-page"],
  ["1:1601", "sale-terms"],
  ["209:588", "about"],
  ["253:2488", "reserve"],
  ["685:3042", "address-pickup"],
  ["685:2812", "address-delivery"],
  ["301:1141", "home-mob"],
  ["102:2601", "menu-mob"],
  ["104:10016", "header-menu-mob"],
  ["102:5857", "location-mob"],
  ["102:9436", "dish-modal-mob"],
];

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

const readClipboardImage = async () => {
  const res = await s.ev(`(async () => {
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
  return res;
};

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

for (const [nodeId, slug] of frames) {
  const out = path.join(OUT, `${slug}.png`);
  if (fs.existsSync(out) && fs.statSync(out).size > 1000) {
    log(`skip ${slug}`);
    continue;
  }
  try {
    const ok = await ensureRow(s, nodeId);
    if (!ok) { log(`FAIL row ${slug} ${nodeId}`); continue; }
    const sel = await selectNode(s, nodeId);
    if (sel !== "ok") { log(`FAIL select ${slug} ${sel}`); continue; }
    for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
      await s.send("Input.dispatchMouseEvent", { type, x: 700, y: 700, button: "left", clickCount: 1 });
      await s.sleep(50);
    }
    await s.sleep(300);
    await s.send("Input.dispatchKeyEvent", { type: "keyDown", key: "C", code: "KeyC", windowsVirtualKeyCode: 67, nativeVirtualKeyCode: 67, modifiers: 10 });
    await s.send("Input.dispatchKeyEvent", { type: "keyUp", key: "C", code: "KeyC", windowsVirtualKeyCode: 67, nativeVirtualKeyCode: 67, modifiers: 10 });
    await s.sleep(1200);
    let res = "";
    for (let i = 0; i < 10; i++) {
      res = await readClipboardImage();
      if (typeof res === "string" && res.startsWith("ok:")) break;
      await s.sleep(600);
    }
    if (typeof res === "string" && res.startsWith("ok:")) {
      const bytes = await saveB64(out);
      log(`saved ${slug} ${bytes}`);
    } else {
      log(`FAIL copy ${slug} ${res}`);
    }
  } catch (e) {
    log(`ERR ${slug} ${e.message}`);
  }
}
s.close();
log("done");
