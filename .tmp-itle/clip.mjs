import { connect, selectNode } from "file:///C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/figma-ui.mjs";
const s = await connect();
// download dir
await s.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: "C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/exports" });
const r = await selectNode(s, "2:2");
console.log("select:", r);
// grant clipboard
try { await s.send("Browser.grantPermissions", { permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"], origin: "https://www.figma.com" }); } catch (e) { console.log("grant err", e.message); }
// Ctrl+Shift+C
for (const type of ["keyDown", "keyUp"]) {
  await s.send("Input.dispatchKeyEvent", { type, key: "C", code: "KeyC", windowsVirtualKeyCode: 67, nativeVirtualKeyCode: 67, modifiers: 10 });
}
await s.sleep(800);
const clip = await s.ev(`navigator.clipboard.readText().then(t => t.slice(0, 400)).catch(e => "ERR " + e.message)`);
console.log("clipboard:", clip);
s.close();