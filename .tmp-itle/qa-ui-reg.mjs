import fs from "node:fs";
import { execFileSync } from "node:child_process";
const base = "http://127.0.0.1:9333";
const ts = Date.now();
const email = `asmkontekst+qa-ui-${ts}@yandex.ru`;
const phone = "79" + String(ts).slice(-9);
console.log("QA", email, phone);
const res = await fetch(`${base}/json/new?${encodeURIComponent("https://yakinori.ru/login?cb=qaui")}`, { method: "PUT" });
const t = await res.json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
let id = 0; const pending = new Map(); const errs=[];
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method === "Runtime.exceptionThrown") errs.push((m.params.exceptionDetails.exception?.description||"").slice(0,160)); });
const send = (method, params = {}, ms = 90000) => new Promise((res, rej) => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); rej(new Error("timeout")); }, ms); pending.set(i, { res: (v) => { clearTimeout(timer); res(v); }, rej: (e) => { clearTimeout(timer); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const ev = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result.value;
const setInput = async (selector, value) => ev(`(() => { const el=document.querySelector(${JSON.stringify(selector)}); if(!el) return false; const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; setter.call(el, ${JSON.stringify(value)}); el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); return true; })()`);
await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await send("Network.clearBrowserCookies");
await sleep(15000);
console.log("start:", await ev("document.body.innerText.slice(0,80)"));
// consent checkboxes
await ev(`(() => { document.querySelectorAll('.auth-check input[type=checkbox]').forEach(cb => { if(!cb.checked) cb.click(); }); })()`);
await setInput('#auth-identity', email);
await sleep(300);
await ev("document.querySelector('button.auth-submit')?.click()");
await sleep(2500);
console.log("step1:", await ev("({ text: document.body.innerText.slice(0,260), hasPhone: !!document.querySelector('#auth-reg-phone'), error: document.querySelector('.auth-alert--error')?.innerText })"));
if (await ev("!!document.querySelector('#auth-reg-phone')")) {
  await setInput('#auth-reg-phone', '9' + phone.slice(2));
  await sleep(400);
  console.log("phone value:", await ev("document.querySelector('#auth-reg-phone')?.value"));
  await ev(`(() => { const b=[...document.querySelectorAll('button')].find(x => x.innerText.includes('Получить код на e-mail')); b?.click(); return !!b; })()`);
  await sleep(4000);
  console.log("step2:", await ev("({ text: document.body.innerText.slice(0,220), codeInputs: document.querySelectorAll('.auth-code input').length, error: document.querySelector('.auth-alert--error')?.innerText })"));
  // read key from DB
  const cmd = `docker exec root-postgres-1 psql -h 127.0.0.1 -U plaixyooapp -d database -t -c "select key from users where email='${email}';"`;
  const out = execFileSync("C:\\Program Files\\PuTTY\\plink.exe", ["-batch","-pw","VooVoo1010!","root@yooapp.ru", cmd], { encoding: "utf8" });
  const key = (out.match(/\b\d{4}\b/) || [])[0];
  console.log("key:", key);
  if (key) {
    await setInput('.auth-code input', key);
    await sleep(3500);
    console.log("step3:", await ev("({ text: document.body.innerText.slice(0,220), hasNewPass: !!document.querySelector('#auth-new-password'), error: document.querySelector('.auth-alert--error')?.innerText, path: location.pathname })"));
    if (await ev("!!document.querySelector('#auth-new-password')")) {
      await setInput('#auth-new-password', 'QaTest123!');
      await setInput('#auth-new-password2', 'QaTest123!');
      await sleep(300);
      await ev("document.querySelector('#auth-new-password')?.closest('form')?.querySelector('button[type=submit]')?.click()");
      await sleep(4000);
      console.log("step4:", await ev("({ path: location.pathname, text: document.body.innerText.slice(0,120), avatar: !!document.querySelector('.hdr-profile') })"));
      await send("Page.reload");
      await sleep(6000);
      console.log("after reload:", await ev("({ path: location.pathname, text: document.body.innerText.slice(0,120), hasActivate: !!document.querySelector('input[autocomplete=one-time-code]') })"));
    }
  }
}
console.log("errs:", errs.slice(0,3));
fs.writeFileSync("C:/Users/Admin/Desktop/projects/yoo/.tmp-itle/qa-ui-email.txt", email);
ws.close();