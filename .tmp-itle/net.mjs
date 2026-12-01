import { attachPage, evaluate } from "file:///C:/Users/Admin/.dsh/profiles/desktop/node_modules/dsh-figma-browser/src/cdp.js";
const base = "http://127.0.0.1:9333";
const s = await attachPage(base, p => p.url.includes("/design/"));
const urls = [];
// listen to raw CDP events: patch session send? use websocket directly is easier via events not exposed.
// Instead: use PerformanceResourceTiming after load.
const info = await evaluate(s, "performance.getEntriesByType('resource').map(e => e.name).filter(n => /api|figma\\.com|cdn/.test(n)).slice(0,200)");
console.log(JSON.stringify(info, null, 1));
const globals = await evaluate(s, "Object.keys(window).filter(k => /figma|editor|scene|store|app/i.test(k)).slice(0,80)");
console.log("globals:", JSON.stringify(globals));
s.close();