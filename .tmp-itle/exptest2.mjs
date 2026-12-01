import { connect } from "file:///C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/figma-ui.mjs";
import fs from "node:fs";
const s = await connect();
await s.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/exports" });
const b = await s.ev(`(() => { const btns = Array.from(document.querySelectorAll('button')).filter(b => /^Export /.test((b.innerText||'').trim())); if (!btns.length) return null; const r = btns[0].getBoundingClientRect(); return { text: btns[0].innerText.trim(), x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()`);
console.log("button", JSON.stringify(b));
if (b) {
  for (const type of ["mouseMoved","mousePressed","mouseReleased"]) { await s.send("Input.dispatchMouseEvent", { type, x: b.x, y: b.y, button: "left", clickCount: 1 }); await s.sleep(80); }
  await s.sleep(12000);
  console.log("files:", fs.readdirSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/exports"));
}
s.close();