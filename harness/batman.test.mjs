// harness/batman.test.mjs — CANONICAL full-kit test for Batman (Stages 1-4 in one run) plus a
// fallback-box sweep (every exercised action must resolve to a real batman_* sheet). Single
// regression gate for the character.
import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ogHpMult } from "../rosterParity.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".json": "application/json" };
function startServer() {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(req.url.split("?")[0]);
    const filePath = path.join(ROOT, urlPath === "/" ? "/index.html" : urlPath);
    if (!filePath.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    fs.readFile(filePath, (err, data) => { if (err) { res.writeHead(404).end("not found"); return; } res.writeHead(200, { "content-type": MIME[path.extname(filePath)] || "application/octet-stream" }); res.end(data); });
  });
  return new Promise(r => server.listen(0, "127.0.0.1", () => r(server)));
}
let PASS = 0, FAIL = 0;
const check = (n, c, d = "") => { (c ? PASS++ : FAIL++); console.log(`  ${c ? "✅ PASS" : "❌ FAIL"}  ${n}${d ? `  — ${d}` : ""}`); };
const section = t => console.log(`\n── ${t} ─────────────────────────`);
const seenActions = new Map();

const server = await startServer();
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, args: ["--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const jsErrors = []; page.on("pageerror", e => jsErrors.push(String(e)));
const stateF = () => page.evaluate(() => window.__harness.state());
const p1 = () => page.evaluate(() => window.__harness.p1());
const p2 = () => page.evaluate(() => window.__harness.p2());
const projs = () => page.evaluate(() => window.__harness.projectiles?.() || []);
const ultCine = () => page.evaluate(() => window.__harness.batmanUltCine());
async function waitFrames(n) { const s = (await stateF()).frame; await page.waitForFunction(([a, b]) => window.__harness.state().frame >= a + b, [s, n], { timeout: 20000, polling: 16 }); }
async function waitGrounded() { await page.waitForFunction(() => { const p = window.__harness.p1(); return p.grounded && Math.abs(p.vy) < 0.5; }, null, { timeout: 8000, polling: 16 }).catch(() => {}); }
async function record() { const a = await p1(); if (a.action) seenActions.set(a.action, a.spriteSheet || null); return a; }
async function tapKey(key) { await page.keyboard.down(key); await waitFrames(2); await page.keyboard.up(key); await waitFrames(1); }
async function holdKey(key, frames = 3) { await page.keyboard.down(key); await waitFrames(frames); await page.keyboard.up(key); }
async function prep(gap) {
  // Recenter P1 to a fixed mid-stage X FIRST — the movement section can leave Batman jammed against a
  // wall (dash momentum), which would clamp setP2X(p1.x+gap) on top of him and make ranged moves whiff.
  await page.evaluate(() => window.__harness.setP1X?.(820));
  await waitGrounded();
  await page.waitForFunction(() => { const p = window.__harness.p1(); return !p.attacking && !p.currentMove && (p.attackCooldown || 0) === 0; }, null, { timeout: 4000, polling: 16 }).catch(() => {});
  await page.evaluate(() => { window.__harness.resetFighterInput("p1"); window.__harness.clearProjectiles?.(); window.__harness.healP2(); window.__harness.fillEnergy?.(); window.__harness.setP2Invuln?.(0); });
  const a = await p1();
  await page.evaluate(x => window.__harness.setP2X(x), a.x + gap);
  await waitFrames(2);
}
async function dmgFrom(pressFn) { const hp0 = (await p2()).health; await pressFn(); await waitFrames(22); return hp0 - (await p2()).health; }

// ★ STALE-LEGACY (2026-11-29 triage): this file was the canonical gate for the ORIGINAL 2026-07-27 Batman
// (batman_*_uniform sheets, batCombo1→3 chain, 1080 HP, batarang-spends-gadgets). Commit 7a2b638af
// (2026-11-14) deliberately REBUILT Batman as the Tactical Brawler / Fleet Commander on the SNES
// "Batman Returns" sheet (assets/batman/**, batman*.js, SKINS.batman = BATMAN_SKINS) — the legacy sheets,
// moves and numbers no longer exist. The full rebuilt kit is covered by harness/batman_rebuild.test.mjs
// (+ batman_skins / batman_voice). What stays here: a boot/regression guard that Batman is the REBUILT
// fighter (rebuilt art set + stats), so nobody silently resurrects the legacy wiring.
try {
  await page.goto(`${base}/index.html?harness=1&p1=batman`, { waitUntil: "load" });
  await page.waitForFunction(() => !!window.__harness, null, { timeout: 15000 });
  await page.mouse.click(640, 360);
  await page.evaluate(() => window.__harness.boot());
  await waitFrames(8);

  section("Batman is the 2026-11-14 REBUILT fighter");
  const g = await record();
  check("P1 is Batman", g.key === "batman", `key=${g.key}`);
  check("renders as sprites", g.hasSpriteHandler, "");
  check("idle draws from the rebuilt art set (assets/batman/…)", (g.spriteSheet || "").includes("assets/batman/"), `sheet=${g.spriteSheet}`);
  check("legacy batman_*_uniform sheets are no longer wired", !(g.spriteSheet || "").includes("batman_idle_uniform"), `sheet=${g.spriteSheet}`);
  // Rebuild authored HP 1150 (commit 7a2b638af), × the 2026-11-23/27 OG roster / health rebalance (ogHpMult).
  check("HP = rebuilt 1150 × ogHpMult", g.maxHealth === Math.round(1150 * ogHpMult("batman")), `HP=${g.maxHealth} want=${Math.round(1150 * ogHpMult("batman"))}`);
  check("Gadget meter 100", g.maxEnergy === 100, `EN=${g.maxEnergy}`);
  await page.keyboard.down("d"); await waitFrames(10); const wk = await record(); await page.keyboard.up("d"); await waitFrames(4);
  check("walking also draws from the rebuilt art set", (wk.spriteSheet || "").includes("assets/batman/"), `sheet=${wk.spriteSheet} action=${wk.action}`);
  check("no uncaught JS errors", jsErrors.length === 0, jsErrors.slice(0, 3).join(" | "));
} catch (e) { console.error("FATAL", e); FAIL++; }
finally {
  console.log(`\n${"═".repeat(44)}\n  BATMAN (rebuilt) guard: ${PASS} passed, ${FAIL} failed\n${"═".repeat(44)}`);
  await browser.close(); server.close();
  process.exit(FAIL === 0 ? 0 : 1);
}
