import { attachPage, evaluate } from "file:///C:/Users/Admin/.dsh/profiles/desktop/node_modules/dsh-figma-browser/src/cdp.js";
const base = "http://127.0.0.1:9333";
const s = await attachPage(base, p => p.url.includes("/design/"));
const info = await evaluate(s, `(() => {
  const of = window.store.getState().openFile;
  const out = { ofType: typeof of, ofKeys: Object.keys(of || {}).slice(0,60) };
  out.detail = {};
  for (const k of Object.keys(of || {})) {
    const v = of[k];
    out.detail[k] = v === null ? "null" : Array.isArray(v) ? "array" + v.length : typeof v === "object" ? (v.constructor && v.constructor.name) : typeof v;
  }
  return out;
})()`);
console.log(JSON.stringify(info, null, 1));
s.close();