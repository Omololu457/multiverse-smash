import { chromium } from "playwright";
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";

const ROOT = "/Users/omololu/Desktop/project/multiverse-smash";
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".json": "application/json" };
let PASS = 0, FAIL = 0; const check = (n, c, d = "") => { (c ? PASS++ : FAIL++); console.log(`  ${c ? "✅" : "❌"} ${n}${d ? `  — ${d}` : ""}`); };
const server = await new Promise(r => { const s = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split("?")[0]); const f = path.join(ROOT, u === "/" ? "/index.html" : u); if (!f.startsWith(ROOT)) { res.writeHead(403).end(); return; } fs.readFile(f, (e, d) => { if (e) { res.writeHead(404).end(); return; } res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); res.end(d); }); }); s.listen(0, "127.0.0.1", () => r(s)); });
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const jsErrors = []; page.on("pageerror", e => jsErrors.push(String(e)));
const p1 = () => page.evaluate(() => window.__harness.p1());
const p2 = () => page.evaluate(() => window.__harness.p2());
async function waitFrames(n) { const s = await page.evaluate(() => window.__harness.state().frame); await page.waitForFunction(([a, b]) => window.__harness.state().frame >= a + b, [s, n], { timeout: 15000, polling: 16 }); }
async function waitGrounded() { await page.waitForFunction(() => { const p = window.__harness.p1(); return p.grounded && Math.abs(p.vy) < 0.5; }, null, { timeout: 8000, polling: 16 }).catch(() => {}); }
const force = (a) => page.evaluate((act) => window.__harness.forceAction(act, "p1"), a);
const specialDir = (dir) => page.evaluate(d => window.__harness.p1SpecialDir(d), dir);
async function adj(gap) { await waitGrounded(); const arena = await page.evaluate(() => window.__harness.arena()); await page.evaluate(x => window.__harness.setP1X(x), Math.round(arena.left + arena.width * 0.4)); await waitFrames(1); const a = await p1(); await page.evaluate(x => { window.__harness.setP2X(x); window.__harness.healP2?.(); window.__harness.fillEnergy?.(); window.__harness.setP2Invuln?.(0); }, a.x + gap); await waitFrames(2); }
async function waitSheet(sheet, maxF = 20) { let mv = await p1(); for (let f = 0; f < maxF && !((mv.spriteSheet || "").includes(sheet)); f++) { await waitFrames(1); mv = await p1(); } return mv; }

try {
  await page.goto(`${base}/index.html?harness=1&p1=alt_sukuna`, { waitUntil: "load" });
  await page.waitForFunction(() => !!window.__harness, null, { timeout: 15000 });
  await page.mouse.click(640, 360);
  await page.evaluate(() => window.__harness.boot());
  await waitFrames(6);
  await adj(60);
  const tr=[]; const snap=async(tag)=>{const a=await p1(); const b=await p2(); tr.push(`${tag} f=${(await page.evaluate(()=>window.__harness.state().frame))} act=${a.action} mv=${a.currentMove} atk=${a.attacking} ph=${a.attackPhase} rk=${a.rekkaNext} hit=${a.cmdHitLanded} cd=${a.attackCooldown} hs=${b.hitstun} hstop=${a.hitstop} p2x=${Math.round(b.x)} p1x=${Math.round(a.x)} hp=${b.health}`)};
  const pin = async () => { const a = await p1(); await page.evaluate(x => window.__harness.setP2X(x), Math.round(a.x + 42 * (a.facing || 1))); };
  await page.evaluate(() => window.__harness.resetFighterInput?.("p1"));
  await page.keyboard.down("d"); await waitFrames(2);
  await page.keyboard.down("k"); await waitFrames(2); await page.keyboard.up("k");
  for (let i = 0; i < 24; i++) { await snap('A'); const a = await p1(); if (a.cmdHitLanded) break; await pin(); await waitFrames(1); }
  for (let i = 0; i < 4; i++) { await snap('B'); await pin(); await waitFrames(1); }
  await pin();
  await page.keyboard.down("k"); await snap('K'); await waitFrames(2); await page.keyboard.up("k");
  for (let i=0;i<12;i++){await snap('C'); await waitFrames(1);} await page.keyboard.up("d");
  console.log(tr.join('\n'));
} catch(e){console.log(e)}
await browser.close(); server.close();
