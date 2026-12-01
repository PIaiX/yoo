import { attachPage, evaluate } from "file:///C:/Users/Admin/.dsh/profiles/desktop/node_modules/dsh-figma-browser/src/cdp.js";
const base = "http://127.0.0.1:9333";
const s = await attachPage(base, p => p.url.includes("figma.com/files"));
const info = await evaluate(s, `(() => {
  const links = Array.from(document.querySelectorAll('a[href*="/design/"], a[href*="/file/"]')).map(a => ({ href: a.getAttribute('href'), text: (a.innerText||'').trim().slice(0,60) }));
  return links.slice(0, 40);
})()`);
console.log(JSON.stringify(info, null, 1));
s.close();