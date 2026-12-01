// harness/brutality.test.mjs — BRUTALITY ENGINE (real gore-style, per-MOVE finishers).
// Verifies: independent toggles · re-scoped eligibility (exactly the 12 prototype chars + zaraki_shikai,
// hard-exclusions removed) · the per-character/per-move finisher TABLE (static resolve, all 36 entries) ·
// KLASSIC fallback for untagged moves · LIVE finisher render per character/move (real _tryStartBrutality +
// gore particles) · and the Stage-2 killing-blow-MOVE stamp firing in REAL combat (projectile / melee / ult).
import { chromium } from "playwright";
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "harness", "shots"); fs.mkdirSync(OUT, { recursive: true });
const MIME = { ".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".png":"image/png",".jpg":"image/jpeg",".mp3":"audio/mpeg",".json":"application/json" };
function srv(){const s=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split("?")[0]);const f=path.join(ROOT,u==="/"?"/index.html":u);if(!f.startsWith(ROOT)){r.writeHead(403).end();return;}fs.readFile(f,(e,d)=>{if(e){r.writeHead(404).end();return;}r.writeHead(200,{"content-type":MIME[path.extname(f)]||"application/octet-stream"});r.end(d);});});return new Promise(x=>s.listen(0,"127.0.0.1",()=>x(s)));}
let PASS=0,FAIL=0; const check=(n,c,d="")=>{(c?PASS++:FAIL++);console.log(`  ${c?"✅ PASS":"❌ FAIL"}  ${n}${d?`  — ${d}`:""}`);};

// The 23 eligible characters (+ zaraki_shikai shares zaraki). Exactly these are eligible.
// Tier 2: deathstroke, isshiki, orochimaru, alt_sukuna, ghostface_billy.
// Tier 3 (2026-09-17): sasuke, itachi, vegeta, pain, byakuya, yamamoto.
// obito: the obitoKamuiDimension Impact-Hit cascade now HANDS OFF into his KAMUI rift finisher (full gore table
// below) — plus Ten-Tails + phase-through. rick / rickPrime (portal gore) + flash (Speed Force run) round out the roster.
const ELIGIBLE = ["sukuna","toji","frieza","omniman","zaraki","zaraki_shikai","mayuri","madara","jason","naoya","hisoka","ghostface","baki",
  "deathstroke","isshiki","orochimaru","alt_sukuna","ghostface_billy",
  "sasuke","itachi","vegeta","pain","byakuya","yamamoto",
  "tobirama",   // brutality roll-out — Second Hokage (Suiton / Hiraishin / Edo Tensei); full gore table (opt-in routing)
  "gojo",       // brutality roll-out — Gojo Satoru (Blue implode / Red repulse / Hollow Purple annihilate / Limitless); full gore table (opt-in routing)
  "obito",      // Kamui rift / Ten-Tails / phase-through — full gore table (opt-in routing)
  "rick","rickprime",   // portal-gun vacuum + guillotine (Prime adds temporal-ambush trait) — LOWERCASE (engine lowercases rosterKey)
  "flash",      // Speed Force run — grabs + tears through multiple maps / time / dimension / space / sun
  "killua",     // Killua — thunderhead / yo-yo / godspeed-flurry (trait)
  "beerus",     // Beerus — Hakai / Sphere of Destruction / Judgment of Whis
  "goku_rose","sasuke_adult","sasuke_sensei","naruto_seventh",
  "naruto",    // Goku Black / Sasuke (Adult+Sensei) / Naruto (Seventh Hokage + teen naruto)
  "shisui_fallen",   // Shisui (Fallen) — Body Flicker / Flicker Slice / Emerald Susano'o (trait)
  "omega_ranger",   // Omega Ranger (S.P.D.) — Delta Enforcer: one shot → decapitation (gundecap)
  "rengoku","zenitsu","shinobu","inosuke","nezuko",   // Demon Slayer — canonical Breathing-Style finishers (Flame/Thunder/Insect/Beast/Blood-Demon; Nezuko by owner override)
  "buggy"];   // Buggy the Clown — brutalities added deliberately in 7ac56c5f1 (live gore + Academy WATCH reel + cinematic)
// Hard-exclusion list — must NEVER be eligible regardless of style.
const EXCLUDED = ["boruto","kiba","gohan","gon","ben10","albedo","saiki","l_ryuuzaki","light"];   // killua + naruto[teen] + nezuko removed: age-gates lifted by owner request 2026-10-18/19
// Keys that remain OUT of scope (cell was a prototype candidate that stayed removed).
const REMOVED  = ["cell"];
// Full per-character, per-move finisher table (mirrors game.js BRUTALITY_FINISHERS). [char][move] = {name,gore}.
const TABLE = {
  sukuna:   { cleave:{n:"CLEAVE",g:"decap"}, dismantle:{n:"DISMANTLE",g:"slashstorm"}, flameArrow:{n:"FUGA",g:"firearrow"}, domain:{n:"MALEVOLENT SHRINE",g:"domainslash"} },   // cinematic gore set (opt-in routing)
  toji:     { tojiBullet:{n:"POINT BLANK",g:"gunshot"}, tojiChain5:{n:"INVERTED SPEAR",g:"spearrun"}, tojiRapidSlash:{n:"THOUSAND CUTS",g:"slashdance"}, tojiPlayfulCloud:{n:"PLAYFUL CLOUD",g:"bludgeon"}, grab:{n:"FLASH STEP",g:"flashgrab"}, tojiFlyHeads:{n:"CURSED ARSENAL",g:"flyheads"} },   // cinematic weapon set (opt-in routing)
  frieza:   { friezaDeathBeam:{n:"DEATH BEAM",g:"beam"}, friezaDeathBall:{n:"DEATH BALL",g:"crush"}, friezaRush3:{n:"TYRANT'S END",g:"dismember"} },
  omniman:  { omComboFin:{n:"VILTRUMITE FURY",g:"pulp"}, omSkewer:{n:"SKEWER",g:"dismember"}, ultimate:{n:"OBLITERATE",g:"pulp"} },
  zaraki:   { heavy:{n:"KENDO CLEAVE",g:"bisect"}, zarakiHollowStrike:{n:"HOLLOW STRIKE",g:"dismember"}, zarakiBankai:{n:"NOZARASHI",g:"shred"} },
  mayuri:   { mayuriCmd2:{n:"VIVISECTION",g:"dismember"}, mayuriPoison:{n:"NEUROTOXIN",g:"melt"}, ultimate:{n:"ASHISOGI JIZŌ",g:"crush"} },
  madara:   { madaraTengaiMeteor:{n:"TENGAI SHINSEI",g:"meteor"}, ultimate:{n:"TENGAI SHINSEI",g:"meteor"}, madaraSusanooPunch:{n:"SUSANO'O GRIP",g:"susanoograb"}, heavy:{n:"SUSANO'O SLAM",g:"susanooslam"}, madaraFireball:{n:"GREAT FIREBALL",g:"fireball"} },   // cinematic gore set (opt-in routing)
  jason:    { heavy:{n:"MACHETE CHOP",g:"machetechop"}, jRelentless:{n:"RELENTLESS SLASH",g:"dismember"}, jasonMachete:{n:"MACHETE THROW",g:"decap"}, ultimate:{n:"MASSACRE",g:"pulp"} },
  naoya:    { naoyaCombo:{n:"PROJECTION",g:"dismember"}, naoyaDart:{n:"CURSED DART",g:"beam"}, ultimate:{n:"FRAME TRAP",g:"dice"} },
  hisoka:   { hisokaRekka2:{n:"TEXTURE SURPRISE",g:"dice"}, bungeeGum:{n:"BUNGEE GUM",g:"bungeegum"}, hisoka_card:{n:"CARD STORM",g:"cardstorm"} },   // bungeegum LIVE · cardstorm snapshot (topples)
  ghostface:{ ghostfaceCombo3:{n:"FRENZY",g:"dismember"}, gfLunge:{n:"GUTTING LUNGE",g:"gut"}, ultimate:{n:"THE FINAL ACT",g:"decap"} },
  baki:     { bakiG2:{n:"GRAPPLE TEAR",g:"dismember"}, bakiRush:{n:"DEMON RUSH",g:"pulp"}, bakiRising:{n:"RISING FANG",g:"crush"} },
  // ── Tier 2 ──
  deathstroke:    { dsSwordSlash:{n:"PROMETHIUM CLEAVE",g:"bisect"}, dsDrawCut:{n:"DRAW & QUARTER",g:"dismember"}, dsRunSlash:{n:"TERMINATED",g:"dice"} },
  isshiki:        { isshikiGround3:{n:"OTSUTSUKI JUDGMENT",g:"dismember"}, isshikiSukuCast:{n:"SUKUNAHIKONA",g:"pulp"}, isshikiFin2:{n:"DAIKOKUTEN",g:"bisect"} },
  orochimaru:     { orochimaruChain3:{n:"HYDRA MAW",g:"gut"}, orochimaruSwordLunge:{n:"KUSANAGI",g:"beam"}, oroSnake:{n:"HIDDEN SHADOW SNAKES",g:"shred"} },
  alt_sukuna:     { altSukunaCleave2:{n:"CLEAVE",g:"bisect"}, altSukunaBeam:{n:"FŪGA",g:"beam"}, altSukunaSpinkick:{n:"DISMANTLE",g:"dice"} },
  ghostface_billy:{ gfLunge:{n:"GUTTING LUNGE",g:"gut"}, gfLowCut:{n:"HAMSTRING",g:"dismember"}, ultimate:{n:"THE FINAL ACT",g:"dice"} },
  // ── Tier 3 (2026-09-17) ──
  sasuke:   { chidoriKoiten:{n:"CHIDORI",g:"electrocute"}, heavy:{n:"LIONS FANG",g:"bladecut"}, susanooSword:{n:"SUSANO'O",g:"sasukesusanoo"}, up:{n:"KIRIN",g:"kirin"} },   // UPGRADED to LIVE set
  itachi:   { heavy:{n:"SHARINGAN CUT",g:"bisect"}, itachiFireball:{n:"AMATERASU",g:"melt"}, susanooSword:{n:"TOTSUKA BLADE",g:"beam"} },
  vegeta:   { galickGun:{n:"GALICK GUN",g:"beam"}, finalFlash:{n:"FINAL FLASH",g:"crush"}, bigBang:{n:"BIG BANG",g:"pulp"} },
  pain:     { painAlmightyPush:{n:"ALMIGHTY PUSH",g:"squish"}, painAlmightyPull:{n:"ALMIGHTY PULL",g:"pull"}, ultimate:{n:"CHIBAKU TENSEI",g:"meteor"} },   // cinematic gore set (opt-in routing): squish + pull + meteor
  byakuya:  { light:{n:"SENKA",g:"beam"}, heavy:{n:"SENBONZAKURA",g:"bisect"}, byakuyaPetal:{n:"SCATTER",g:"dice"} },
  yamamoto: { yamamotoStab:{n:"JOKAKU ENJO",g:"bisect"}, yamamotoBeam:{n:"RYUJIN JAKKA",g:"melt"}, heavy:{n:"ENNETSU JIGOKU",g:"crush"} },
  // ── Brutality roll-out (2026-10-18): Obito / Rick / Rick Prime / Flash. Move-keyed entries only (Rick Prime's
  //    TEMPORAL AMBUSH is a trait, tested in brutality_rick.mjs via setTrait). ──
  obito:    { obitoKamuiDimension:{n:"KAMUI",g:"kamuivacuum"}, ultimate:{n:"TEN-TAILS",g:"juubi"}, heavy:{n:"PHASE EXECUTION",g:"phasekill"}, up:{n:"GEDŌ MAZŌ",g:"gedomazo"}, air:{n:"MOKUTON",g:"mokuton"} },   // cinematic Kamui set (opt-in routing)
  rick:     { portalLaser:{n:"PORTAL VACUUM",g:"portalvacuum"}, heavy:{n:"PORTAL GUILLOTINE",g:"portalguillotine"}, rocket:{n:"ROCKET",g:"fireball"}, selfDestructBlast:{n:"NUKE",g:"repulse"} },   // portal-gun gore + rocket/nuke (opt-in routing)
  rickprime:{ primePortalBlast:{n:"PORTAL VACUUM",g:"portalvacuum"}, heavy:{n:"PORTAL GUILLOTINE",g:"portalguillotine"}, up:{n:"MULTIVERSE COLLAPSE",g:"implode"}, air:{n:"PORTAL BEAM",g:"annihilate"} },   // LOWERCASE table key; (+ __trait_rewind TEMPORAL AMBUSH, tested separately)
  flash:    { grab:{n:"SPEED FORCE",g:"speedrun"}, spinAttack:{n:"CHRONO BREAK",g:"chronorun"}, tornado:{n:"DIMENSION RUN",g:"dimensionrun"}, heavy:{n:"DEAD SPACE",g:"spacevacuum"}, up:{n:"SUPERNOVA",g:"solarrun"} },   // Flash RUN family — maps/time/dimension/space/sun (opt-in routing)
  killua:   { lightningPalm:{n:"THUNDERHEAD",g:"electrocute"}, killua_yoyo:{n:"YO-YO",g:"yoyobisect"} },   // Killua — electrocution / yo-yo bisect (+ __trait_godspeed GODSPEED FLURRY, tested separately via setTrait)
  beerus:   { hakai:{n:"HAKAI",g:"hakai"}, ultimate:{n:"SPHERE OF DESTRUCTION",g:"destructionsphere"}, heavy:{n:"JUDGMENT OF WHIS",g:"whisslam"} },   // Beerus — erasure / god-ki orb / Whis slam (opt-in routing)
  goku_rose:     { roseScythe:{n:"GOD SPLIT CUT",g:"bladecut"}, roseSword:{n:"SWORD OF LIGHT",g:"bladecut"}, roseKameha:{n:"BLACK KAMEHAMEHA",g:"annihilate"} },   // Goku Black (Rosé)
  sasuke_adult:  { chidori:{n:"CHIDORI",g:"electrocute"}, heavy:{n:"SWORD",g:"bladecut"}, amaterasu:{n:"AMATERASU",g:"amaterasu"}, saChibakuTensei:{n:"CHIBAKU TENSEI",g:"implode"}, up:{n:"SUSANO'O",g:"sasukesusanoo"} },
  sasuke_sensei: { ssChidori:{n:"CHIDORI",g:"electrocute"}, heavy:{n:"SWORD",g:"bladecut"}, ssAmaterasu:{n:"AMATERASU",g:"amaterasu"}, ssShinraTensei:{n:"RINNEGAN VOID",g:"implode"}, up:{n:"KIRIN",g:"kirin"} },
  naruto_seventh:{ up:{n:"UZUMAKI BARRAGE",g:"uzumakibarrage"}, n7Bijuudama:{n:"TAILED BEAST BOMB",g:"tbb"}, n7Rasengan:{n:"RASENGAN",g:"rasengan"}, n7Rasenshuriken:{n:"RASENSHURIKEN",g:"rasenshuriken"} },   // Naruto (Seventh Hokage, adult)
  naruto:        { tbb:{n:"TAILED BEAST BOMB",g:"tbb"}, rasengan:{n:"RASENGAN",g:"rasengan"}, rasenshuriken:{n:"RASENSHURIKEN",g:"rasenshuriken"}, up:{n:"UZUMAKI BARRAGE",g:"uzumakibarrage"} },   // Naruto (teen) — age-gate lifted
  shisui_fallen: { shisuiFallenFlickerStrike:{n:"BODY FLICKER",g:"bodyflicker"}, heavy:{n:"FLICKER SLICE",g:"flickerslice"}, up:{n:"EMERALD SUSANO'O",g:"shisuisusanoo"}, shisuiFallenKotoamatsukami:{n:"KOTOAMATSUKAMI",g:"kotoamatsukami"} },   // Shisui (Fallen)
  omega_ranger: { omGunBolt:{n:"DELTA ENFORCER",g:"gundecap"}, ultimate:{n:"OMEGA SABER",g:"swordsmoke"}, omSword7:{n:"OMEGA SABER",g:"swordsmoke"} },   // Omega Ranger (S.P.D.) — one shot → head drops · saber barrage from the smoke
  rengoku: { heavy:{n:"FLAME BREATHING",g:"flamecleave"}, rengokuSuperDown:{n:"FLAME TIGER",g:"flamerush"}, ultimate:{n:"NINTH FORM: RENGOKU",g:"flamecleave"} },   // Flame tiger → incinerate
  zenitsu: { zenUltimate:{n:"THUNDER BREATHING",g:"thunderdash"}, zenThunderclap:{n:"THUNDERCLAP & FLASH",g:"thunderdash"} },   // Godspeed bolt-dash
  shinobu: { shinobuPoison:{n:"INSECT BREATHING",g:"poisonmelt"}, heavy:{n:"INSECT BREATHING",g:"poisonmelt"} },   // stabs → dissolve
  inosuke: { inosukeB5:{n:"BEAST BREATHING",g:"beastmaul"}, beastLunge:{n:"BEAST BREATHING",g:"beastmaul"}, beastSpin:{n:"BEAST BREATHING",g:"beastmaul"} },   // dual-blade → chunks
  nezuko: { nezukoCombo2:{n:"BLOOD DEMON ART",g:"bloodburst"}, nezukoUlt1a:{n:"EXPLODING BLOOD",g:"bloodburst"}, nezukoBite:{n:"BLOOD DEMON ART",g:"bloodburst"} },   // claw → pink detonation
};
const TABLE_ENTRIES = Object.values(TABLE).reduce((a, m) => a + Object.keys(m).length, 0);   // 51

try {
  const server = await srv(); const base = `http://127.0.0.1:${server.address().port}`;
  const b = await chromium.launch({ headless: true });
  const page = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs=[]; page.on("pageerror",e=>errs.push(String(e)));
  const boot = async (p1="ghostface", p2="goku") => {
    await page.goto(`${base}/index.html?harness=1&p1=${p1}&p2=${p2}`, { waitUntil: "load" });
    await page.waitForFunction(() => !!(window.__harness && window.__harness.brutality));
    await page.waitForTimeout(150);
  };
  await boot();

  // ── Independent toggles ─────────────────────────────────────────────────────────────────────────
  let t = await page.evaluate(() => { window.__harness.brutality.setBlood(true); window.__harness.brutality.setBrutality(false); return window.__harness.brutality.toggles(); });
  check("blood ON + brutality OFF set independently", t.blood === true && t.brutality === false, JSON.stringify(t));
  t = await page.evaluate(() => { window.__harness.brutality.setBlood(false); window.__harness.brutality.setBrutality(true); return window.__harness.brutality.toggles(); });
  check("blood OFF + brutality ON set independently", t.blood === false && t.brutality === true, JSON.stringify(t));

  // ── Stage 5: eligibility re-scoped to EXACTLY the 12 (+zaraki_shikai) ────────────────────────────
  const elig = await page.evaluate(() => window.__harness.brutality.eligible());
  const eligSorted = [...elig].sort().join(",");
  const wantSorted = [...ELIGIBLE].sort().join(",");
  check("eligible set is EXACTLY the 17 eligible chars (+zaraki_shikai)", eligSorted === wantSorted, `got [${eligSorted}]`);
  const inCount = await page.evaluate(list => list.filter(k => window.__harness.brutality.canTrigger(k)), ELIGIBLE);
  check("all eligible winners are eligible", inCount.length === ELIGIBLE.length, `eligible: ${inCount.length}/${ELIGIBLE.length}`);
  const leaked = await page.evaluate(list => list.filter(k => window.__harness.brutality.canTrigger(k)), EXCLUDED);
  check("hard-exclusion list is NEVER eligible", leaked.length === 0, leaked.length ? `LEAKED: ${leaked.join(",")}` : "none");
  const stillRemoved = await page.evaluate(list => list.filter(k => window.__harness.brutality.canTrigger(k)), REMOVED);
  check("out-of-scope key (cell) is NOT eligible", stillRemoved.length === 0, stillRemoved.length ? `STILL IN: ${stillRemoved.join(",")}` : "none");

  // ── Stage 3+4: per-CHARACTER, per-MOVE finisher TABLE (static resolve, all 36) ───────────────────
  let tableOk = 0, tableBad = [];
  for (const [ch, moves] of Object.entries(TABLE)) {
    for (const [mv, exp] of Object.entries(moves)) {
      const r = await page.evaluate(([c,m]) => window.__harness.brutality.finisherFor(c,m), [ch, mv]);
      if (r && r.name === exp.n && r.gore === exp.g && r.klassic === false) tableOk++;
      else tableBad.push(`${ch}/${mv}→${JSON.stringify(r)}(want ${exp.n}/${exp.g})`);
    }
  }
  check(`all ${TABLE_ENTRIES} per-move finishers resolve to the correct name + gore`, tableBad.length === 0, tableBad.length ? tableBad.slice(0,4).join(" | ") : `${tableOk}/${TABLE_ENTRIES} correct`);

  // Stage 4 strictness: NO fuzzy match — an untagged move / null → KLASSIC, never a wrong signature.
  const bogus = await page.evaluate(() => window.__harness.brutality.finisherFor("sukuna","__not_a_move__"));
  check("untagged move → KLASSIC fallback (not a wrong signature)", bogus.klassic === true && bogus.name === "BRUTALITY" && bogus.gore === "generic", JSON.stringify(bogus));
  const nullMove = await page.evaluate(() => window.__harness.brutality.finisherFor("baki", null));
  check("null killing-blow move → KLASSIC fallback", nullMove.klassic === true, JSON.stringify(nullMove));
  const shikai = await page.evaluate(() => window.__harness.brutality.finisherFor("zaraki_shikai","zarakiBankai"));
  check("zaraki_shikai shares zaraki's table (zarakiBankai → NOZARASHI)", shikai.name === "NOZARASHI" && shikai.gore === "shred", JSON.stringify(shikai));

  // ── Gate checks (toggle OFF / time-over / ineligible) ────────────────────────────────────────────
  await page.evaluate(() => { window.__harness.start({ mode:"vs", difficulty:"easy" }); window.__harness.skipToBattle(); });
  await page.waitForTimeout(350);
  await page.evaluate(() => window.__harness.brutality.setBrutality(false));
  const off = await page.evaluate(() => window.__harness.brutality.trigger("p1", true, "gfLunge"));
  check("toggle OFF → finisher does NOT trigger on a KO", off === false);
  await page.evaluate(() => { window.__harness.brutality.setBrutality(true); window.__harness.brutality.setHp("p2", 500); });   // heal the dummy the OFF-trigger KO'd, so this is a genuine loser-alive case
  const timeOver = await page.evaluate(() => window.__harness.brutality.trigger("p1", false, "gfLunge"));
  check("time-over win (loser alive) → finisher does NOT trigger", timeOver === false);
  const inelig = await page.evaluate(() => window.__harness.brutality.canTrigger("gon"));   // naruto[teen]'s gate was lifted by owner request → use a still-excluded CHILD (Gon)
  check("hard-excluded winner (Gon) cannot trigger a finisher", inelig === false);

  // ── LIVE finisher render per CHARACTER + per MOVE (real _tryStartBrutality + gore particles) ──────
  async function liveChar(ch) {
    await boot(ch === "zaraki_shikai" ? "zaraki" : ch === "rickprime" ? "rickPrime" : ch, "goku");   // brutality table keys are lowercase; the character registry key for Rick Prime is camelCase "rickPrime"
    await page.evaluate(() => window.__harness.brutality.setBrutality(true));
    await page.evaluate(() => { window.__harness.start({ mode:"vs", difficulty:"easy" }); window.__harness.skipToBattle(); });
    await page.waitForTimeout(350);
    const moves = Object.entries(TABLE[ch]);
    let good = 0, bad = [];
    for (const [mv, exp] of moves) {
      const ok = await page.evaluate(m => window.__harness.brutality.trigger("p1", true, m), mv);
      await page.waitForTimeout(140);   // let the sprite-bisection capture + halves begin separating
      const s = await page.evaluate(() => window.__harness.brutality.state());
      const snapOK = s.live ? true : (s.split === true && s.captured === true);   // LIVE finishers animate the real fighters → no snapshot capture expected
      if (ok && s.active && s.move === mv && s.finisher && s.finisher.name === exp.n && s.finisher.gore === exp.g && snapOK) good++;
      else bad.push(`${mv}:${JSON.stringify(s)}`);
      if (mv === (moves[1] || moves[0])[0]) await page.screenshot({ path: path.join(OUT, `BRUTALITY_${ch}_${exp.n.toLowerCase().replace(/[^a-z0-9]+/g,"_")}.png`), clip: { x:0,y:0,width:1280,height:720 } });
    }
    check(`LIVE ${ch}: all ${moves.length} per-move finishers fire (correct signature + sprite-bisection captured)`, bad.length === 0, bad.length ? bad.slice(0,2).join(" | ") : `${good}/${moves.length}`);
  }
  for (const ch of Object.keys(TABLE)) await liveChar(ch);

  // KLASSIC fallback LIVE: an eligible winner + an untagged move → generic gore burst still fires.
  await boot("jason", "goku");
  await page.evaluate(() => window.__harness.brutality.setBrutality(true));
  await page.evaluate(() => { window.__harness.start({ mode:"vs", difficulty:"easy" }); window.__harness.skipToBattle(); });
  await page.waitForTimeout(300);
  await page.evaluate(() => window.__harness.brutality.trigger("p1", true, "__untagged__"));
  await page.waitForTimeout(150);
  const kl = await page.evaluate(() => window.__harness.brutality.state());
  check("KLASSIC fallback fires live for an untagged killing-blow move (generic name, sprite-bisection render)", kl.active && kl.finisher && kl.finisher.name === "BRUTALITY" && kl.finisher.gore === "generic" && kl.split === true, JSON.stringify(kl));

  // ── Stage 2: killing-blow-MOVE stamp in REAL combat (projectile / melee / ultimate paths) ─────────
  // Make each KO the MATCH-DECIDING one (setRoundWins 1-0 → this KO wins): a match-over KO does NOT reset the
  // round, so p1's _killingBlowMove stamp persists AND the real _tryStartBrutality fires — we assert BOTH the
  // stamp (killMove) and the finisher the real pipeline selected from it (brutality.state).
  // Fire a REAL move at a near-death dummy and confirm combat.js stamps p1._killingBlowMove. Polls for the
  // stamp (the KO lands some frames after firing) and re-fires if a melee lunge whiffed. The finisher SELECTION
  // from that move is proven exhaustively by the 36 static + 36 live-trigger checks + the projectile full-
  // pipeline check below; here we isolate the Stage-2 STAMP firing across each real damage path.
  async function realKO(char, p2char, fire, expectMove, tries = 3) {
    await boot(char, p2char);
    await page.evaluate(() => window.__harness.brutality.setBrutality(true));
    await page.evaluate(() => { window.__harness.start({ mode:"vs", difficulty:"easy" }); window.__harness.skipToBattle(); });
    await page.waitForTimeout(350);
    await page.evaluate(() => { window.__harness.setRoundWins?.(1, 0); window.__harness.setP2ForceBlock?.(false); });
    let km = null;
    for (let attempt = 0; attempt < tries && km !== expectMove; attempt++) {
      await page.evaluate(setup => {
        const px = window.__harness.p1Pos ? window.__harness.p1Pos().x : 300;
        if (setup.p2x != null) window.__harness.setP2X?.(px + setup.p2x);
        window.__harness.brutality.setHp("p2", setup.hp);
        window.__harness.hurtP2?.(60);   // freeze the dummy in hitstun so a melee lunge can't be walked out of
      }, fire.setup);
      await page.evaluate(f => (f.kind === "ult" ? window.__harness.brutality.p1Ult() : window.__harness.brutality.p1Spec(f.dir ?? null)), fire);
      for (let w = 0; w < 20 && km !== expectMove; w++) {   // poll ~3s for the KO to land + stamp
        await page.waitForTimeout(150);
        km = await page.evaluate(() => window.__harness.brutality.killMove("p1"));
      }
    }
    check(`REAL combat: ${char} ${fire.label} KO stamps killing-blow move '${expectMove}'`, km === expectMove, `killMove=${km}`);
  }
  // (a) PROJECTILE path: Frieza Death Beam flies across and KOs → stamps proj.name "friezaDeathBeam".
  await realKO("frieza", "goku", { kind: "spec", dir: null, label: "Death Beam (projectile path)", setup: { p2x: 240, hp: 25 } }, "friezaDeathBeam");
  // (b) MELEE path (resolveAttackHit): Zaraki's Bankai is a MELEE attack — lunge + wide hitbox — routed through
  // the SAME melee choke the normals/rekka/melee-specials use → stamps currentMove "zarakiBankai".
  await realKO("zaraki", "goku", { kind: "ult", label: "Bankai (melee resolveAttackHit path)", setup: { p2x: 40, hp: 12 } }, "zarakiBankai");
  // (c) CINEMATIC-ULTIMATE path (direct applyScaledDamage {move:"ultimate"}): Ghostface's Final Act sure-hit KOs.
  await realKO("ghostface", "goku", { kind: "ult", label: "The Final Act (cinematic-ult path)", setup: { hp: 40 } }, "ultimate");

  // ── Tier 2: each of the 5 new chars lands its TAGGED move as the REAL killing blow (B3) ────────────
  // Neutral special per char, fired at a frozen near-death dummy → the exact tagged move stamps.
  await realKO("deathstroke",     "goku", { kind: "spec", dir: null, label: "Sword Slash (melee)",   setup: { p2x: 40,  hp: 20 } }, "dsSwordSlash");     // → PROMETHIUM CLEAVE
  await realKO("isshiki",         "goku", { kind: "spec", dir: null, label: "Sukunahikona (melee)",  setup: { p2x: 40,  hp: 20 } }, "isshikiSukuCast");  // → SUKUNAHIKONA
  await realKO("orochimaru",      "goku", { kind: "spec", dir: null, label: "Snake Spit (projectile)",setup: { p2x: 220, hp: 20 } }, "oroSnake");        // → HIDDEN SHADOW SNAKES
  await realKO("alt_sukuna",      "goku", { kind: "spec", dir: null, label: "Fūga arrow (projectile)",setup: { p2x: 220, hp: 20 } }, "altSukunaBeam");   // → FŪGA
  await realKO("ghostface_billy", "goku", { kind: "spec", dir: null, label: "Gutting Lunge (melee)",  setup: { p2x: 40,  hp: 20 } }, "gfLunge");         // → GUTTING LUNGE

  // PROJECTILE FULL PIPELINE (real move → real KO → real _tryStartBrutality → finisher picked FROM the move):
  await boot("frieza", "goku");
  await page.evaluate(() => window.__harness.brutality.setBrutality(true));
  await page.evaluate(() => { window.__harness.start({ mode:"vs", difficulty:"easy" }); window.__harness.skipToBattle(); });
  await page.waitForTimeout(350);
  await page.evaluate(() => { window.__harness.setRoundWins?.(1, 0); window.__harness.setP2ForceBlock?.(false); });
  // Re-arm + re-fire each iteration until the finisher is live (freeze p2 so the beam can't be walked out of),
  // so this doesn't hinge on a single beam's travel timing landing inside the poll window.
  let fp = { active:false };
  for (let w = 0; w < 16 && !fp.active; w++) {
    await page.evaluate(() => { const px = window.__harness.p1Pos ? window.__harness.p1Pos().x : 300; window.__harness.setP2X?.(px + 240); window.__harness.hurtP2?.(60); window.__harness.brutality.setHp("p2", 25); window.__harness.brutality.p1Spec(null); });
    await page.waitForTimeout(150);
    fp = await page.evaluate(() => window.__harness.brutality.state());
  }
  check("REAL pipeline: projectile KO → _tryStartBrutality picks the finisher FROM the stamped move (DEATH BEAM/beam) + sprite-bisection", fp.active && fp.move === "friezaDeathBeam" && fp.finisher && fp.finisher.name === "DEATH BEAM" && fp.finisher.gore === "beam" && fp.split === true, JSON.stringify(fp));

  check("no page errors across the full brutality flow", errs.length === 0, errs.slice(0,3).join(" | ") || "none");
  await b.close(); server.close();
} catch (e) { console.error(e); FAIL++; }

console.log(`\n════════════════════════════════════════\n  RESULT: ${PASS} passed, ${FAIL} failed\n════════════════════════════════════════`);
process.exit(FAIL ? 1 : 0);
