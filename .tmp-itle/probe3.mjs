import { attachPage, evaluate } from "file:///C:/Users/Admin/.dsh/profiles/desktop/node_modules/dsh-figma-browser/src/cdp.js";
const base = "http://127.0.0.1:9333";
const s = await attachPage(base, p => p.url.includes("/design/"));
const info = await evaluate(s, `(() => {
  const st = window.store.getState();
  const out = { keys: Object.keys(st).slice(0,80) };
  out.types = {};
  for (const k of Object.keys(st)) { const v = st[k]; out.types[k] = v === null ? "null" : (Array.isArray(v) ? "array" + v.length : typeof v); }
  const cs = window.CurrentSceneState;
  out.csProto = Object.getOwnPropertyNames(Object.getPrototypeOf(cs) || {}).slice(0,60);
  out.csOwn = Object.getOwnPropertyNames(cs).slice(0,60);
  return out;
})()`);
console.log(JSON.stringify(info, null, 1));
s.close();