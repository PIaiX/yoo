import { attachPage, evaluate, listPages } from "file:///C:/Users/Admin/.dsh/profiles/desktop/node_modules/dsh-figma-browser/src/cdp.js";
const base = "http://127.0.0.1:9333";
const pages = await listPages(base);
for (const p of pages.filter(x => x.url.includes("/design/"))) {
  const r = await fetch(`${base}/json/close/${p.id}`);
  console.log("closed", p.id, r.status);
}
const url = "https://www.figma.com/design/7yVcem1cMGpgR3TEJimdOh/%D0%98%D0%A2%D0%9B%D0%95---%D0%A1%D1%82%D0%B5%D0%B8%CC%86%D0%BA-%D0%BA%D0%B0%D1%84%D0%B5?node-id=2-2";
const res = await fetch(`${base}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
const t = await res.json();
console.log("opened", t.id);
await new Promise(r => setTimeout(r, 15000));
const s = await attachPage(base, p => p.id === t.id || (p.url.includes("/design/") && p.url.includes("2-2")));
const info = await evaluate(s, "({hasFigma: typeof window.figma, title: document.title, url: location.href, hasEditBtn: !!document.querySelector('[data-testid=\"editable-file-badge\"]'), text: document.body.innerText.slice(0,500)})");
console.log(JSON.stringify(info, null, 1));
s.close();