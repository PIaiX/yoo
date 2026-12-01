import { attachPage, evaluate, listPages } from "file:///C:/Users/Admin/.dsh/profiles/desktop/node_modules/dsh-figma-browser/src/cdp.js";
const base = "http://127.0.0.1:9333";
const pages = await listPages(base);
console.log(pages.map(p => p.url.slice(0,100)));
const t = pages.find(p => p.url.includes("gU7MxwJ6hCDhlmkDAwYVy1"));
if (!t) { console.log("no untitled tab"); process.exit(0); }
const s = await attachPage(base, p => p.id === t.id);
await new Promise(r => setTimeout(r, 6000));
const info = await evaluate(s, `(() => {
  const of = window.store.getState().openFile || {};
  return { title: document.title, hasFigma: typeof window.figma, canEdit: of.canEdit, canEditCanvas: of.canEditCanvas, canRunExtensions: of.canRunExtensions, name: of.name, editorType: of.editorType };
})()`);
console.log(JSON.stringify(info, null, 1));
s.close();