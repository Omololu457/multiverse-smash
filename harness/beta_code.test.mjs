// harness/beta_code.test.mjs — REDEFINED "beta" unlock code (GojoV1).
// Beta now = the SAME full unlock as DEV_CODE (all skins/features/Online/modes) PLUS a
// character-select filter restricting the roster to characters that actually have sprite
// art (hasSprites), derived LIVE from characters.js. DEV_CODE must be unchanged: everything
// unlocked, NO character filter. This test drives the real getUniverseList/getUniverseCharacters
// menu path (not a hardcoded expectation) via the __harness menuRoster/rosterSets/applyCode hooks.
import { chromium } from "playwright";
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");const OUT=path.join(ROOT,"harness","shots");fs.mkdirSync(OUT,{recursive:true});
const MIME={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".png":"image/png",".jpg":"image/jpeg",".mp3":"audio/mpeg",".mp4":"video/mp4",".json":"application/json",".csv":"text/csv"};
function srv(){const s=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split("?")[0]);const f=path.join(ROOT,u==="/"?"/index.html":u);if(!f.startsWith(ROOT)){r.writeHead(403).end();return;}fs.readFile(f,(e,d)=>{if(e){r.writeHead(404).end();return;}r.writeHead(200,{"content-type":MIME[path.extname(f)]||"application/octet-stream"});r.end(d);});});return new Promise(x=>s.listen(0,"127.0.0.1",()=>x(s)));}
let PASS=0,FAIL=0;const check=(n,c,d="")=>{(c?PASS++:FAIL++);console.log(`  ${c?"✅ PASS":"❌ FAIL"}  ${n}${d?`  — ${d}`:""}`);};
const section=t=>console.log(`\n── ${t} ─────────────────────────────`);
const server=await srv();const base=`http://127.0.0.1:${server.address().port}`;
const b=await chromium.launch({headless:true});const page=await b.newPage({viewport:{width:1280,height:720}});page.setDefaultNavigationTimeout(120000);page.setDefaultTimeout(120000);   // the page boot (hundreds of modules) can exceed 30 s on a loaded machine
const jsErrors=[];page.on("pageerror",e=>jsErrors.push(String(e)));
const sortJoin=a=>[...a].sort().join(",");

async function load(){ await page.goto(`${base}/index.html?harness=1`,{waitUntil:"load"}); await page.waitForFunction(()=>!!window.__harness); await page.waitForTimeout(80); }
const applyCode=c=>page.evaluate(c=>window.__harness.applyCode(c),c);
const menu=()=>page.evaluate(()=>window.__harness.menuRoster());
const sets=()=>page.evaluate(()=>window.__harness.rosterSets());

try{
  await load();

  // ── Ground truth: the live hasSprites set ──────────────────────────────────
  section("Ground truth — hasSprites roster derived live from characters.js");
  const gt=await sets();
  // Sprite roster is derived live from hasSprites, so its size grows as characters gain sprites.
  // Assert the known sprite-complete characters are ALL present (grows as chars gain sprites:
  // + Rick via the merge, then Beerus/Goku Black/Vegeta → 11).
  // MK-feel Stage 5: goku sprite-flag-REMOVED (hasSprites:false → procedural box), so they
  // dropped OFF the live sprite set (Landmine 1 decision: hasSprites means "has renderable sprites", literal).
  const KNOWN_SPRITE=["gojo","sukuna","naruto","sasuke","rick","beerus","goku_black","vegeta"];
  check(`sprite roster contains all known sprite chars (now ${gt.sprite.length})`,
        KNOWN_SPRITE.every(k=>gt.sprite.includes(k)), `sprite=${sortJoin(gt.sprite)}`);
  // 2026-10-20 roster wipe ("delete all the characters that don't have sprites", characters.js _WIPED_FOR_REDO /
  // _ARTLESS_REMOVED): every art-less entry is now hidden, so EVERY listed (non-hidden) fighter has sprites. The
  // hasSprites set also holds ~28 HIDDEN entries (Ben alien forms, swap identities, sub-forms) that no menu ever
  // lists — the beta-selectable roster is the LISTED part of the sprite set.
  const missingArt=gt.all.filter(k=>!gt.sprite.includes(k));
  check("every listed (non-hidden) fighter has sprite art (art-less entries were wiped → hidden)", missingArt.length===0, `no art: ${missingArt.join(",")}`);
  const spriteSet=gt.sprite.filter(k=>gt.all.includes(k));

  // ── Baseline: NO code entered ──────────────────────────────────────────────
  section("Baseline (no code) — full roster, ONLINE locked");
  let m=await menu();
  check("no unlock flags set", m.beta===false && m.dev===false);
  // Stage 5B: baseline (no code) now hides isPlayable:false art-less placeholders (they'd render as
  // procedural boxes). Selectable == the PLAYABLE set, not the full non-hidden roster. Dev still
  // sees the art-less entries (asserted in the DEV section below).
  check("playable roster selectable at baseline (art-less placeholders hidden)", sortJoin(m.selectable)===sortJoin(gt.playable), `n=${m.selectable.length}`);
  // piccolo/frieza were wiped for redo (hidden, art deleted); omololu has real sprites now (Originals) → selectable.
  check("baseline EXCLUDES the wiped art-less fighters (piccolo/frieza)", ["piccolo","frieza"].every(k=>!m.selectable.includes(k)));
  // Every isPlayable:false entry is also hidden since the wipe, so nothing unplayable is ever listed.
  check("every isPlayable:false entry is hidden (never listed)", gt.nonPlayable.every(k=>!gt.all.includes(k)) && sortJoin(gt.playable)===sortJoin(gt.all), `playable=${gt.playable.length} all=${gt.all.length}`);
  // msv1-host 4bbc1608d: the code-gated ONLINE (LAN) entry was replaced by one ungated PLAY WITH A FRIEND button.
  const titleIds=await page.evaluate(async()=>{const ui=await import("./ui.js"),c=document.querySelector("canvas");return {start:ui.getStartMenuRects(c).map(r=>r.id),main:ui.getMainMenuRects(c).map(r=>r.id)};});
  check("start screen has PLAY WITH A FRIEND; no code-gated ONLINE entry on start/main menus", titleIds.start.includes("friend") && !titleIds.start.includes("online") && !titleIds.main.includes("online"), JSON.stringify(titleIds));
  // Level-gated fixture repointed megumi2 → gon_azure (lvl4) after Megumi was removed 2026-08-18.
  const baseGated=await page.evaluate(()=>window.__harness.skinUnlocked("gon","gon_azure"));
  check("level-gated skin (gon_azure) LOCKED at baseline (makes the beta skin check meaningful)", baseGated===false);

  // ── BETA code (GojoV1) ─────────────────────────────────────────────────────
  section("BETA code (GojoV1) — roster filtered to sprite-having ONLY + full unlock");
  const ba=await applyCode("GojoV1");
  check('applyCode("GojoV1") → "beta"', ba.result==="beta" && ba.beta===true && ba.dev===false, `res=${ba.result} beta=${ba.beta} dev=${ba.dev}`);
  m=await menu();
  check("selectable roster EQUALS the live hasSprites set", sortJoin(m.selectable)===sortJoin(spriteSet), `got=${sortJoin(m.selectable)}`);
  check("selectable count == sprite-roster size (dynamic)", m.selectable.length===spriteSet.length, `n=${m.selectable.length}`);
  // Explicit exclusions — procedural-box characters (no sprites) must be gone. Includes goku
  // as of MK-feel Stage 5 (sprite-flag-removed → box → dropped from the beta sprite roster).
  // rickPrime + goku got real sprites since (goku rebuild 2026-10-20) → selectable; the wiped ones stay gone.
  for(const gone of ["frieza","piccolo","gotenks","vegito"])
    check(`'${gone}' (no sprites) is NOT selectable`, !m.selectable.includes(gone));
  // Explicit inclusions — the sprite characters must all be present.
  for(const has of ["gojo","sukuna","naruto","sasuke","rick","beerus","goku_black","vegeta"])
    check(`'${has}' (has sprites) IS selectable`, m.selectable.includes(has));
  check("only sprite-having universes shown (dynamic)", sortJoin(m.universes)===sortJoin(gt.spriteUniverses), `universes=${sortJoin(m.universes)}`);
  section("BETA — full unlock scope (same as dev): Online + level-gated features + skins");
  check("ONLINE unlocked under beta", m.onlineLocked===false);
  check("Tower feature unlocked under beta", m.towerUnlocked===true);
  check("level-gated extraSkins unlocked under beta", m.extraSkinsUnlocked===true);
  // Direct skin unlock: gon_azure is unlockLevel 4 — locked at base level, must be OPEN under beta.
  const betaGated=await page.evaluate(()=>window.__harness.skinUnlocked("gon","gon_azure"));
  check("level-gated skin (gon_azure) unlocked under beta", betaGated===true);

  // ── DEV code (Omololu) — REGRESSION: everything unlocked, NO character filter ─
  section("DEV code (Omololu) REGRESSION — full unlock, NO character filtering");
  await load();   // fresh page → unlock flags reset
  let m0=await menu();
  check("fresh page has no unlocks", m0.beta===false && m0.dev===false);
  const da=await applyCode("Omololu");
  check('applyCode("Omololu") → "dev"', da.result==="dev" && da.dev===true && da.beta===false, `res=${da.result} dev=${da.dev} beta=${da.beta}`);
  m=await menu();
  check("DEV shows the FULL roster (NOT sprite-filtered)", sortJoin(m.selectable)===sortJoin(gt.all), `n=${m.selectable.length}`);
  // The wiped-for-redo fighters are HIDDEN (not merely beta-filtered), so even dev doesn't list them now.
  check("DEV does not list the hidden wiped fighters (piccolo, frieza)", !m.selectable.includes("piccolo") && !m.selectable.includes("frieza"));
  check("DEV roster is strictly larger than the beta sprite set", m.selectable.length>7, `n=${m.selectable.length}`);
  check("DEV also unlocks ONLINE", m.onlineLocked===false);

  // ── The two are independent (beta didn't couple into dev, dev didn't filter) ─
  section("Independence — beta filters, dev does not; neither couples to the other");
  await load();
  await applyCode("GojoV1");
  const betaOnly=await menu();
  check("beta-only: filtered to the sprite roster", betaOnly.selectable.length===spriteSet.length && betaOnly.dev===false);
  await load();
  await applyCode("Omololu");
  const devOnly=await menu();
  check("dev-only: unfiltered full roster", devOnly.selectable.length===gt.all.length && devOnly.beta===false);

  section("errors");
  check("no uncaught JS exceptions", jsErrors.length===0, jsErrors.slice(0,4).join(" | "));
}catch(e){console.error("ERR",e);FAIL++;try{await page.screenshot({path:path.join(OUT,"BETA_ERR.png")});}catch{}}
finally{console.log(`\n════════\n  RESULT: ${PASS} passed, ${FAIL} failed\n════════`);await b.close();server.close();process.exit(FAIL===0?0:1);}
