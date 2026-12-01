import { attachPage, evaluate } from "file:///C:/Users/Admin/.dsh/profiles/desktop/node_modules/dsh-figma-browser/src/cdp.js";
const base = "http://127.0.0.1:9333";
const s = await attachPage(base, p => p.url.includes("/design/"));
const info = await evaluate(s, `(() => {
  const of = window.store.getState().openFile;
  const pick = ["canEdit","canEditCanvas","canRunExtensions","canExport","canView","hasEditRole","linkAccess","editorType","path"];
  const out = {}; for (const k of pick) out[k] = of[k];
  out.aria = Array.from(document.querySelectorAll('[aria-label]')).map(e => e.getAttribute('aria-label')).filter(a => /plugin|resource|dev/i.test(a));
  out.pluginsMenuText = /Plugins/.test(document.body.innerText);
  return out;
})()`);
console.log(JSON.stringify(info, null, 1));
s.close();