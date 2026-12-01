import { attachPage, evaluate } from "file:///C:/Users/Admin/.dsh/profiles/desktop/node_modules/dsh-figma-browser/src/cdp.js";
const base = "http://127.0.0.1:9333";
const s = await attachPage(base, p => p.url.includes("/design/"));
const r1 = await evaluate(s, `(() => {
  const el = document.querySelector('[aria-label="Main menu"]');
  if (!el) return "no main menu";
  el.click();
  return "clicked";
})()`);
await new Promise(r => setTimeout(r, 1200));
const menu = await evaluate(s, `(() => {
  const items = Array.from(document.querySelectorAll('[role="menuitem"],[role="menu"] *')).map(e => ({role: e.getAttribute('role'), text: (e.innerText||'').trim().slice(0,60)})).filter(x => x.text);
  const uniq = []; const seen = new Set();
  for (const i of items) { const k = i.role + "|" + i.text; if (!seen.has(k)) { seen.add(k); uniq.push(i); } }
  return uniq.slice(0, 80);
})()`);
console.log(JSON.stringify(menu, null, 1));
s.close();