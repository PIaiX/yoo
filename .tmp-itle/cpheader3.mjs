import { connect, selectNode } from "file:///C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/figma-ui.mjs";
import fs from "node:fs";
const s = await connect();
await s.send("Page.bringToFront");
await s.send("Browser.grantPermissions", { permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"], origin: "https://www.figma.com" }).catch(e => console.log("grant:", e.message));
const r = await selectNode(s, "204:433");
console.log("select:", r);
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await s.send("Input.dispatchMouseEvent", { type, x: 700, y: 700, button: "left", clickCount: 1 }); await s.sleep(60); }
await s.sleep(400);
await s.send("Input.dispatchKeyEvent", { type: "keyDown", key: "C", code: "KeyC", windowsVirtualKeyCode: 67, nativeVirtualKeyCode: 67, modifiers: 10 });
await s.send("Input.dispatchKeyEvent", { type: "keyUp", key: "C", code: "KeyC", windowsVirtualKeyCode: 67, nativeVirtualKeyCode: 67, modifiers: 10 });
await s.sleep(2500);
for (let i = 0; i < 8; i++) {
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
  console.log("try", i, res);
  if (typeof res === "string" && res.startsWith("ok:")) {
    const len = Number(res.slice(3));
    const chunks = [];
    for (let off = 0; off < len; off += 4_000_000) chunks.push(await s.ev(`window.__pngB64.slice(${off}, ${off + 4_000_000})`));
    fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/exports/header.png", Buffer.from(chunks.join(""), "base64"));
    await s.ev("window.__pngB64 = null");
    console.log("saved bytes", fs.statSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/exports/header.png").size);
    break;
  }
  await s.sleep(700);
}
s.close();