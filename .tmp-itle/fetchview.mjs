import { attachPage, evaluate } from "file:///C:/Users/Admin/.dsh/profiles/desktop/node_modules/dsh-figma-browser/src/cdp.js";
import fs from "node:fs";
const base = "http://127.0.0.1:9333";
const s = await attachPage(base, p => p.url.includes("/design/"));
const res = await evaluate(s, `(async () => {
  const r = await fetch("/api/files/7yVcem1cMGpgR3TEJimdOh/view", { credentials: "include" });
  const t = await r.text();
  return { status: r.status, ct: r.headers.get("content-type"), len: t.length, head: t.slice(0, 800) };
})()`);
console.log(JSON.stringify(res, null, 1));
const full = await evaluate(s, `(async () => {
  const r = await fetch("/api/files/7yVcem1cMGpgR3TEJimdOh/view", { credentials: "include" });
  return await r.text();
})()`);
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/figma-view.json", full);
console.log("saved", full.length);
s.close();