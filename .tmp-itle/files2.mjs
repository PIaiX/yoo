import { attachPage, evaluate } from "file:///C:/Users/Admin/.dsh/profiles/desktop/node_modules/dsh-figma-browser/src/cdp.js";
const base = "http://127.0.0.1:9333";
const s = await attachPage(base, p => p.url.includes("figma.com/files"));
const info = await evaluate(s, `(() => {
  const all = Array.from(document.querySelectorAll('*')).filter(el => el.children.length === 0 && /Стейк-кафе/.test(el.textContent || ''));
  const out = [];
  for (const el of all.slice(0, 10)) {
    let cur = el; const chain = [];
    for (let i = 0; i < 6 && cur; i++) { chain.push({ tag: cur.tagName, tid: cur.getAttribute && cur.getAttribute('data-testid'), role: cur.getAttribute && cur.getAttribute('role'), href: cur.getAttribute && cur.getAttribute('href'), text: (cur.innerText || '').trim().slice(0, 40) }); cur = cur.parentElement; }
    out.push({ text: el.textContent.trim().slice(0, 60), chain });
  }
  return out;
})()`);
console.log(JSON.stringify(info, null, 1).slice(0, 5000));
s.close();