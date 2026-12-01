import { connect, copyPng } from "file:///C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/figma-ui.mjs";
const s = await connect();
await s.send("Browser.grantPermissions", { permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"], origin: "https://www.figma.com" }).catch(e => console.log("grant:", e.message));
const r = await copyPng(s, "204:433", "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/exports/header.png");
console.log(JSON.stringify(r));
s.close();