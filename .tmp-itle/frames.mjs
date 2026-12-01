import { attachPage, evaluate } from "file:///C:/Users/Admin/.dsh/profiles/desktop/node_modules/dsh-figma-browser/src/cdp.js";
const base = "http://127.0.0.1:9333";
const s = await attachPage(base, p => p.url.includes("/design/"));
const info = await evaluate(s, `(() => {
  const frames = [];
  for (let i = 0; i < window.frames.length; i++) {
    const f = window.frames[i];
    let rec = { i, name: f.name };
    try { rec.href = f.location.href; } catch (e) { rec.href = "x-origin"; }
    try { rec.hasFigma = typeof f.figma; rec.figmaKeys = f.figma ? Object.keys(f.figma).slice(0,15) : null; } catch (e) { rec.err = String(e); }
    frames.push(rec);
  }
  return { count: window.frames.length, frames };
})()`);
console.log(JSON.stringify(info, null, 1));
s.close();