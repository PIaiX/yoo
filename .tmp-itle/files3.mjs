import { attachPage, evaluate, listPages } from "file:///C:/Users/Admin/.dsh/profiles/desktop/node_modules/dsh-figma-browser/src/cdp.js";
const base = "http://127.0.0.1:9333";
const pages = await listPages(base);
console.log(pages.map(p => p.url.slice(0,110)));
const files = pages.find(p => p.url.includes("figma.com/files"));
if (!files) { console.log("no files tab"); process.exit(0); }
const s = await attachPage(base, p => p.id === files.id);
const info = await evaluate(s, `({url: location.href, len: document.body.innerText.length, text: document.body.innerText.slice(0, 1500)})`);
console.log(JSON.stringify(info, null, 1));
s.close();