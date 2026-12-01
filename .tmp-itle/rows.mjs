import { attachPage, evaluate } from "file:///C:/Users/Admin/.dsh/profiles/desktop/node_modules/dsh-figma-browser/src/cdp.js";
const base = "http://127.0.0.1:9333";
const s = await attachPage(base, p => p.url.includes("7yVcem1cMGpgR3TEJimdOh"));
const info = await evaluate(s, `(() => {
  const rows = Array.from(document.querySelectorAll('[data-testid$="-layers-panel-row"]')).slice(0,8).map(el => { const r = el.getBoundingClientRect(); return { tid: el.getAttribute('data-testid'), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), vis: getComputedStyle(el).visibility, disp: getComputedStyle(el).display }; });
  const panel = document.querySelector('[data-testid="left-panel-body"]');
  const pr = panel ? panel.getBoundingClientRect() : null;
  return { rows, panel: pr ? {x: Math.round(pr.x), y: Math.round(pr.y), w: Math.round(pr.width), h: Math.round(pr.height)} : null, w: innerWidth, h: innerHeight };
})()`);
console.log(JSON.stringify(info, null, 1));
s.close();