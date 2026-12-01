import { attachPage, captureScreenshot, evaluate, listPages } from "file:///C:/Users/Admin/.dsh/profiles/desktop/node_modules/dsh-figma-browser/src/cdp.js";
const base = "http://127.0.0.1:9333";
const pages = await listPages(base);
console.log("pages:", pages.map(p => p.url.slice(0, 90)));
const files = pages.find(p => p.url.includes("figma.com/files"));
if (files) {
  const s = await attachPage(base, p => p.url.includes("figma.com/files"));
  const info = await evaluate(s, "({title: document.title, url: location.href, text: document.body.innerText.slice(0,600)})");
  console.log(JSON.stringify(info, null, 1));
  const bytes = await captureScreenshot(s, { format: "jpeg" });
  const fs = await import("node:fs");
  fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/files-tab.jpg", bytes);
  s.close();
}
const design = pages.find(p => p.url.includes("/design/"));
if (design) {
  const s = await attachPage(base, p => p.url.includes("/design/"));
  const info = await evaluate(s, "({hasFigma: typeof window.figma, keys: window.figma ? Object.keys(window.figma).slice(0,20) : null, title: document.title, text: document.body.innerText.slice(0,300)})");
  console.log("design:", JSON.stringify(info, null, 1));
  s.close();
}