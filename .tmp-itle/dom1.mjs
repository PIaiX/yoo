import { attachPage, evaluate } from "file:///C:/Users/Admin/.dsh/profiles/desktop/node_modules/dsh-figma-browser/src/cdp.js";
const base = "http://127.0.0.1:9333";
const s = await attachPage(base, p => p.url.includes("/design/"));
const info = await evaluate(s, `(() => {
  const btns = Array.from(document.querySelectorAll('[data-testid],button,[role="button"]'))
    .map(el => ({ tid: el.getAttribute('data-testid'), role: el.getAttribute('role'), aria: el.getAttribute('aria-label'), text: (el.innerText||'').trim().slice(0,40) }))
    .filter(b => b.tid || b.aria || b.text);
  const seen = new Set(); const uniq = [];
  for (const b of btns) { const k = JSON.stringify(b); if (!seen.has(k)) { seen.add(k); uniq.push(b); } }
  return { total: uniq.length, sample: uniq.slice(0, 120) };
})()`);
console.log(JSON.stringify(info, null, 1));
s.close();