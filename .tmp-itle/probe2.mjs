import { attachPage, evaluate } from "file:///C:/Users/Admin/.dsh/profiles/desktop/node_modules/dsh-figma-browser/src/cdp.js";
const base = "http://127.0.0.1:9333";
const s = await attachPage(base, p => p.url.includes("/design/"));
const info = await evaluate(s, `(() => {
  const out = {};
  out.SceneGraphType = typeof window.SceneGraph;
  try { out.sgKeys = Object.keys(window.SceneGraph).slice(0,40); } catch(e) { out.sgErr = String(e); }
  out.hasRoot = (() => { try { return typeof window.SceneGraph?.root; } catch(e) { return String(e); } })();
  out.storeType = typeof window.store;
  try { out.storeKeys = Object.keys(window.store).slice(0,40); } catch(e) { out.storeErr = String(e); }
  out.csKeys = (() => { try { return Object.keys(window.CurrentSceneState).slice(0,40); } catch(e) { return String(e); } })();
  out.esKeys = (() => { try { return Object.keys(window.EditorState).slice(0,40); } catch(e) { return String(e); } })();
  return out;
})()`);
console.log(JSON.stringify(info, null, 1));
s.close();