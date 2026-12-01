import { samuraiThemeBody } from './samuraiThemes.js'
// sprite.js
// Combined sprite handler:
// - Self-contained sprite renderer
// - Optional animationProfile.js support
// - Hitstop freeze, hurt priority, attack-name action routing
// - Anchoring, directional flipping, frame syncing to attack duration
// - Fallback box renderer
// - Spawn events for projectiles/summons/effects
//
// Exports: SpriteHandler, preloadCharacterSprites, preloadSheets, processPendingSpawns

import { kevinAction } from './kevinView.js'
import { benThemedSheet } from "./benThemeRecolor.js"   // Ben 10 cosmetic THEMES: the same sheet, recoloured once + cached (render-only, ben10-gated)
import { isFlying } from "./flight.js"   // FLIGHT MODULE: map _flightCtl.poseKey → flight animation (gated; no-op for non-flyers)
import { violetSpriteAction, violetAlpha } from './violetView.js'   // Violet Parr: invisible strips + 35 % alpha (render-only, violet-gated)
import { albedoThemeSheet } from './albedoThemeCache.js'; import { albedoThemeForFighter } from './albedoThemes.js'   // Albedo skin themes: render-only, null for every non-Albedo-theme fighter
import { bloodFrame } from "./battleBlood.js"
import { dnaSchemeSheet, drawDnaEmblem } from './dnaScanFx.js'; import { isOmniSkin } from './omniTheme.js'   // DNA scan / Skill Hunter: copied body in the copier's colours + badge (render-only)   // MSV1-BLOOD: progressive damage blood (sprite-pixel wounds from data/bloodmaps; render-only)

// ─────────────────────────────────────────────────────────────────
// SKILL HUNTER (Chrollo) TRANSFORM TINT — a runtime canvas filter applied to the COPIED character's
// sprite for the whole stolen-form window (fighter._shActive). ONE shared treatment for ANY copied
// character (no per-opponent bespoke art — that scope grows with every future roster addition), and
// DELIBERATELY DISTINCT from the Edo Tensei near-black reanimation wash: this is a LIGHTER, clearly
// PURPLE "possession" tint keyed to Chrollo's own coat colour (#4A2E5C) so players never confuse
// "Chrollo wearing a stolen power" with an actual reanimated Edo Tensei summon. Applied inside the
// draw()'s ctx.save()/restore() pair, so it auto-clears the moment the window ends and the copied
// character (if later fought for real) renders normally everywhere else.
// GLOBAL render-size bump (+18%), applied to every real fighter's body in draw(). EXPORTED as the single
// source of truth so shadow clones (summons.js drawSummons) scale by the SAME factor — otherwise a clone
// renders ~15% smaller than its own fighter (1 ÷ 1.18). Retuning here retunes clones automatically.
export const GLOBAL_SPRITE_SCALE = 1.18;   // +18%
const SKILL_HUNTER_TINT = "grayscale(0.4) sepia(1) hue-rotate(235deg) saturate(1.7) brightness(0.85)";
// Toji Reincarnated Form (Stage 6) — a menacing crimson wash (no distinct form art exists), driven by
// fighter._reincarnated (set on the 2nd comeback save OR a manual Super/X cast).
const TOJI_REINCARNATED_TINT = "sepia(0.7) saturate(2.4) hue-rotate(-28deg) brightness(0.9)";
// EDO TENSEI reanimation wash. Instead of pre-baked near-black __reanim sheets, wash the vessel's OWN base art
// in a sickly, pale green-gray "reanimated corpse" tint — desaturate the living colour out, push the residue
// toward a decayed greenish pallor, lift it pale. Paired with drawEdoReanimOverlay (procedural seam/mottle).
// Works on ANY vessel's base sprites → no per-char art. Gated on fighter._edoActive.
const EDO_REANIM_TINT = "grayscale(0.82) sepia(0.45) hue-rotate(55deg) saturate(0.72) brightness(1.07) contrast(0.92)";
// FRIEZA transformations (no pre-baked recolor sheets — canon Golden/Black are the SAME body recolored, so a
// canvas TINT over the base art is the right tool). GOLDEN = warm gold wash over the white body; BLACK = the
// ceiling-tier dark form (deep violet-black). Gated on _goldenFriezaActive / _blackFriezaActive.
const FRIEZA_GOLDEN_TINT = "sepia(1) saturate(3.4) hue-rotate(-18deg) brightness(1.12) contrast(1.05)";
const FRIEZA_BLACK_TINT  = "grayscale(0.5) brightness(0.34) contrast(1.35) saturate(1.4) hue-rotate(255deg)";
// PICCOLO transformations — ★PALETTE-TINT PLACEHOLDER (prototype scope, owner 2026-08-22). Canon Potential
// Unleashed / Orange Piccolo change body SHAPE too, but that remodel is deferred (no art); a clean canvas tint
// over the base green Piccolo is the honest stand-in. TIER 1 Potential Unleashed = a brighter YELLOW-GREEN wash
// (skin nudged green→yellow-green + brightened). TIER 2 Orange Piccolo = a warm ORANGE wash over the whole body
// (approximates orange skin; the precise red-eyes/black-eye-markings are NOT achievable via a global tint and
// are part of the deferred bespoke art). Gated on _piccoloPotentialActive / _piccoloOrangeActive.
const PICCOLO_POTENTIAL_TINT = "saturate(1.55) hue-rotate(-32deg) brightness(1.16) contrast(1.04)";
const PICCOLO_ORANGE_TINT    = "sepia(0.95) saturate(2.7) hue-rotate(-12deg) brightness(1.08) contrast(1.06)";
// ghostface_exe identity-swap recognition wash strength — translucent enough that the borrowed character's own
// art/animation stays clearly readable (recognition aid, not a recolor); opaque enough to name the skin at a glance.
const IDSWAP_TINT_ALPHA = 0.3;

// ITEM 3 (2026-09-02) — GOKU per-form ATTACK-art tint (PLACEHOLDER, Piccolo precedent above). Goku's
// transform swaps his LOCOMOTION/idle to REAL recolored EB sheets (GOKU_FORM_ANIM in abilities.js), but no
// per-form ATTACK sheets exist on disk (light/heavy/up/air/down_air/gokuRush1-3/dragonFist/gokuKamehameha),
// so those fell back to BASE (black-haired) art and read as "un-transformed" mid-combo. As a stopgap — exactly
// like Piccolo Potential/Orange — a canvas palette-tint recolors those ATTACK frames toward the form colour,
// gated on fighter.transformIndex (1=SSJ gold / 2=SSG red / 3=SSBlue). It is applied ONLY to the attack
// actions below (NOT to idle/jump/dash, which already use real recoloured sheets → no double-tint). Pending
// real per-form attack art, which would replace this tint (same as the deferred bespoke Piccolo remodel).
const GOKU_SSJ_TINT    = "sepia(0.85) saturate(3.0) hue-rotate(-14deg) brightness(1.14) contrast(1.05)";   // SSJ gold
const GOKU_SSG_TINT    = "sepia(0.55) saturate(3.2) hue-rotate(-48deg) brightness(1.04) contrast(1.08)";   // SSG red/rosé
const GOKU_SSBLUE_TINT = "saturate(2.6) hue-rotate(165deg) brightness(1.10) contrast(1.05)";               // SSBlue
const GOKU_FORM_TINTS  = [null, GOKU_SSJ_TINT, GOKU_SSG_TINT, GOKU_SSBLUE_TINT];   // index = transformIndex (0=base=no tint)
const GOKU_TINTED_ACTIONS = new Set(["light", "heavy", "up", "air", "down_air", "gokuRush1", "gokuRush2", "gokuRush3", "dragonFist", "gokuKamehameha"]);

// Naruto (Hokage) STAGE 3 — KCM golden ATTACK-art tint. KCM swaps locomotion/idle/light to the REAL
// golden sheets (Vaydra V set + JUS golden Combo 2), but the heavy/up/air/down_air + special cast poses
// have no golden art, so they fall back to the orange BASE sheets and read "un-transformed" mid-combo.
// Same stopgap as Goku/Piccolo: a canvas gold tint on exactly those actions, gated on fighter._nhKcm.
const NH_KCM_TINT = "sepia(0.7) saturate(2.6) hue-rotate(-12deg) brightness(1.13) contrast(1.04)";
const NH_KCM_TINTED_ACTIONS = new Set(["heavy", "up", "air", "down_air", "nhRasenganCast", "nhRasenshurikenCast", "nhDotonCast", "nhThrowCast", "nhKuchiyoseCast"]);

// IMPACT FRAME — JJK "Black Flash" sprite palette-swap. At hit-connect the struck + striking fighters snap
// (for 2-5 frames) to a stark, ROUGH, jarring look: (1) a ctx.filter crushes the body to a hard high-contrast
// near-black CHARCOAL (palette-independent — reads on orange Goku or blue Sasuke alike), then (2) a flat
// cursed-RED silhouette (#c8102e — the exact Black-Flash red from Yuji's ultimate) is washed over it via the
// same source-in mask the identity-swap tint uses. Charcoal body + blood-red wash = the Black Flash impact.
// Extremity escalates with the impact level (0..3 = combo tier + hit weight): deeper contrast, darker, redder.
// game.js stamps fighter._impactFlash; this recolors while it's live. Brief → a stark POP, not a wash.
// CORRECTED (the prior escalation overshot into an unreadable red blob): the charcoal is now BOLD INKED
// LINEWORK — high contrast for a stark manga-ink look, but brightness kept UP so limbs/pose/detail stay
// readable (NOT crushed to a black-then-red-flooded silhouette). The red no longer floods: it's applied via
// MULTIPLY (see the overlay draw below) so it TINTS the inked linework, preserving edges — it never replaces
// the sprite. The 0→3 curve still escalates (bolder ink + stronger red tint), but stays legible at every tier.
const IMPACT_FLASH_TINTS = [
  "grayscale(1) contrast(1.7) brightness(1.02)",  // 0 base — light inking, clearly still the character
  "grayscale(1) contrast(2.1) brightness(0.98)",  // 1
  "grayscale(1) contrast(2.6) brightness(0.94)",  // 2
  "grayscale(1) contrast(3.1) brightness(0.90)",  // 3 max — bold ink, highlights still visible (was 7.5/0.32 = a black blob)
];
const IMPACT_FLASH_RED       = "#e0142e";                       // Black-Flash red
const IMPACT_FLASH_RED_ALPHA = [0.45, 0.55, 0.65, 0.75];        // MULTIPLY-tint strength — modulates the ink, never a flat fill
function _impactFlashTint(fl) { return IMPACT_FLASH_TINTS[Math.max(0, Math.min(3, (fl && fl.level) | 0))]; }
function _impactFlashLevel(fl) { return Math.max(0, Math.min(3, (fl && fl.level) | 0)); }
// Silhouette-overlay params, keyed on the OPTIONAL `phase` field (set ONLY by the Impact Hit cascade so the
// SAME recolor infra cycles the sprite black→red→white alongside the bg wash). Per-hit Black Flash callers
// don't set `phase` → the default branch = the classic cursed-red MULTIPLY, i.e. unchanged behaviour.
function _impactFlashOverlay(fl) {
  switch (fl && fl.phase) {
    case "black": return { color: "#05060b", alpha: 0.60, op: "multiply" };     // deepen the inked sprite to near-black
    case "red":   return { color: IMPACT_FLASH_RED, alpha: 0.82, op: "multiply" };  // stark cursed-red wash
    case "white": return { color: "#eef4ff", alpha: 0.86, op: "source-over" };   // blow the silhouette out to white
    case "hold":  return { color: IMPACT_FLASH_RED, alpha: 0.58, op: "multiply" };  // settle on red (matches the bg hold)
    default:      return { color: IMPACT_FLASH_RED, alpha: IMPACT_FLASH_RED_ALPHA[_impactFlashLevel(fl)], op: "multiply" };
  }
}

// ─────────────────────────────────────────────────────────────────
// OPTIONAL DEPENDENCY — animationProfile.js
// If missing, the module still works using fallback rendering.
// ─────────────────────────────────────────────────────────────────
let _getProfile = () => null;
let _getAction = () => null;
let _FALLBACK = {
  frames: 4,
  width: 128,
  height: 128,
  speed: 8,
  loop: true,
  lockLastFrame: false,
  anchorX: 0,
  anchorY: 0,
  sheet: null
};

try {
  const mod = await import("./animationProfile.js");
  _getProfile = mod.getProfile || _getProfile;
  _getAction = mod.getAction || _getAction;
  _FALLBACK = mod.FALLBACK_ACTION || _FALLBACK;
} catch (_) {
  // animationProfile.js not present — fallback rendering will be used
}


// ─────────────────────────────────────────────────────────────────
// SPRITE SHEET CACHE
// ─────────────────────────────────────────────────────────────────
const _cache = new Map();

// Number of distinct sheet images loaded/loading this session (profiling overlay, Stage 22D).
// After atlasing, an atlased character contributes 1 entry instead of 20-40.
export function loadedSheetCount() { return _cache.size; }

function _loadSheet(path) {
  if (!path) return null;
  if (_cache.has(path)) return _cache.get(path);

  const img = new Image();
  // CACHE-BUST sprite sheets like the JS modules are. PNGs are loaded by bare path, so a browser
  // caches them indefinitely and never picks up a re-sliced/recoloured sheet without a manual hard
  // refresh. tools/stamp_version.mjs stamps window.__ASSET_V (a content hash of modules + sheet
  // sizes) into index.html; appending it means every build ships fresh sheet URLs automatically.
  const v = (typeof globalThis !== "undefined" && globalThis.__ASSET_V) || "";
  // MSV1-EDO: a premade "Edo Tensei" sheet (`x__edo.png`, same frame map) that is missing on disk falls back to the
  // DEFAULT sheet `x.png` — logged once, never a blank fighter, never a desync (render-only; the sim never reads art).
  // Same safety net for EVERY retagged skin sheet `x__<tag>.png` (recolour packs, creative skins): a default sheet added
  // after a pack was generated must never turn the fighter invisible in that one pose — draw the default art instead.
  if (/__[a-z0-9_-]+\.png$/i.test(path)) img.onerror = () => {
    if (img._edoFellBack) return;
    img._edoFellBack = true;
    const base = path.replace(/__[a-z0-9_-]+\.png$/i, ".png");
    try { console.warn("[skin] missing skin sheet → default:", path); } catch (_) {}
    img.src = v ? (base + (base.indexOf("?") >= 0 ? "&" : "?") + "v=" + v) : base;
  };
  img.src = v ? (path + (path.indexOf("?") >= 0 ? "&" : "?") + "v=" + v) : path;
  _cache.set(path, img);
  return img;
}

export const cachedSpriteSheet = path => _loadSheet(path);

function _sheetReady(img) {
  return img && img.complete && img.naturalWidth > 0;
}

// ─────────────────────────────────────────────────────────────────
// PRELOAD
// ─────────────────────────────────────────────────────────────────
export function preloadCharacterSprites(characterKey) {
  try {
    const profile = _getProfile(characterKey);
    if (!profile) return;

    for (const action of Object.values(profile.actions || {})) {
      if (action.sheet) _loadSheet(action.sheet);
    }
  } catch (_) {}
}

// Resolve when an Image is fully decoded and drawable. decode() is the authoritative signal
// (returns only once the bitmap is ready to paint with no jank); we fall back to load/error
// events where decode() is unavailable. NEVER rejects — a broken sheet resolves to { ok:false }
// so one 404 can't sink the whole preload Promise.
function _decodeSheet(img, path) {
  if (!img) return Promise.resolve({ path, ok: false, error: "no-image" });
  if (typeof img.decode === "function") {
    return img.decode()
      .then(() => ({ path, ok: true }))
      // decode() can reject spuriously (e.g. already-complete cached images in some engines);
      // trust the pixel-level readiness check as the tiebreaker before declaring failure.
      .catch(() => (_sheetReady(img) ? { path, ok: true } : { path, ok: false, error: "decode-failed" }));
  }
  if (_sheetReady(img)) return Promise.resolve({ path, ok: true });
  return new Promise(res => {
    img.addEventListener("load",  () => res({ path, ok: true }), { once: true });
    img.addEventListener("error", () => res({ path, ok: false, error: "load-error" }), { once: true });
  });
}

// Core preloader: load + decode an arbitrary list of sheet paths into the module _cache. Resolves —
// never rejects — with { total, failures:[{path,error}] } once every sheet has decoded or errored.
// onEach (optional) fires once per sheet with its { path, ok } result so callers can drive a progress bar.
//
// CONCURRENCY IS BOUNDED (maxConcurrent, default 6). A heavy fighter fans out to 100+ sheets; firing
// every new Image() + decode() at once bursts the browser's per-host connection pool and floods the
// main thread with decode-completion callbacks in one spike right at match start. A small worker pool
// spreads that load, keeps match start smooth, and still finishes well within the intro window.
// _loadSheet() only fires each Image's request when a worker reaches it, so this throttles the network
// too. game.js's preloadMatch routes both body-sheet and FX-sheet lists through here.
export function preloadSheets(paths, onEach, maxConcurrent = 6) {
  const list = [...new Set((paths || []).filter(Boolean))];
  const failures = [];
  let idx = 0;
  const worker = async () => {
    while (idx < list.length) {
      const p = list[idx++];
      const r = await _decodeSheet(_loadSheet(p), p);
      try { onEach?.(r); } catch (_) {}
      if (!r.ok) failures.push({ path: r.path, error: r.error || "unknown" });
    }
  };
  const n = Math.max(1, Math.min(maxConcurrent, list.length));
  return Promise.all(Array.from({ length: n }, worker)).then(() => ({ total: list.length, failures }));
}

// ─────────────────────────────────────────────────────────────────
// MOVE → ACTION MAP
// Lets combat move names map to animationProfile action names.
// If no mapping exists, currentMove itself is used.
// ─────────────────────────────────────────────────────────────────
const MOVE_TO_ACTION = {
  light: "light",
  heavy: "heavy",
  up: "up",
  air: "air",
  down_air: "down_air",
  // Homelander specials → existing poses (Supersonic = cape-twirl dash streak, Barrage = punch flurry).
  hlSupersonic: "flyDash", hlBarrage: "light", hlClap: "heavy",
  // Shisui (Trinity) — THE LOYALIST special cast poses (_spriteCastMove). Identity maps so a cast recovery
  // tail never resolves to the fallback box. (Backstab / Fireball / Genjutsu Grab / Kunai Rain / Flurry / Susanoo.)
  shiBackstab: "shiBackstab", shiFireball: "shiFireball", shiGenjutsu: "shiGenjutsu",
  shiKunaiRain: "shiKunaiRain", shiFlurry: "shiFlurry", shiArmslam: "shiArmslam", shiSusanoo: "shiSusanoo",
  // Shisui (Trinity) — THE BLADE special cast poses (own blade sheets). (Kunai Barrage / Iaido / Rising Overhead / Afterimage Feint / Focus / Thousand Cuts.)
  blKunai: "blKunai", blIaido: "blIaido", blRising: "blRising", blFeint: "blFeint", blFocus: "blFocus", blThousand: "blThousand",
  // Shisui (Trinity) — THE PUPPETEER: all jutsu share one hand-seal cast pose. (Gokakyu/Hosenka/Shuriken/Susanoo Stance+cancels/Flurry/Kotoamatsukami.)
  puCast: "puCast",
  // Shizuku — Blinky special cast poses (_spriteCastMove). Identity maps so a cast recovery tail never
  // resolves to the fallback box. (Phantom Jab Rush / Blinky Pull+Disarm suction / Blinky Smash / Belly Spit.)
  shizukuPhantom: "shizukuPhantom", shizukuPull: "shizukuPull", shizukuSmash: "shizukuSmash", shizukuSpit: "shizukuSpit",
  shizukuBloodletting: "shizukuBloodletting", shizukuSpringClean: "shizukuSpringClean",   // Phase 3 ult cast poses
  // Killua (Godspeed) `zoldyck` — command-normal + Volts-special + ult cast poses (_spriteCastMove). Identity
  // maps so a cast recovery tail never falls back to the box. (P1 command poses + P2 Thunderbolt/Rhythm Echo/
  // Echo Strike/Narukami/Snack Break/Thunderbolt Barrage.)
  zoldyckPalm: "zoldyckPalm", zoldyckOrbit: "zoldyckOrbit", zoldyckYoyo: "zoldyckYoyo", zoldyckClaw: "zoldyckClaw", zoldyckCommand: "zoldyckCommand",
  zoldyckThunderbolt: "zoldyckThunderbolt", zoldyckRhythmEcho: "zoldyckRhythmEcho", zoldyckEchoStrike: "zoldyckEchoStrike",
  zoldyckNarukami: "zoldyckNarukami", zoldyckSnack: "zoldyckSnack", zoldyckBarrage: "zoldyckBarrage",
  zoldyckGsRun: "zoldyckGsRun", zoldyckGsCrouch: "zoldyckGsCrouch",   // Phase 3 Godspeed stances (Whirlwind run / Speed-of-Lightning read)
  // Shisui & Itachi (Kids) — special cast poses (_spriteCastMove). Identity maps so a cast recovery tail
  // never resolves to the fallback box. (Kunai Throw / Flicker Rush / Genjutsu Flash.)
  sikKunaiCast: "sikKunaiCast", sikFlicker: "sikFlicker", sikGenjutsu: "sikGenjutsu",
  // Gaara — Sand Bullet throw cast poses (_spriteCastMove, context-sensitive ground/air/crouch). Identity
  // maps so a throw recovery tail never resolves to the fallback box. (Phase 2+ sand specials join here.)
  gaaraThrow: "gaaraThrow", gaaraThrowAir: "gaaraThrowAir", gaaraThrowCrouch: "gaaraThrowCrouch",
  gaaraSandCast: "gaaraSandCast",   // Phase 2: shared sand-jutsu cast pose (Coffin/Burial/Tsunami/Dome). Identity map.
  gaaraUltCast: "gaaraUltCast", gaaraUltKneel: "gaaraUltKneel",   // Phase 3: Sabaku Taisou Part-1 cast loop + Part-2 kneel. Identity maps.
  // Meruem — Phase 2 special cast poses (_spriteCastMove). Identity maps so a cast recovery tail never
  // resolves to the fallback box. (Aura Bullet cast / King's Lunge / Tail Rush / Aura Flash / Photon charge /
  // Tail Lance counter / Tail Sweep finisher.)
  meruemAuraCast: "meruemAuraCast", meruemKingsLunge: "meruemKingsLunge", meruemTailRush: "meruemTailRush",
  meruemAuraFlash: "meruemAuraFlash", meruemPhotonCharge: "meruemPhotonCharge", meruemTailLance: "meruemTailLance", meruemTailSweep: "meruemTailSweep",
  meruemWingedDive: "meruemWingedDive",   // Phase 4 — Winged Ascension dive strike (form swaps animationData to the winged set at runtime)
  // Naruto (Adult KCM) — special cast poses (_spriteCastMove). Identity maps so a cast recovery
  // tail never resolves to the 128² fallback box. (KCM rework: Dash Barrage / Rising Flip Kick /
  // Chakra Arm Strike / Gamabunta+TBB gather pose.)
  nhDash: "nhDash", nhFlipKick: "nhFlipKick", nhChakraArm: "nhChakraArm", nhGather: "nhGather",
  // Naruto (Seventh Hokage) — BASE special cast poses (_spriteCastMove). Identity maps so a cast recovery
  // tail never resolves to the fallback box. (Rasengan / Rasenshuriken / Doton / Throw / Charge / Gamabunta.)
  n7Rasengan: "n7Rasengan", n7RasenganAir: "n7RasenganAir", n7Rsk: "n7Rsk", n7RskAir: "n7RskAir",
  n7Doton: "n7Doton", n7Throw: "n7Throw", n7ThrowAir: "n7ThrowAir", n7Charge: "n7Charge",
  n7Kuchiyose: "n7Kuchiyose", n7StrongFwd: "n7StrongFwd", n7StrongDown: "n7StrongDown", n7FourTails: "n7FourTails",
  n7Rasenkyugan: "n7Rasenkyugan", n7Wakusei: "n7Wakusei", n7Bijuudama: "n7Bijuudama", n7AirBijuu: "n7AirBijuu",   // KCM special cast poses (Phase 3)
  roseKi: "roseKi", roseKameha: "roseKameha", roseSword: "roseSword", roseScythe: "roseScythe", roseAura: "roseAura", roseDragon: "roseDragon",   // Goku Black (Rosé 3) cast poses
  gogetaKi: "gogetaKi", gogetaKameha: "gogetaKameha", gogetaAura: "gogetaAura",   // Gogeta (UI) cast poses
  n7Rikudou: "n7Rikudou", n7Oiroke: "n7Oiroke",   // Rikudou apex + Oiroke (Phase 4)
  air_heavy: "air_heavy",   // Madara (Stage 2): AERIAL HARD Susanoo-hand grab (air+Heavy). Identity map.
  madaraFireballCast: "madaraFireballCast",   // Madara (Stage 3): Katon Great Fireball cast pose. Identity map.
  madaraGunbaiSummon: "madaraGunbaiSummon",   // Madara (Stage 3): Gunbai Summon reflect-stance pose. Identity map.
  madaraGunbaiSwing:  "madaraGunbaiSwing",    // Madara (Stage 3): Gunbai Fan-Swing overhead melee pose. Identity map.
  madaraWoodSpikeCast:"madaraWoodSpikeCast",  // Madara (Stage 3): Mokuton Wood Spike cast pose. Identity map.
  madaraWoodDragonCast:"madaraWoodDragonCast",// Madara (Stage 3): Mokuton Wood Dragon cast pose. Identity map.
  madaraTengaiCast:   "madaraTengaiCast",     // Madara (Stage 5): Perfect Susanoo / Tengai Shinsei cast pose. Identity map.
  madaraSusanooPunch: "madaraSusanooPunch",   // Madara (Stage 3): Susanoo Base Punch (Fwd+Heavy command-normal). Identity map.
  // Pain (Stage 2): Fwd+Light command normal (painJab) + Fwd+Heavy 3-stage rekka (painCombo1→2→3).
  // Identity maps (currentMove === action key) — explicit so a recovery tail never resolves to the fallback box.
  painJab: "painJab", painCombo1: "painCombo1", painCombo2: "painCombo2", painCombo3: "painCombo3",
  // Pain (Stage 3): gravity-special cast poses (_spriteCastMove). Identity maps so the cast tail never falls back.
  painAlmightyPushCast: "painAlmightyPushCast", painAlmightyPullCast: "painAlmightyPullCast", painSuperPushCast: "painSuperPushCast",
  // Pain (Stage 4): Dedera Double Attack cast + rise poses (_spriteCastMove, sequenced). Identity maps.
  painDederaCast: "painDederaCast", painDederaRise: "painDederaRise",
  // Pain (Stage 7): Chibaku Tensei ultimate cast pose (arms raised, _spriteCastMove). Identity map.
  painChibakuCast: "painChibakuCast",
  // Red Ranger MMPR (Stage 2): Fwd+Heavy command chain (rrRekka1→2→3) + airborne-Heavy dive-kick poke.
  // Identity maps (currentAttack.name === action key) so a recovery tail never resolves to the fallback box.
  rrRekka1: "rrRekka1", rrRekka2: "rrRekka2", rrRekka3: "rrRekka3", rrDiveKick: "rrDiveKick",
  // Isshiki (Stage 2): Light auto-combo strings — ground (isshikiGround1→2→3) + air (isshikiAir1→2→3).
  // Identity maps so a rekka-stage recovery tail never resolves to the fallback box.
  isshikiGround1: "isshikiGround1", isshikiGround2: "isshikiGround2", isshikiGround3: "isshikiGround3",
  isshikiAir1: "isshikiAir1", isshikiAir2: "isshikiAir2", isshikiAir3: "isshikiAir3",
  // Saitama (Stage 2): "Spin-Punch" Fwd+Heavy command-normal rekka stages. Identity maps so a rekka-stage
  // recovery tail never resolves to the 128² fallback box.
  saitamaTurn1: "saitamaTurn1", saitamaTurn2: "saitamaTurn2", saitamaTurn3: "saitamaTurn3",
  // Alternate Sukuna (Stage 3): Dismantle/Cleave command-string stages. Identity maps (currentMove === action
  // key) so a recovery/cast tail never resolves to the 128² fallback box.
  altSukunaCleave1: "altSukunaCleave1", altSukunaCleave2: "altSukunaCleave2",
  altSukunaBeam: "altSukunaBeam", altSukunaSpinkick: "altSukunaSpinkick", altSukunaUltCharge: "altSukunaUltCharge",
  // Saitama (Stage 3): tiered tap/hold punch-combo flurry poses. Identity maps so the multi-hit flurry
  // recovery tail never resolves to the fallback box.
  saitamaCombo10: "saitamaCombo10", saitamaCombo20: "saitamaCombo20",
  // Saitama (Stage 4): the 6 specials (+ Side Hop). Identity maps so a special recovery tail never falls
  // back to the 128² box.
  saitamaSerious: "saitamaSerious", saitamaTwohand: "saitamaTwohand", saitamaBargain: "saitamaBargain",
  saitamaTableflip: "saitamaTableflip", saitamaHeadbutt: "saitamaHeadbutt", saitamaUpdown: "saitamaUpdown", saitamaSidehop: "saitamaSidehop",
  // Saitama (Stage 5): Death Punch ultimate poses (live fighter holds charge → impact through the cinematic).
  saitamaDeathCharge: "saitamaDeathCharge", saitamaDeathImpact: "saitamaDeathImpact",
  // Hiruzen (Stage 2): SPIN evasive-dodge cast pose (_spriteCastMove). Identity map so the spin strip
  // renders during the i-frame window (never falls back). Stage 3 borrowed-jutsu casts join here.
  hiruzenSpin: "hiruzenSpin",
  // Hiruzen (Stage 3): borrowed-jutsu cast poses (_spriteCastMove) — Fire / Earth / Enma / staff-bind.
  hiruzenFireCast: "hiruzenFireCast", hiruzenEarthCast: "hiruzenEarthCast", hiruzenEnmaCast: "hiruzenEnmaCast", hiruzenBind: "hiruzenBind",
  // Hiruzen (Stage 4): Reaper Death Seal sealing-sign held pose (_spriteCastMove, through the cinematic).
  hiruzenReaperCast: "hiruzenReaperCast",
  // Jiraiya: Hermit/Sage Mode transform cinematic hold-pose (14f golden-aura burst) + special cast poses
  // (_spriteCastMove). Identity maps so the cast/transform strip never resolves to the fallback box.
  jiraiyaHermitTransform: "jiraiyaHermitTransform",
  jiraiyaRasengan: "jiraiyaRasengan", jiraiyaFireCast: "jiraiyaFireCast", jiraiyaHairCast: "jiraiyaHairCast",
  jiraiyaBarrier: "jiraiyaBarrier", jiraiyaSummon: "jiraiyaSummon", jiraiyaCounter: "jiraiyaCounter",
  // Orochimaru (Stage 2): Forward Strong (Fwd+Heavy command normal) + throw-weapon grab cast pose.
  // Identity maps so the command-normal / grab cast tail never resolves to the fallback box.
  orochimaruFwdStrong: "orochimaruFwdStrong", orochimaruThrow: "orochimaruThrow",
  // Orochimaru (Stage 3): command-normal CHAIN stages 2-3 + the 8 specials' cast poses. Identity maps.
  orochimaruChain2: "orochimaruChain2", orochimaruChain3: "orochimaruChain3",
  orochimaruSwordLunge: "orochimaruSwordLunge", orochimaruSwordThrow: "orochimaruSwordThrow",
  orochimaruSnakeSpit: "orochimaruSnakeSpit", orochimaruSnakeLunge: "orochimaruSnakeLunge",
  orochimaruSnakeBarrage: "orochimaruSnakeBarrage", orochimaruTailSweep: "orochimaruTailSweep",
  orochimaruSlam: "orochimaruSlam", orochimaruCoil: "orochimaruCoil",
  // Orochimaru (Stage 4): shared shed-skin transition pose (form transforms). Identity map.
  orochimaruShed: "orochimaruShed",
  // Orochimaru (Stage 5): Summon Ultimate caster pose (held through the freeze cinematic). Identity map.
  orochimaruSummonCast: "orochimaruSummonCast",
  // Isshiki (Stage 3): special CAST poses (_spriteCastMove) — Sukunahikona/cubes / rods / Gokashin fire.
  isshikiSukuCast: "isshikiSukuCast", isshikiRodCast: "isshikiRodCast", isshikiFireCast: "isshikiFireCast",
  // Isshiki (Stage 4): 2 finisher poses + Ultimate windup cast.
  isshikiFin1Cast: "isshikiFin1Cast", isshikiFin2: "isshikiFin2", isshikiUltCast: "isshikiUltCast",
  // Red Ranger MMPR (Stage 3): grab/throw special cast poses (_spriteCastMove) — rrGrab (trhow_1 windup/
  // lift) → rrThrow (trhow_2 release). Identity maps so the cast tail never resolves to the fallback box.
  rrGrab: "rrGrab", rrThrow: "rrThrow",
  obitoRod1: "obitoRod1",   // Obito (Stage 2): "Kamui Rod Combo" Fwd+Heavy rekka stages. Identity maps
  obitoRod2: "obitoRod2",   // (currentMove === action key) — explicit so a recovery/cast tail can never
  obitoRod3: "obitoRod3",   // resolve to the 128² fallback box.
  obitoShurCast: "obitoShurCast",       // Obito (Stage 3): ranged-special cast poses (_spriteCastMove).
  obitoShurCastAir: "obitoShurCastAir", // Identity maps so the cast tail never resolves to the fallback box.
  obitoRodCast: "obitoRodCast",
  obitoTeleport: "obitoTeleport",       // Obito (Stage 5): Kamui blink pose (self-portal / teleport-grab).
  obitoKamuiActivate: "obitoKamuiActivate",   // Obito: Kamui intangibility initiation pose (plays once at toggle-on).
  grab: "grab",

  // Byakuya (Stage 4): special cast + strike poses (_spriteCastMove / currentMove). Identity maps so a cast/
  // teleport/strike recovery tail never resolves to the 128² fallback box.
  byakuyaThrust: "byakuyaThrust", byakuyaPetalCast: "byakuyaPetalCast",
  byakuyaShunpoOut: "byakuyaShunpoOut", byakuyaShunpoIn: "byakuyaShunpoIn",
  byakuyaReformVanish: "byakuyaReformVanish", byakuyaReformOverhead: "byakuyaReformOverhead", byakuyaReformThrust: "byakuyaReformThrust",
  byakuyaJumpSlash: "byakuyaJumpSlash", byakuyaAirVault: "byakuyaAirVault",
  byakuyaBankaiCharge: "byakuyaBankaiCharge", byakuyaBankaiTransform: "byakuyaBankaiTransform", byakuyaBankaiThrust: "byakuyaBankaiThrust",   // Stage 5: Bankai cinematic poses (charge→transform→thrust)

  // Sakura: special cast / melee currentMove poses (_spriteCastMove / currentMove). Identity maps so a cast
  // or strike recovery tail resolves to the real sheet, never the 128² fallback box.
  sakuraShannaro: "sakuraShannaro", sakuraHeavenKick: "sakuraHeavenKick", sakuraStrike: "sakuraStrike",
  sakuraByakugou: "sakuraByakugou", sakuraThrow: "sakuraThrow", sakuraDaichi: "sakuraDaichi",

  // Hinata Hyuga (Phase 2): Gentle-Fist special cast poses (_spriteCastMove / currentMove). Identity maps
  // so a cast/strike recovery tail resolves to the real sheet, never the 128² fallback box.
  hhByakugan: "hhByakugan", hhShugo: "hhShugo", hhHasangeki: "hhHasangeki",
  hhGentleFist: "hhGentleFist", hhHakkesho: "hhHakkesho", hhJuuhou: "hhJuuhou",

  // Sasuke (Sensei): Raiton cast poses (currentMove / _spriteCastMove). Identity maps so a cast/strike
  // recovery tail resolves to the real sheet, never the 128² fallback box. (Mangekyou/Rinnegan poses added in Phases 2-3.)
  ssChidori: "ssChidori", ssChidoriAir: "ssChidoriAir", ssChidoriEisou: "ssChidoriEisou",
  ssRaitonSword1: "ssRaitonSword1", ssRaitonSword2: "ssRaitonSword2", ssRaitonSword3: "ssRaitonSword3",
  ssKirinCast: "ssKirinCast", ssKirinRaiton: "ssKirinRaiton",
  // Mangekyou cast poses (Phase 2)
  ssKatonCast: "ssKatonCast", ssKatonAir: "ssKatonAir", ssAmaterasuCast: "ssAmaterasuCast",
  ssAmaterasuSword: "ssAmaterasuSword", ssGenjutsuCast: "ssGenjutsuCast", ssKuchiyoseCast: "ssKuchiyoseCast",
  // Rinnegan cast poses (Phase 3)
  ssShinraTensei: "ssShinraTensei", ssChakraAbsorb: "ssChakraAbsorb", ssRinneganPath: "ssRinneganPath",
  ssRaikoKenka: "ssRaikoKenka", ssChibakuCast: "ssChibakuCast",

  // Brainiac (Stage 4): special cast/strike poses (_spriteCastMove / currentMove). Identity maps so a
  // cast/strike recovery tail never resolves to the 128² fallback box. (Stage 5 Pillar ULT pose added later.)
  brainiacBeam: "brainiacBeam", brainiacBlade: "brainiacBlade", brainiacSweep: "brainiacSweep",
  brainiacShield: "brainiacShield", brainiacLevitate: "brainiacLevitate",

  // Aoi Todo (Stage 3 command chain + Stage 4 specials): cast/strike poses (_spriteCastMove / currentMove).
  // Identity maps so a cast/strike recovery tail never resolves to the 128² fallback box.
  todoCombo1: "todoCombo1", todoCombo2: "todoCombo2", todoCombo3: "todoCombo3",
  todoGun: "todoGun", todoFireKick: "todoFireKick", todoWhip: "todoWhip",
  todoSpin: "todoSpin", todoArmor: "todoArmor", todoDive: "todoDive", todoClap: "todoClap",
  // Yuta (Stage 3): sword-combo rekka stages (currentMove === action key). Identity maps so a strike
  // recovery tail can never resolve to the 128² fallback box. (Stage 4 special poses appended later.)
  yutaCombo1: "yutaCombo1", yutaCombo2: "yutaCombo2", yutaCombo3: "yutaCombo3",
  // Yuta (Stage 4): special cast/strike poses (_spriteCastMove / currentMove === action key). Identity maps
  // so a cast/strike recovery tail can never resolve to the 128² fallback box.
  yutaStrong: "yutaStrong", yutaKick4: "yutaKick4", yutaCem: "yutaCem", yutaSpeech: "yutaSpeech", yutaRct: "yutaRct",
  yutaUltCast: "yutaUltCast",   // Yuta (Stage 5): Rika's Invocation cast pose (_spriteCastMove) — identity map
  handlerSummon: "handlerSummon",   // The Handler (Stage 4): shared shikigami summon hand-sign cast pose (_spriteCastMove) — identity map
  mahoragaEntry: "mahoragaEntry", mahoragaCounter: "mahoragaCounter",   // The Handler (Stage 5): Mahoraga form entry (row_02 blade-draw) + adapted counter (row_05 slash) — resolve against _skinAnim=MAHORAGA_ANIM

  // Netero (Stage 3): command-chain stages + Barrage special. Identity maps (currentMove === action
  // key) — explicit here so a recovery/cast tail can never resolve to the 128² box (Sasuke dashStrike
  // gotcha noted below).
  down_attck_1: "down_attck_1",
  down_attck_2: "down_attck_2",
  barragePunches: "barragePunches",
  guanyinCast: "guanyinCast",   // Stage 4: base-form Guanyin transformation charge pose
  // Stage 5: giant avatar attack poses (resolved against fighter._skinAnim = GUANYIN_ANIM).
  guanyinLeg: "guanyinLeg",
  guanyinArm: "guanyinArm",
  guanyinCombo: "guanyinCombo",
  guanyinBurst: "guanyinBurst",

  // Omni-Man (Stage 2): "Viltrumite Beatdown" command chain + Fwd+Light push poke. Identity maps
  // (currentMove === action key) — explicit so a recovery/cast tail can never resolve to the 128² box.
  omCombo1: "omCombo1",
  omCombo2: "omCombo2",
  omComboFin: "omComboFin",
  omPush: "omPush",

  // Chrollo (Stage 2): "Blade Rush" Toji-Rekka command chain. Identity maps (currentMove === action
  // key) — explicit so a recovery/cast tail can never resolve to the 128² box.
  chCombo1: "chCombo1",
  chComboFin: "chComboFin",
  // Chrollo (Stage 3) specials: Nen Bolt cast pose + Blade Lunge thrust. Identity maps.
  chNenCast: "chNenCast",
  chBladeLunge: "chBladeLunge",
  // Chrollo (Stage 5) Skill Hunter transformation cast pose. Identity map.
  chSkillHunterCast: "chSkillHunterCast",
  // Omni-Man (Stage 4) specials: Skewering Rush (flying tackle) + Meteor Drop (diving slam). Neutral
  // "Viltrumite Smash" (omSmash) reuses the heavy haymaker pose. Identity maps → no 128² box on the tail.
  omSkewer: "omSkewer",
  omMeteor: "omMeteor",
  omSmash: "heavy",

  // Ben 10 (Stage 2): per-form Fwd+Heavy command-normal chain stages (Ben jab / XLR8 combo / Diamondhead
  // crystal swing). Identity maps (currentMove === action key) — explicit so a recovery/cast tail can
  // never resolve to the 128² box. Resolved against the active form set (base or _skinAnim).
  benJab1: "benJab1", benJab2: "benJab2",
  xlCombo1: "xlCombo1", xlCombo2: "xlCombo2", xlCombo3: "xlCombo3",
  dhSwing1: "dhSwing1", dhSwing2: "dhSwing2",
  // Stage 3 specials (per-form): Ben Hoverboard, XLR8 Dash Strike / Sonic Rush, Diamondhead
  // Shard Barrage cast / Rising Diamonds cast. Identity maps (currentMove / _spriteCastMove === key).
  sfFlameJet: "sfFlameJet", sfVine: "sfVine", sfBlaze: "sfBlaze", sfInferno: "sfInferno",
  benHover: "benHover", xlDash: "xlDash", xlRush: "xlRush", dhShoot: "dhShoot", dhRising: "dhRising",
  // Stage 4 ultimates: Ben Omnitrix-transform cast pose, XLR8 Sonic Blitz, Diamondhead Crystal Storm.
  transform: "transform", xlUlt: "xlUlt", dhUlt: "dhUlt",

  // Hisoka (Stage 2): Down+Heavy command-normal chain stages. Identity maps (currentMove === action
  // key) — explicit so a recovery/cast tail can never resolve to the 128² box.
  hisokaRekka1: "hisokaRekka1",
  hisokaRekka2: "hisokaRekka2",
  bungeeGum: "bungeeGum",   // Stage 3: extended-reach Bungee Gum whip special
  cardThrowSingle: "cardThrowSingle",   // Stage 4: Texture Surprise — single precise throw
  cardThrowRapid: "cardThrowRapid",     // Stage 4: Texture Surprise — rapid multi-card spread

  // Ichigo (Stage 2): "Zangetsu" command system — Fwd+Heavy 3-hit rekka + Down/Back+Heavy, Fwd+Light,
  // Dash+Heavy command normals + the post-finisher return-to-stance settle. Identity maps (currentMove /
  // _spriteCastMove === action key) — explicit so a recovery/cast tail can never resolve to the 128² box.
  ichigoRekka1: "ichigoRekka1",
  ichigoRekka2: "ichigoRekka2",
  ichigoRekka3: "ichigoRekka3",
  ichigoDownHeavy: "ichigoDownHeavy",
  ichigoBackHeavy: "ichigoBackHeavy",
  ichigoFwdLight: "ichigoFwdLight",
  ichigoDashAtk: "ichigoDashAtk",
  ichigoReturn: "ichigoReturn",
  // Ichigo (Stage 3): specials — Getsuga cast pose + 4 melee-special poses (dark-form Hollow supers included).
  ichigoGetsugaCast: "ichigoGetsugaCast",
  ichigoChargedSlash: "ichigoChargedSlash",
  ichigoAirGetsuga: "ichigoAirGetsuga",
  ichigoHollowGetsuga: "ichigoHollowGetsuga",
  ichigoHollowRising: "ichigoHollowRising",
  // Ichigo (Stage 4): Getsuga Tenshō ultimate — dash-slash (part_1) → rising uppercut (part_2), played
  // through the freeze-cinematic via _spriteCastMove (the cinematic switches ichigoUlt1 → ichigoUlt2).
  ichigoUlt1: "ichigoUlt1",
  ichigoUlt2: "ichigoUlt2",

  // Zaraki Kenpachi (Stage 2): Fwd+Light/Fwd+Heavy command slashes, the Up+B aerial route (up-swing →
  // repeat → down slam), and both base specials (Charged Dash strike + Hollow Mask Strike). Identity maps
  // (currentMove === action key) — explicit so a recovery tail can never resolve to the 128² box.
  zarakiFwdSlash1: "zarakiFwdSlash1",
  zarakiFwdSlash2: "zarakiFwdSlash2",
  zarakiAirUp: "zarakiAirUp",
  zarakiAirDown: "zarakiAirDown",
  zarakiChargedDash: "zarakiChargedDash",
  zarakiHollowStrike: "zarakiHollowStrike",
  // Zaraki (Stage 3): Shikai form — transform-in pose + 4-stage combo rekka + up/aerial/special.
  // Resolved against fighter._skinAnim = ZARAKI_SHIKAI_ANIM while the timed mode is active.
  shikaiRelease: "shikaiRelease",
  zarakiShikaiC1: "zarakiShikaiC1",
  zarakiShikaiC2: "zarakiShikaiC2",
  zarakiShikaiC3: "zarakiShikaiC3",
  zarakiShikaiC4: "zarakiShikaiC4",
  zarakiShikaiUp: "zarakiShikaiUp",
  zarakiShikaiDownAir: "zarakiShikaiDownAir",
  zarakiShikaiSpecial: "zarakiShikaiSpecial",
  // Zaraki (Stage 4): Bankai — single-use burst ultimate (renders in Base OR Shikai, same art).
  zarakiBankai: "zarakiBankai",
  // Zaraki (Stage 5): Yachiru Assist — Zaraki's throw pose (_spriteCastMove).
  zarakiYachiruThrow: "zarakiYachiruThrow",

  // Samurai Red Ranger (Stage 2): merged tap/hold up-attack + Toji-Rekka command chain. Identity
  // maps (currentMove === action key) — explicit so a recovery/cast tail can never resolve to the 128² box.
  samUpTap: "samUpTap",
  samUpHold: "samUpHold",
  samRekka1: "samRekka1",
  samRekka2: "samRekka2",
  samRekkaFin: "samRekkaFin",
  flameSlash: "flameSlash",   // Stage 4: Mega-only Flame Slash cast pose

  // Tobirama (Stage 3): taijutsu command chain + 2 free pokes. Identity maps (currentMove === action
  // key) — explicit so a recovery/cast tail can never resolve to the 128² box.
  tobiCombo1: "tobiCombo1",
  tobiCombo2: "tobiCombo2",
  tobiComboFin: "tobiComboFin",
  tobiStrongFwd: "tobiStrongFwd",
  tobiRisingKnee: "tobiRisingKnee",
  // Tobirama (Stage 4): water/space-time special cast + melee poses.
  tobiWaterDragon: "tobiWaterDragon",
  tobiWaterSlash: "tobiWaterSlash",
  tobiRisingWater: "tobiRisingWater",
  tobiWaterWall: "tobiWaterWall",
  tobiDarkness: "tobiDarkness",
  tobiWaterFlicker: "tobiWaterFlicker",
  tobiEdoCast: "tobiEdoCast",   // Edo Tensei summoning-ritual pose (activation windup)

  // Yuji Itadori (Stage 3): Cursed-Energy (Y) cast poses. Identity maps (_spriteCastMove / currentMove ===
  // action key) — explicit so a projectile-cast tail or melee recovery can never resolve to the 128² box.
  yujiBall: "yujiBall",
  yujiBeam: "yujiBeam",
  yujiPillar: "yujiPillar",
  yujiCrescent: "yujiCrescent",
  yujiAirCombo: "yujiAirCombo",
  yujiKoma1: "yujiKoma1",   // Stage 4: Koma REPEAT flurry (looped)
  yujiKoma2: "yujiKoma2",   // Stage 4: Koma finisher combo
  ultimateAction: "ultimateAction",   // Stage 5: "Black Flash" ult Phase-1 buildup pose (plays through the freeze-cinematic)
  yujiSukunaSign: "yujiSukunaSign",   // Stage 6: "Sukuna Slash" flavor — cursed hand-sign cast pose

  // Saiki Kusuo: rekka cast poses + burst/lightning/bomb cast poses. Identity maps (currentMove /
  // _spriteCastMove === action key) — explicit so a recovery/cast tail can never resolve to the 128² box.
  saikiChain1: "saikiChain1",
  saikiChain2: "saikiChain2",
  saikiChain3: "saikiChain3",
  saikiChainFin: "saikiChainFin",
  saikiBurst: "saikiBurst",
  saikiLightning: "saikiLightning",
  saikiBomb: "saikiBomb",

  // L "Ryuuzaki" (Stage 3): merged capoeira COMMAND-NORMAL CHAIN — Fwd+Heavy 3-stage cancel-on-hit
  // rekka (low sweep → rising crescent → aerial dive). Identity maps (currentMove === action key) —
  // explicit so a recovery tail never resolves to the 128² fallback box.
  lRyuuzakiCmd1: "lRyuuzakiCmd1",
  lRyuuzakiCmd2: "lRyuuzakiCmd2",
  lRyuuzakiCmd3: "lRyuuzakiCmd3",
  // L "Ryuuzaki" (Stage 4): special CAST/HOLD poses (_spriteCastMove) + the EX flurry (currentMove).
  // Identity maps so a cast/attack tail never falls to the 128² box.
  lRyuuzakiNovaCast:    "lRyuuzakiNovaCast",
  lRyuuzakiBazookaCast: "lRyuuzakiBazookaCast",
  lRyuuzakiRisingCast:  "lRyuuzakiRisingCast",
  lRyuuzakiAnalysis:    "lRyuuzakiAnalysis",
  lRyuuzakiKickTrail:   "lRyuuzakiKickTrail",
  lRyuuzakiRyukCast:    "lRyuuzakiRyukCast",

  blue: "blue_cast",
  red: "red_cast",
  hollowPurple: "hollow_purple_cast",

  dragonFist: "dragonFist",   // Goku Stage 4 — real EB cast art (goku_base_dragonFist_uniform); was "special_1" (old box). Identity map.
  kamehameha: "special_2",    // dormant (Kamehameha CUT) — kept for any legacy reference; no goku beam ships

  rasengan: "special_1",
  shadowCloneBlast: "special_2",

  chidoriKoiten: "chidoriKoiten",

  // Sasuke dash-strike (base special): the `dash` sprite plays via _spriteCastMove, but that timer
  // expires a few frames BEFORE the attack's recovery ends — so map the raw move name here too, or
  // the tail of the move resolves to the raw "dashStrike" (no animationData) → 128² fallback BOX flash.
  dashStrike: "dash",

  cleave: "cleave",
  dismantle: "dismantle",

  analysisStrike: "special_1",

  inventorySmash: "special_1",
  rapidStrike: "special_2",

  waterSurfaceSlasher: "special_1",
  danceOfTheFireflies: "special_2",
  bloodDemonArt: "special_1",
  thunderClapStrike: "special_1",
  dualSwordFrenzy: "special_1",
  flameBreathingFirstForm: "special_1",
  destructiveStrike: "special_1",

  portalBlast: "special_1",
  meeseeksSummon: "special_2",
  // Rick (sprite build): cast-move names → their own animationData actions. Identity mapping
  // so a _spriteCastMove (or currentMove) with these names never falls to the 128² box.
  meeseeksThrow: "meeseeksThrow",
  rocket: "rocket",
  portalTravel: "portalTravel",
  selfDestruct: "selfDestruct",
  gunShot: "gunShot",
  nerveStrike: "special_1",
  manipulativeBlast: "special_1",
  primePortalBlast: "special_1",

  // Spider-Man (Stage 2): Fwd+Heavy "Jump Attack Combo" command normal (spiderCombo), Ground Crawl evasive
  // cast pose (spiderCrawl, _spriteCastMove), + the crawl kick-up exit attack (spiderKickup). Identity maps
  // (currentMove/_spriteCastMove === action key) — explicit so a command/cast/attack recovery tail never
  // resolves to the 128² fallback box. (Stage 3 web-special cast poses join here.)
  spiderCombo: "spiderCombo", spiderCrawl: "spiderCrawl", spiderKickup: "spiderKickup",
  // Spider-Man (Stage 3): web-special cast poses (_spriteCastMove) + melee-special poses (currentMove).
  // spiderWebBridge = the combo-cancel web-net bridge into Web Throw. Identity maps → no 128² box on the tail.
  spiderWebImpact: "spiderWebImpact", spiderWebThrow: "spiderWebThrow", spiderWebBridge: "spiderWebBridge",
  spiderDashAttack: "spiderDashAttack", spiderHandstand: "spiderHandstand", spiderSwing: "spiderSwing",
  // Spider-Man (Raimi, Stage 3-4): web-special cast poses (_spriteCastMove) + the Web Zip dive-kick
  // (currentMove). Identity maps so the cast/attack recovery tail never resolves to the 128² fallback box.
  webShot: "webShot", webZip: "webZip", spiderSense: "spiderSense", webThwip: "webThwip",

  // Naoya (Stage 3): Fwd+Heavy "low combo string" command normal (naoyaCombo, row_08). Identity map —
  // the command recovery tail resolves the real sheet, never the 128² fallback box.
  naoyaCombo: "naoyaCombo",
  // Naoya (Stage 4): special cast poses (_spriteCastMove). Energy Dart / Pitch Throw / Frame-Skip blink /
  // Frame-Trap telegraph + its 3 scripted steps. Identity maps → real sheets on the cast tail (no 128² box).
  naoyaEnergyDart: "naoyaEnergyDart", naoyaPitch: "naoyaPitch", naoyaFrameSkip: "naoyaFrameSkip",
  naoyaFrameTrap: "naoyaFrameTrap", naoyaFtStep1: "naoyaFtStep1", naoyaFtStep2: "naoyaFtStep2", naoyaFtFinish: "naoyaFtFinish",

  ultimate: "ultimate",
  transform: "transform",
  domain: "domain"
};

// Last-N frames of a knockdown during which a fighter WITH a `getup` strip plays its RISE
// pose (get_up.png = 6f × speed 4 ≈ 24). Only affects fighters that define `getup` (Goku Black).
const GETUP_WINDOW = 24;

// ─────────────────────────────────────────────────────────────────
// ACTION RESOLVER
// Combines your simple priority flow with extra states from the
// larger self-contained version.
// ─────────────────────────────────────────────────────────────────
function _resolveAction(fighter, currentAction = "idle") {
  if (!fighter) return "idle";

  // HARNESS-ONLY pose override: set exclusively by __harness.benPose (and only under
  // ?harness) so a screenshot tool can render a SPECIFIC action deterministically without
  // driving physics. Inert in normal play (the field is never set). Highest priority.
  if (fighter.rosterKey === 'enoch' && fighter._forceAction === 'win' && fighter._enochWinPose && fighter.animationData?.[fighter._enochWinPose]) return fighter._enochWinPose;   // Enoch: the disc win pose (enochState memo)
  if (fighter._forceAction) return fighter._forceAction;
  const kevinPose = kevinAction(fighter);
  if (kevinPose) return kevinPose;
  if (fighter.rosterKey === 'mr_incredible') {
    if (!(fighter.hitstun > 0) && !fighter.knockdownState && !fighter.isGrabbed) {
      if (fighter._mrIncredible?.entry > 0) return 'miTransform';
      if (fighter._mrIncredible?.grabPose > 0) return 'miLift';
      if (fighter.attacking && fighter.currentAttack?.mr) return fighter.currentAttack.name === 'miGrab' ? 'grab' : fighter.currentAttack.name;
      if (fighter._mrIncredible?.land > 0 && Math.abs(fighter.vx || 0) < 1) return 'land';
    }
  }
  if (fighter.rosterKey === 'enoch' && fighter._enoch?.pose && !fighter.attacking && !(fighter.hitstun > 0) && !fighter.knockdownState && !fighter.isGrabbed) {   // Enoch: glide / turn / ramp / disc poses (a fire trail = the _fire copy)
    const p = fighter._enoch.pose, el = fighter._enoch.glide?.type || fighter._enoch.ramp?.type
    return el === 'fire' && fighter.animationData?.[p + '_fire'] ? p + '_fire' : p;
  }
  if (fighter.rosterKey === 'enoch' && fighter.attacking && fighter.currentAttack?.fz && fighter.animationData?.['fz_' + fighter.currentAttack.name]) return 'fz_' + fighter.currentAttack.name;   // Enoch: ICE STANCE moves play his fz_ strips
  if (fighter.transformed && fighter.activeAlien === "swampfire") {
    if (fighter._benRoll > 0) return "roll";
    if (fighter.currentAttack?.name === "down") return "crouch";
  }

  // Task 3: Gojo's Unlimited Void FREEZES the trapped enemy on the exact frame
  // they were in. Hold whatever action was last resolved (mid-jump → "jump",
  // mid-walk → "walk") and never switch to a hurt pose, even though they're
  // locked. Frame advancement is also halted in updateFrames() below.
  if (fighter.domainFrozen) return fighter._lastSpriteAction || currentAction || "idle";

  // Freeze visible animation during hitstop
  if ((fighter.hitstop || 0) > 0 && !(fighter.rosterKey === "luffy" && fighter.attacking && fighter.currentAttack?.lf)) return currentAction || fighter._lastSpriteAction || "idle";

  // TAUNT (committed phase): a fighter mid-taunt is fully locked and plays its taunt
  // strip. The taunt state machine (game.js updateTauntState) clears _tauntPlaying the
  // frame it's interrupted or completes, so by the time we resolve here it's only true
  // during the genuine locked animation. No-op for anyone without the state (Rick's channel).
  if (fighter._tauntPlaying) {
    // Airborne-taunt variant when the char defines one (Superman → taunt_air), mirroring the hurt/hurt_air
    // idiom; otherwise the grounded "taunt". No-op for every char WITHOUT a taunt_air strip.
    const airborneT = !(fighter.onGround ?? fighter.grounded);
    if (airborneT && (fighter._skinAnim?.taunt_air || fighter.animationData?.taunt_air)) return "taunt_air";
    // ALT-TAUNT variant: a fighter shipping a `tauntAlt` strip may randomly play it instead of the
    // primary `taunt` (Zaraki: two distinct provocations). game.js picks _tauntVariant at commit;
    // no-op for every char without a tauntAlt strip (always resolves to "taunt").
    if (fighter._tauntVariant === "tauntAlt" && (fighter._skinAnim?.tauntAlt || fighter.animationData?.tauntAlt)) return "tauntAlt";
    return "taunt";
  }

  // BUG_9: match-intro pose — play the intro strip while the intro flag is set. If a specific
  // intro variant was assigned this match (Sasuke's random introPool via pickIntroVariant, or
  // Toji's fixed introSequence via initIntroVariant/advanceIntroSequence), render THAT action;
  // otherwise fall back to the shared "transform" intro slot. Character-agnostic generic infra:
  // with no variant set (every base/shared fighter) this is identical to `return "transform"`.
  if (fighter._introPlaying) return fighter._introVariant || "transform";

  // OMNI-MAN FORCED DESCENT (Smart Atoms depleted mid-flight): a locked, full-body "crashed out of
  // power" state — the tumble from the sky, then the crash-landing recovery pose. High priority (a
  // committed, uninterruptible sequence). No-op for anyone without the flags.
  if (fighter._forcedDescent) return "forcedDescent";
  if ((fighter._descentLandTimer || 0) > 0) return "descentLand";

  // Knockdown handling
  if (fighter.knockdownState) {
    // Prefer a dedicated knockdown pose when the fighter defines one (skin anim or
    // base animationData); otherwise keep the existing hurt fallback — unchanged
    // for every character WITHOUT a `knockdown` strip (Gojo/Sukuna/…).
    const kd = (fighter._skinAnim?.knockdown || fighter.animationData?.knockdown) ? "knockdown" : "hurt";
    // GET-UP CHAIN: a fighter that ALSO defines a `getup` strip (Goku Black) plays the knockdown
    // FALL pose for the down portion, then the getup RISE pose as it recovers, then idle. Fighters
    // WITHOUT a `getup` (Naruto/…) keep the legacy 12-frame knockdown→idle behaviour, unchanged.
    const hasGetup = !!(fighter._skinAnim?.getup || fighter.animationData?.getup);
    if (hasGetup) {
      if ((fighter._techDash || 0) > 0) return "dash";
      if ((fighter.knockdownTimer || 0) > GETUP_WINDOW) return kd;   // still down → FALL/sprawled pose
      if ((fighter.knockdownTimer || 0) > 0) return "getup";         // recovering → RISE pose
      return "idle";
    }
    if ((fighter.knockdownTimer || 0) > 12) return kd;
    if ((fighter._techDash || 0) > 0) return "dash";
    return "idle";
  }

  // ESCALATED combo-finisher recoil: when a real combo string against this fighter was capped
  // by a heavy/launcher (combat.applyNarutoComboFinisherReaction set the timer), play the
  // dedicated knockdown burst (Naruto → knocked_out_a) for the recoil instead of the standard
  // flinch. Gated on the fighter actually HAVING a knockdown strip, so it's a no-op for every
  // character without one (Gojo/Sukuna/… keep their normal "hurt"). Checked before the plain
  // hitstun→hurt fallback so it overrides it during the window.
  if ((fighter._comboFinisherReactTimer || 0) > 0 &&
      (fighter._skinAnim?.knockdown || fighter.animationData?.knockdown)) return "knockdown";

  // Hurt state takes priority once hitstun begins. Airborne hurt uses a dedicated
  // strip when the fighter defines one (Toji → hurt_air); otherwise the grounded
  // "hurt" — a no-op for every character WITHOUT a hurt_air strip.
  if ((fighter.hitstun || 0) > 0) {
    const airborne = !(fighter.grounded ?? fighter.onGround ?? false);
    if (airborne && (fighter._skinAnim?.hurt_air || fighter.animationData?.hurt_air)) return "hurt_air";
    // DEBBIE deceptive react (visual only): the DISPLAYED pose is mismatched from the real hit — a small
    // hit shows the big sprawl (knockdown pose), a big hit shows the tiny flinch. Gameplay is unchanged;
    // this only swaps which pose renders. No-op for every other fighter (flag unset).
    if (fighter._fakeReactVisual && !fighter.knockdownState) {
      if (fighter._fakeReactVisual === "heavy" && (fighter._skinAnim?.knockdown || fighter.animationData?.knockdown)) return "knockdown";
      return "hurt";
    }
    if (fighter.rosterKey === 'luffy' && fighter._hudDmgTier === 'big') return 'hurt_heavy';
    return "hurt";
  }
  if ((fighter.stun || 0) > 0) return "hurt";

  // Blocking — show a dedicated guard pose when the fighter defines one (skin anim
  // or base animationData); otherwise hold idle. Unchanged for every character
  // WITHOUT a `guard` strip (Gojo/Sukuna/… still show idle while blocking).
  // Gated on !attacking: a down-air (S+J in the air) holds Down, which sets isBlocking,
  // so without this the dive normal would render the guard pose instead of the attack.
  // An actively-attacking fighter always shows the attack over a simultaneous block-hold.
  // ALSO gated on no active sprite-cast: a Down+Special cast pose (Killua's Electric Ball) holds
  // Down → isBlocking, so without this the cast strip would be shadowed by the guard pose.
  if (fighter.rosterKey === 'luffy' && !fighter.attacking && (fighter.blockstun || 0) > 0) return 'guard_hit';
  if (fighter.rosterKey === 'luffy' && !fighter.attacking && (fighter._luffyLandingVisual || 0) > 0) return 'land';
  if (fighter.rosterKey === 'cyborg' && !fighter.attacking && (fighter._cyLand || 0) > 0 && !fighter.isBlocking && (fighter.grounded ?? fighter.onGround) && Math.abs(fighter.vx || 0) <= 0.1) return 'land';   // Cyborg: supplied landing frames after a genuine landing (cosmetic; cyborgState sets _cyLand)
  if (fighter.rosterKey === 'beast_boy' && !fighter.attacking && (fighter._bbLand || 0) > 0 && !fighter.isBlocking && (fighter.grounded ?? fighter.onGround) && Math.abs(fighter.vx || 0) <= 0.1) return 'land';   // Beast Boy: full supplied Landing sequence after a genuine landing (cosmetic; beastBoyState sets _bbLand)
  if (fighter.rosterKey === 'raven' && !fighter.attacking && fighter._rvPose && !fighter.isBlocking && (fighter._rvPose !== 'land' || ((fighter.grounded ?? fighter.onGround) && Math.abs(fighter.vx || 0) <= 0.1)) && (fighter._skinAnim?.[fighter._rvPose] || fighter.animationData?.[fighter._rvPose])) return fighter._rvPose;   // Raven: levitation start / loop / exit and the supplied landing frames (sim-set pose, render only)
  if (fighter.rosterKey === 'starfire' && !fighter.attacking && fighter._sfPose && !fighter.isBlocking && (fighter._sfPose !== 'land' || ((fighter.grounded ?? fighter.onGround) && Math.abs(fighter.vx || 0) <= 0.1)) && (fighter._skinAnim?.[fighter._sfPose] || fighter.animationData?.[fighter._sfPose])) return fighter._sfPose;   // Starfire: levitation start / loop / exit and the supplied landing frames (sim-set pose, render only)
  if (fighter.rosterKey === 'robin' && !fighter.attacking && (fighter._rbLand || 0) > 0 && !fighter.isBlocking && (fighter.grounded ?? fighter.onGround) && Math.abs(fighter.vx || 0) <= 0.1) return 'land';   // Robin: full supplied Landing sequence after a genuine landing (cosmetic; robinState sets _rbLand)
  if (fighter.rosterKey === 'higuruma' && !fighter.attacking && fighter._hgPose && !fighter.isBlocking && (fighter.grounded ?? fighter.onGround) && (fighter._hgPose !== 'land' || Math.abs(fighter.vx || 0) <= 0.1) && (fighter._skinAnim?.[fighter._hgPose] || fighter.animationData?.[fighter._hgPose])) return fighter._hgPose;   // Higuruma: supplied landing frames / front-facing turn cell (sim-set pose, render only)
  if (fighter.rosterKey === 'batman' && !fighter.attacking && fighter._bmPose && !fighter.isBlocking && (fighter.grounded ?? fighter.onGround) && Math.abs(fighter.vx || 0) <= 0.1 && (fighter._skinAnim?.[fighter._bmPose] || fighter.animationData?.[fighter._bmPose])) return fighter._bmPose;   // Batman: supplied landing frames (sim-set pose, render only)
  if (fighter.isBlocking && !fighter.attacking && !((fighter._spriteCastTimer || 0) > 0 && fighter._spriteCastMove)) {
    return (fighter._skinAnim?.guard || fighter.animationData?.guard) ? "guard" : "idle";
  }

  // BUG_7/8: brief "sprite cast" window — projectile specials & domain opens set
  // a move + timer so their cast strip (blue_cast / hollow_purple_cast / domain
  // hand-sign) plays even though they don't go through the normal attacking path.
  if ((fighter._spriteCastTimer || 0) > 0 && fighter._spriteCastMove) {
    return MOVE_TO_ACTION[fighter._spriteCastMove] || fighter._spriteCastMove;
  }

  // Attack animation links directly to move name
  // Example: "light", "heavy", "special_purple"
  if (fighter.attacking) {
    const move = fighter.currentMove || fighter.currentAttack?.name;
    if (move) {
      // CROUCH-CONTEXT normal swap (Jason): a light/heavy started while crouching renders its dedicated
      // crouch strip (combat.js stamps _crouchAttackVariant on the crouch-start). Gated on the strip
      // existing → a pure no-op for every char without crouchLight/crouchHeavy (they use the standing normal).
      const cv = fighter._crouchAttackVariant;
      if (cv && (move === "light" || move === "heavy") &&
          (fighter._skinAnim?.[cv] || fighter.animationData?.[cv])) return cv;
      // READY Omnitrix form MOVE-SET SELECTOR (Highbreed): a form that drew a different attack per MOVEMENT STATE stamps
      // formState.moveAnim = { move, action } when the normal starts (its moveFrames hook); same input, the strip follows the
      // state. Gated on Ben's form state + the strip existing → a strict no-op for every other fighter.
      const bmv = fighter.transformed && fighter.omnitrix?.formState?.moveAnim;
      if (bmv && bmv.move === move && (fighter._skinAnim?.[bmv.action] || fighter.animationData?.[bmv.action])) return bmv.action;
      return MOVE_TO_ACTION[move] || move;
    }
  }

  // HOLD-TO-CHARGE pose — a fighter holding the charge button (isCharging) plays its dedicated
  // charge strip when it defines one (Goku Black's power-up aura, form-aware via _skinAnim). Gated
  // on the strip existing, so it's a no-op for every character WITHOUT one (they keep the procedural
  // aura + idle). Below hurt/block/cast/attack so getting hit still interrupts the pose.
  if (fighter.isCharging && (fighter._skinAnim?.charge || fighter.animationData?.charge)) return "charge";

  // Ultimate / transform states
  if (fighter.isUltimateActive) return "idle";
  // teleportFlash requests the "transform" morph strip — but ONLY if the fighter's ACTIVE anim set
  // (skin if one is applied, else base) actually HAS a transform strip. Otherwise it resolves to a
  // missing action → the fallback draws the idle sheet UNSLICED as one oversized cell (the "4 copies"
  // glitch). This bites right at the SSJ Rose cinematic→gameplay handoff: onResolve swaps _skinAnim to
  // SSJ_ROSE_ANIM (which has no transform) but leaves teleportFlash>10, so control returns on a bogus
  // "transform". Gating here mirrors every other branch (guard/knockdown/hurt_air) that checks the strip exists.
  const activeAnim = fighter._skinAnim || fighter.animationData;
  if ((fighter.teleportFlash || 0) > 10 && activeAnim?.transform) return "transform";

  // FLIGHT MODULE (Homelander + future flyers): map the flight controller's velocity-derived pose
  // (flight.js selectFlightPose) to a flight animation action. Below attack/cast/hurt so a mid-flight
  // punch or hit still shows the right pose. Gated on _flightCtl → a strict no-op for every other
  // fighter. A missing strip falls back to a cruise/hover we know exists (never a missing-action box).
  if (fighter._flightCtl && isFlying(fighter)) {
    const anim = fighter._skinAnim || fighter.animationData || {};
    const MAP = { hoverIdle: "flyHover", cruiseA: "flyCruise", cruiseB: "flyCruise", rise: "flyRise",
                  dive: "flyDive", brake: "flyDive", turn: "flyTurn", takeoff: "takeoff", land: "land",
                  capeTwirl: "flyDash" };
    const want = MAP[fighter._flightCtl.poseKey] || "flyHover";
    if (anim[want]) return want;
    for (const fb of ["flyCruise", "flyHover", "fly", "idle"]) if (anim[fb]) return fb;
    return "idle";
  }

  // OMNI-MAN FLIGHT (Stage 3): the toggleable hover MODE — a movement state (below attack/cast/hurt so
  // a mid-flight punch or hit still shows the right pose). flyMove = streaking with horizontal speed;
  // fly = neutral hover. Resolved before the generic air state (he's airborne while flying).
  if (fighter._flightActive) {
    return (Math.abs(fighter.vx || 0) > 1 && (fighter._skinAnim?.flyMove || fighter.animationData?.flyMove)) ? "flyMove" : "fly";
  }

  // Air state
  const grounded = fighter.grounded ?? fighter.onGround ?? false;
  if (!grounded) {
    if (fighter.airDashing) {
      // ICHIGO 8-way aerial dash: use the directional-dash strip when the fighter ships one and
      // physics stamped a direction index. Everyone else (and Ichigo with no dashDir art) → plain dash.
      if (fighter._dashDirIdx != null && (fighter._skinAnim?.dashDir || fighter.animationData?.dashDir)) return "dashDir";
      return "dash";
    }
    // JUMP-COUNT-AWARE double-jump strip: on the 2nd (or later) jump, prefer a
    // dedicated `doubleJump` action when the fighter defines one. jumpCount is
    // maintained by physics.js (incremented per jump, reset on landing). Generic —
    // any character that ships double-jump art gets it; only Rick currently does.
    // Shown on the ASCENT (vy <= fall threshold); descent still uses "fall".
    if ((fighter.jumpCount || 0) >= 2 &&
        (fighter._skinAnim?.doubleJump || fighter.animationData?.doubleJump) &&
        (fighter.vy || 0) <= 6) return "doubleJump";
    if ((fighter.vy || 0) > 6) return "fall";
    return "jump";
  }

  // CROUCH: hold Down while grounded + stationary → dedicated crouch strip. Opt-in via fighter.crouchIdle
  // (charDef movement.crouchIdle) AND the char shipping an animationData.crouch (physics.js stamps
  // _crouching). Double-gated so chars that ship a crouch strip ONLY for crouch-ATTACK variants
  // (Obito/Nezuko/Miwa/Ghostface) keep their standing idle while crouching, unchanged. Mirrors the
  // runWhenAdvancing/idleLow opt-in pattern. Below attack/hurt/knockdown so a crouch-normal still animates.
  if (fighter._crouching && fighter.crouchIdle && (fighter._skinAnim?.crouch || fighter.animationData?.crouch)) return "crouch";

  // Ground movement. Backpedalling (moving OPPOSITE to facing = away from the
  // opponent) plays WALK, never run — only forward momentum or an actual dash uses
  // the run/dash strip. The sprite still faces the enemy either way, so a backward
  // walk reads as a proper retreat instead of a sprint. (Applies to all fighters.)
  if ((fighter.dashTimer || 0) > 0) return "dash";
  const gvx = fighter.vx || 0;
  const movingForward = Math.sign(gvx) === (fighter.facing ?? 1);
  if (Math.abs(gvx) > 10 && movingForward) return "run";
  // Opt-in run-cycle chars (Tobirama): forward movement plays RUN at any speed, since
  // normal walking never crosses the >10 threshold above. Backpedal still falls to walk.
  if (fighter.runWhenAdvancing && movingForward && Math.abs(gvx) > 0.1) return "run";
  if (!movingForward && Math.abs(gvx) > 0.1 && (fighter._skinAnim?.walk_back || fighter.animationData?.walk_back)) return 'walk_back';
  if (Math.abs(gvx) > 0.1) return "walk";

  // LOW-HEALTH COSMETIC IDLE: a fighter flagged _lowHealthIdle that ships an `idleLow` strip shows a
  // wounded idle at the neutral pose (Zaraki). game.js sets/clears the flag on a HP threshold; this is
  // purely visual (no stat/hitbox change) and only swaps the standing idle — every other state (walk/
  // hurt/guard/attack) is untouched. No-op for every char without both the flag and an idleLow strip.
  if (fighter._lowHealthIdle && (fighter._skinAnim?.idleLow || fighter.animationData?.idleLow)) return "idleLow";

  // VEGITO — Ultra Instinct meter TELL: the standing idle pose reflects the UI resource level (owner-locked
  // repurpose of STANCE groups 2/3): relaxed=full → arms-spread(idle_mid)=mid → wide-braced(idle_low)=low.
  // Purely cosmetic; combat.applyVegitoUISystem sets _uiTier. Only reached at the neutral standing pose.
  if ((fighter.rosterKey || "").toLowerCase() === "vegito") {
    const vanim = fighter._skinAnim || fighter.animationData;
    if (fighter._uiTier === 2 && vanim?.idle_low) return "idle_low";
    if (fighter._uiTier === 1 && vanim?.idle_mid) return "idle_mid";
  }

  // Default fallback
  return "idle";
}

// TRANSITION AFTER-IMAGE (combo-flow "snap" fix): raw sprite sheets can't skeletal-blend, so when a
// chained/canceled ATTACK switches actions the sprite hard-cuts to frame 0 of the next swing (sprite.js
// draw() resets frameIndex on an action change) — reads as a snap. Instead, the OUTGOING attack pose is
// re-drawn for a few frames as a fading ghost UNDER the new pose (an after-image), so the eye reads
// continuous motion. PURELY COSMETIC — no hitbox/timing/gameplay touched. Gated to ATTACK transitions
// (the reported combo snap); ordinary locomotion and giants are left exactly as before. Because it just
// re-draws the real sprite frame with alpha, it is art-style-agnostic (chibi/GBA-rip/hand-drawn alike).
const XFADE_FRAMES = 3;
const XFADE_PEAK   = 0.32;

// ─────────────────────────────────────────────────────────────────
// SPRITE HANDLER
// ─────────────────────────────────────────────────────────────────
export class SpriteHandler {
  constructor() {
    this.animations = {};
    this.currentAction = "idle";
    this.frameIndex = 0;
    this.frameTimer = 0;

    this._actionDef = null;
    this.locked = false;
    this._spawnFired = false;
    this._lastRender = null;   // params of the frame drawn last tick (source for the transition ghost)
    this._xfade = null;        // active outgoing-pose after-image, or null
  }

  determineAction(fighter) {
    return _resolveAction(fighter, this.currentAction);
  }

  draw(ctx, fighter, spritesheets = null, _camera = null) {
    if (!ctx || !fighter) return;

    const drawFacing = fighter.currentAttack?.kevin?.dir ?? fighter.facing ?? 1;
    const action = violetSpriteAction(fighter, this.determineAction(fighter));   // Violet: Vanish strips (identity for everyone else)
    fighter._lastSpriteAction = action;

    // Reset animation index and timer when switching actions
    if (this.currentAction !== action) {
      // TRANSITION AFTER-IMAGE: if we were mid-ATTACK, capture the just-drawn pose as a fading ghost so the
      // cut into the next action reads as motion, not a snap. Gated to attacks (the combo-flow snap) and
      // skipped for giants (own bob smoothing) → locomotion + giants unchanged. See _drawTransitionGhost.
      const lr = this._lastRender;
      if (lr && lr.wasAttacking && fighter.rosterKey !== 'luffy' && !fighter._canvasHeightFrac && _sheetReady(lr.sheet)) {
        this._xfade = { ...lr, life: XFADE_FRAMES, max: XFADE_FRAMES };
      }
      this.currentAction = action;
      this.frameIndex = 0;
      this.frameTimer = 0;
      this.locked = false;
      this._spawnFired = false;
    }

    const charKey = (fighter.rosterKey || fighter.id || "").toLowerCase();

    // Prefer animationProfile action definition if available (skin-aware).
    const profileAction = this._getActionDef(charKey, action, fighter._skinAnim);
    this._actionDef = profileAction;

    // Reset frame state when the underlying SHEET changes even if the action NAME
    // is unchanged. Needed for _skinAnim body-swaps that keep the same action key
    // (e.g. Sasuke Susanoo Lvl1→Lvl2: both are "idle" but lvl_1.png has 5 frames /
    // lvl_2.png has 4 — a stale frameIndex would slice out-of-bounds garbage and the
    // handler could keep animating the old sheet's frame). Keying on the sheet path
    // forces a clean restart on the swap.
    if (this._lastSheetKey !== profileAction.sheet) {
      this._lastSheetKey = profileAction.sheet;
      this.frameIndex = 0;
      this.frameTimer = 0;
      this._spawnFired = false;
    }

    // Support legacy passed-in spritesheets/actionData too
    const legacySheet =
      spritesheets?.[action] ||
      spritesheets?.idle ||
      null;

    const legacyFrameData =
      fighter.animationData?.[action] ||
      fighter.animationData?.idle ||
      null;

    // MISSING-ACTION SAFE FALLBACK (fixes the "four sprites" / unsliced-atlas glitch class). When an
    // action isn't in this fighter's anim set, _getActionDef returns the bare 128²×4 _FALLBACK
    // (sheet:null). The ONLY safe things to draw then are (i) the fighter's OWN idle sheet AT IDLE'S
    // dims — one clean idle pose — or (ii) the procedural box. The old code drew the legacy idle sheet
    // but sliced it at the fallback's 128×128×4 pitch, which grids a small idle strip (e.g. Itachi's
    // 168px idle) into several mini-copies that then ride the hit's upward knockback → "four sprites
    // going up". `fellBack` detects the bare fallback; `dim` then sources the SLICING dims from the
    // idle def (legacyFrameData) so the sheet slices cleanly, and we load idle's own sheet to match.
    const fellBack = !profileAction.sheet;
    const dim = (fellBack && legacyFrameData?.sheet) ? legacyFrameData : profileAction;

    const _albTheme = profileAction.sheet ? albedoThemeSheet(fighter, profileAction.sheet) : null
    if (profileAction.sheet && albedoThemeForFighter(fighter)) _albThemed.add(fighter)   // (hold: an Albedo theme copy may still be in the making)
    let sheet = profileAction.sheet ? (_albTheme || _loadSheet(profileAction.sheet))
              : (fellBack && legacyFrameData?.sheet ? _loadSheet(legacyFrameData.sheet) : legacySheet);

    // UNWIRED-PLACEHOLDER GUARD: a truly unwired action (no profile sheet AND no idle fallback sheet —
    // a procedural fighter with no animationData) still falls back to the box, matching the old intent.
    if (!profileAction.sheet && !legacyFrameData?.sheet) sheet = null;
    const _rawSheet = _albTheme ? _loadSheet(profileAction.sheet) : sheet, _skinPath = profileAction.sheet || legacyFrameData?.sheet;   // SKIN REVEAL / HOLD (below)
    // BEN 10 THEME: swap in the recoloured copy of THIS sheet (same size / alpha / layout → slicing unchanged). null = original.
    if (sheet && (fighter._benTheme || fighter._benAlienTheme)) sheet = benThemedSheet(fighter, profileAction.sheet || legacyFrameData?.sheet, sheet) || sheet;
    // DNA SCAN / SKILL HUNTER: the copied body redrawn in the copier's own colour scheme (null until the recolor is built)
    if (sheet && (fighter._dnaScheme || fighter._shActive || isOmniSkin(fighter))) sheet = dnaSchemeSheet(fighter, profileAction.sheet || legacyFrameData?.sheet, sheet) || sheet;
    else if (sheet) sheet = samuraiThemeBody(fighter, profileAction.sheet || legacyFrameData?.sheet, sheet);
    // SKINS (2026-11-30, owner: "the skins go off and on when starting a match … make that a thing: a little glitch that shows
    // the original character and then the other version"). (1) HOLD: a recolour skin whose copy isn't built yet (or was
    // evicted) keeps its last good copy of this sheet instead of flashing the original art. (2) REVEAL: the first ~1 s of a
    // fighter's life (each round makes new fighters) is a deliberate glitch: the ORIGINAL character, tearing into the skin.
    sheet = _skinRevealSheet(fighter, action, _skinPath, _rawSheet, sheet, dim, legacyFrameData);

    const frameData = {
      // SLICING dims come from `dim` — the fighter's idle def when we fell back (so a small idle strip
      // slices into ONE clean pose, not a 128-pitch grid), else the action's own profile def (unchanged).
      frames: dim.frames ?? legacyFrameData?.frames ?? 1,
      width: dim.width ?? legacyFrameData?.width ?? 128,
      height: dim.height ?? legacyFrameData?.height ?? 128,
      speed: dim.speed ?? legacyFrameData?.speed ?? 5,
      loop: profileAction.loop ?? (!fighter.attacking),
      lockLastFrame: profileAction.lockLastFrame ?? !!fighter.attacking,
      // TWO-PART loop support: frames [0, loopStart) are a one-shot BUILDUP; on reaching the end a
      // looping strip resets to `loopStart` (not 0), so only the tail [loopStart, frames) repeats.
      // Default 0 → identical whole-strip loop as before (every existing action unchanged).
      loopStart: dim.loopStart ?? legacyFrameData?.loopStart ?? 0,
      originX: dim.originX,
      originY: dim.originY,
      anchorX: profileAction.anchorX ?? 0,
      anchorY: dim.anchorY ?? profileAction.anchorY ?? 0,
      // Atlas support: top-left source origin of this action's frames inside the
      // sheet. Default 0/0 → frames start at (0,0) = every existing strip is unchanged.
      sourceX: dim.sourceX ?? legacyFrameData?.sourceX ?? 0,
      sourceY: dim.sourceY ?? legacyFrameData?.sourceY ?? 0,
      spawn: profileAction.spawn,
      behavior: profileAction.behavior
    };

    // Safety check
    if (!frameData) return;

    const drawWidth = frameData.width;
    const drawHeight = frameData.height;

    const fighterW = fighter.w ?? fighter.width ?? 60;
    const fighterH = fighter.h ?? fighter.height ?? 110;

    // Per-character DISPLAY scale. Source frames are small pixel art; scale the
    // DESTINATION draw size up to roughly fill the hitbox. Source slicing stays
    // at native drawWidth/drawHeight (the SOURCE rect below); only the drawn size
    // scales. Defaults to 1 → identical to before for every other character.
    // GLOBAL DISPLAY-SCALE bump (readability): fighters read too small against the detailed
    // painted stages, so every sprite's DISPLAY size is enlarged by this one factor. PURELY
    // COSMETIC — normal hurtboxes/attack reach use the static physics box (combat.js getHurtbox /
    // getAttackHitbox), which is DECOUPLED from this, so game balance is untouched. Giants
    // (canvas-height-frac branch below) reassign `scale` outright and are intentionally EXEMPT
    // (already sized to the canvas). Tune here.
    // GLOBAL_SPRITE_SCALE is now the module-level exported const (top of file) — shared with clone rendering.
    let scale = (fighter.spriteScale ?? this._actionDef?.spriteScale ?? 1) * GLOBAL_SPRITE_SCALE;

    // CANVAS-RELATIVE GIANT SIZING: a fighter can request a display height as a
    // FRACTION of the live canvas height (mirrors kurama.js sizing its fox at
    // bodyH = ch * 0.74) so giant forms read as massive on any resolution instead
    // of a small fixed multiple of their sprite cells. `_canvasHeightRefH` is the
    // REFERENCE native cell height (the body cell) so every action — body, grab,
    // arrow — scales by the SAME factor and stays proportional to the body.
    // An action carrying its own `actionScale` (e.g. Gon's Adult-Form transform/finalblow cells,
    // already sized for the adult body) is EXEMPT — it uses its actionScale path below instead, so
    // a giant-frac character's actionScale cells don't get double-scaled. Every existing giant
    // (Susanoo/Guanyin) has no actionScale action, so this guard is a no-op for them.
    if (fighter._canvasHeightFrac && fighter._canvasHeightRefH && ctx.canvas?.height && !this._actionDef?.actionScale) {
      scale = (ctx.canvas.height * fighter._canvasHeightFrac) / fighter._canvasHeightRefH;
    }

    // Per-ACTION scale correction: an action may carry `actionScale` to render at a
    // different proportion than the character's global spriteScale. Used for Toji's
    // remaining OLD row-sheet actions (block/transform/grab/air/specials), whose art was
    // never tuned for the 2.3 spriteScale of the new transparent-bg sheets — without this
    // they render ~1.3x oversized. Guarded on the field → zero effect elsewhere.
    // (Sasuke giant sizing above and Toji actionScale are mutually exclusive per-character.)
    if (this._actionDef?.actionScale) scale *= this._actionDef.actionScale;

    // TRAP SHRINK (Isshiki Daikokuten cube) — the MIRROR-IMAGE of the giant `_canvasHeightFrac` technique
    // (same render-scale approach, scaling DOWN instead of up): a dedicated multiplier that shrinks the
    // sprite in place, feet planted (exactly as the giants stay planted while growing up), while a fighter
    // is trapped inside the cube. A plain scalar (NOT canvas-relative) so it carries NONE of the giant
    // baggage — no giant-bob, no giant-hurtbox path, no transient-giant copy-guards. Guarded on the field
    // → EXACTLY zero effect on every other fighter/frame.
    if (fighter._trapShrinkFrac != null && fighter._trapShrinkFrac < 1) scale *= fighter._trapShrinkFrac;
    // READY Omnitrix form RENDER SCALE (Highbreed MUTATED ×1.15): formState.renderScale is a fixed-step plain number the form
    // sets TOGETHER with its matching hurtbox override (never a free hitbox-only buff); the originY anchor keeps the feet
    // planted. Gated on Ben's form state (> 1 only) → a strict no-op for every other fighter.
    { const _brs = fighter.transformed && fighter.omnitrix?.formState?.renderScale; if (_brs > 1) scale *= _brs; }
    // FINISHER PRESENTATION SCALE (screenBreaker.js): a post-match cosmetic multiplier (the thrown body flying at the
    // camera). Only ever set after the match is decided; 0/unset → strict no-op for every fighter.
    if (fighter._fxRenderScale > 0) scale *= fighter._fxRenderScale;

    const dstW = drawWidth * scale;
    const dstH = drawHeight * scale;
    fighter._lastDstH = dstH;   // rendered cell height (scale-correctness checks / harness)

    // Center horizontally over the hitbox (using SCALED width)
    const offsetX = frameData.originX != null ? frameData.originX * scale - fighterW / 2 + (frameData.anchorX || 0) : (dstW - fighterW) / 2 + (frameData.anchorX || 0);

    // Anchor to the bottom of the hitbox (using SCALED height) so feet stay planted
    const offsetY = frameData.originY != null ? frameData.originY * scale - fighterH + (frameData.anchorY || 0) : (dstH - fighterH) + (frameData.anchorY || 0);

    // GIANT idle bob (Kurama-style continuous motion): giant forms (canvas-relative sizing) add a
    // slow, continuous sine RISE so the towering body reads as smoothly alive between the slow
    // pose-holds, instead of snapping frame-to-frame. Rectified sine (0..1) → the sprite only ever
    // rises above its planted rest, never sinks below the floor, so feet stay planted. Guarded on
    // _canvasHeightFrac → exactly zero effect on every normal-scale fighter.
    let bobUp = 0;
    if (fighter._canvasHeightFrac) {
      this._giantBobClock = (this._giantBobClock || 0) + 1;
      bobUp = (Math.sin(this._giantBobClock * 0.045) * 0.5 + 0.5) * dstH * 0.018;
    }
    // WALK-BOB (dark_knight only): the walk cycle has limited stride art, so add a subtle vertical step-
    // cadence bob during grounded walk/run/dash — the body lifts slightly on each push-off so the walk reads
    // with life instead of stiff. Rectified sine (RISE only → feet never sink below the floor). Clock rate
    // scales with |vx| so a faster mover bobs faster (stays synced to the stride). Gated on rosterKey →
    // exactly zero effect on every other fighter.
    if (fighter.rosterKey === "dark_knight" &&
        (this.currentAction === "walk" || this.currentAction === "run" || this.currentAction === "dash") &&
        (fighter.grounded ?? fighter.onGround ?? true) && Math.abs(fighter.vx || 0) > 0.2) {
      this._dkWalkClock = (this._dkWalkClock || 0) + Math.max(0.6, Math.min(2.2, Math.abs(fighter.vx || 0) * 0.32));
      bobUp += (Math.sin(this._dkWalkClock) * 0.5 + 0.5) * dstH * 0.03;   // gentle — the 7-frame stride cycle carries the main motion
    }
    const drawY = fighter.y - offsetY - bobUp;

    // Record the giant's actual drawn Y + bob offset so an automated harness can
    // observe temporal smoothness (the sine bob can't be seen in a single frame).
    // Also record the rendered box (top Y + scaled W/H) so combat.getHurtbox can size
    // the giant's hurtbox to the VISIBLE body instead of the tiny physics box — these
    // are the result of the canvas-relative sizing math (dstH/dstW = cell × scale).
    // Giant-only → no per-frame writes on normal fighters.
    if (fighter._canvasHeightFrac) {
      fighter._lastDrawY = drawY;
      fighter._lastBobUp = bobUp;
      fighter._lastDrawH = dstH;
      fighter._lastDrawW = dstW;
    }

    // Record the WORLD-space drawn rect for EVERY fighter (cheap) so on-top overlays — e.g. Rick's
    // Void Form cosmic starfield — can track the sprite's exact drawn position/scale across all poses.
    // World left edge is fighter.x - offsetX for both facings (the flip mirrors content in place).
    // combat.getHurtbox only consumes _lastDraw* under the _canvasHeightFrac (giant) guard, so normal
    // fighters are unaffected there.
    fighter._lastDrawX = fighter.x - offsetX;
    fighter._lastDrawY = drawY;
    fighter._lastDrawW = dstW;
    fighter._lastDrawH = dstH;

    // ICHIGO directional air-dash: pin the displayed frame to the held dash direction (physics stamps
    // _dashDirIdx). Fighter-gated → zero effect on anyone else. Clamp so a stale index never slices OOB.
    if (fighter._dashDirIdx != null && this.currentAction === "dashDir") {
      this.frameIndex = Math.min(fighter._dashDirIdx, (frameData.frames || 1) - 1);
    }

    if (profileAction.frameTimeline && fighter.currentAttack && fighter.attacking) {
      const elapsed = fighter.currentAttack.total - fighter.currentAttack.timer;
      this.frameIndex = profileAction.frameTimeline.reduce((idx, [at, frame]) => elapsed >= at ? frame : idx, 0);
      this.frameIndex = Math.min(frameData.frames - 1, this.frameIndex);
    }
    if (profileAction.groundClearance) {
      const clearance = Math.max(0, (fighter.groundY ?? fighter.y + fighter.h) - (fighter.y + fighter.h));
      while (this.frameIndex > 0 && profileAction.groundClearance[this.frameIndex] * scale > clearance) this.frameIndex--;
    }
    if (fighter.rosterKey === 'spd_yellow') fighter._lastSpriteFrame = this.frameIndex;   // S.P.D. Yellow: presentation read for skin materials (spdYellowFx)
    if (fighter._ninja) fighter._lastSpriteFrame = this.frameIndex;   // MSV1: presentation read for the Wind Mirage echo pose (nsFx)
    if (fighter.rosterKey === 'cyborg') fighter._lastSpriteFrame = this.frameIndex;   // Cyborg: presentation read for skin material overlays (cyborgFx)
    if (fighter.rosterKey === 'beast_boy') fighter._lastSpriteFrame = this.frameIndex;   // Beast Boy: presentation read for skin material overlays (beastBoyFx)
    if (fighter.rosterKey === 'raven') fighter._lastSpriteFrame = this.frameIndex;   // Raven: presentation read for skin material overlays (ravenFx)
    if (fighter.rosterKey === 'starfire') fighter._lastSpriteFrame = this.frameIndex;   // Starfire: presentation read for skin materials + the eye debug view (starfireFx)
    if (fighter.rosterKey === 'robin') fighter._lastSpriteFrame = this.frameIndex;   // Robin: presentation read for skin material overlays / Smoke Step echoes (robinFx)
    if (fighter.rosterKey === 'megumi_fushiguro') fighter._lastSpriteFrame = this.frameIndex;   // Megumi: presentation read for Shadow Step echoes (megumiFx)
    if (fighter.rosterKey === 'higuruma') fighter._lastSpriteFrame = this.frameIndex;   // Higuruma: presentation read for skin material overlays (higurumaFx)
    if (fighter.rosterKey === 'syndrome') fighter._lastSpriteFrame = this.frameIndex;   // Syndrome: presentation read for gesture-synced machine art (syndromeFx)
    if (fighter.rosterKey === 'dseyl') fighter._lastSpriteFrame = this.frameIndex;   // Dseyl: presentation read for gesture-synced machine art (syndromeFx)
    if (fighter.rosterKey === 'frozone') fighter._lastSpriteFrame = this.frameIndex;   // Frozone: presentation read (harness frame checks)
    if (fighter.rosterKey === 'enoch') fighter._lastSpriteFrame = this.frameIndex;   // Enoch: presentation read (harness frame checks)
    if (fighter.rosterKey === 'batman') fighter._lastSpriteFrame = this.frameIndex;   // Batman: presentation read for grapnel / rope anchors (batmanFx)
    const sx = (frameData.sourceX || 0) + this.frameIndex * drawWidth;
    const sy = (frameData.sourceY || 0);

    // Active tint filter, computed ONCE (also captured for the transition ghost so a tinted form's
    // after-image stays correctly tinted).
    let spriteFilter = "none";
    if (fighter._impactFlash && fighter._impactFlash.timer > 0) spriteFilter = _impactFlashTint(fighter._impactFlash);  // IMPACT FRAME Black-Flash recolor — brief; dominates any form tint for its 2-5f window
    else if (fighter._shActive) spriteFilter = fighter._dnaSheetLive ? "none" : SKILL_HUNTER_TINT;   // purple filter only until the purple scheme sheet is ready        // Chrollo purple possession tint
    else if (fighter._blackFriezaActive) spriteFilter = FRIEZA_BLACK_TINT;
    else if (fighter._goldenFriezaActive) spriteFilter = FRIEZA_GOLDEN_TINT;
    else if (fighter._piccoloOrangeActive) spriteFilter = PICCOLO_ORANGE_TINT;
    else if (fighter._piccoloPotentialActive) spriteFilter = PICCOLO_POTENTIAL_TINT;
    else if (fighter._reincarnated) spriteFilter = TOJI_REINCARNATED_TINT;
    else if (fighter._edoActive && !fighter._edoSkinned) spriteFilter = EDO_REANIM_TINT;   // Edo Tensei undead-corpse wash (only vessels WITHOUT premade Edo art — MSV1-EDO)
    // ITEM 3: Goku transformed → tint his ATTACK frames toward the form colour (no per-form attack art exists;
    // placeholder, Piccolo precedent). ONLY the attack actions — locomotion already uses real recoloured sheets.
    else if ((fighter.rosterKey || "").toLowerCase() === "goku" && (fighter.transformIndex || 0) > 0 && GOKU_TINTED_ACTIONS.has(this.currentAction)) {
      spriteFilter = GOKU_FORM_TINTS[fighter.transformIndex] || "none";
    }
    // Naruto (Hokage) KCM: gold-tint the orange base ATTACK frames that have no golden art; also a brief
    // gold afterglow wash on ALL actions after a Four-Tails/Rikudou burst (reuses the same tint infra).
    else if ((fighter.rosterKey || "").toLowerCase() === "naruto_hokage" &&
             ((fighter._nhKcm && NH_KCM_TINTED_ACTIONS.has(this.currentAction)) || (fighter._nhAfterglow || 0) > 0)) {
      spriteFilter = NH_KCM_TINT;
    }
    fighter._lastSpriteFilter = spriteFilter;   // read-only diagnostic (like _lastDrawX/Y/W/H) — test hook for ITEM 3

    ctx.save();
    ctx.imageSmoothingEnabled = false;   // crisp upscaled pixel art
    // FINISHER PRESENTATION ROTATION (screenBreaker.js): spin the drawn sprite about its centre (lifted overhead /
    // tumbling through the air). Post-match cosmetic; 0/unset → no-op.
    if (fighter._fxRot) { const _rcx = fighter._lastDrawX + dstW / 2, _rcy = drawY + dstH / 2; ctx.translate(_rcx, _rcy); ctx.rotate(fighter._fxRot); ctx.translate(-_rcx, -_rcy); }

    // TRANSITION AFTER-IMAGE — draw the fading outgoing-attack pose UNDER the new sprite (main pose stays
    // crisp + responsive; the ghost only shows where it isn't occluded → a trail). Self-contained save.
    if (this._xfade) {
      const visibility = (fighter._fxAlpha ?? 1) * (fighter.rosterKey === 'violet' ? violetAlpha(fighter) : 1);
      this._drawTransitionGhost(ctx, fighter.x - offsetX, drawY, dstW, dstH, visibility);
      if (!fighter._animFrozen && --this._xfade.life <= 0) this._xfade = null;
    }

    // IDENTITY-SWAP RECOGNITION TINT (ghostface_exe): a translucent flat-colour silhouette of the borrowed
    // sprite, keyed to which Ghostface skin is driving it, so a mirror-match "whose Sasuke is this?" reads at a
    // glance. Flat hex (masked via source-in on an offscreen canvas) → same recognisable colour on dark/saturated
    // borrows (Vilgax/Chrollo) as on light ones, unlike a hue-rotate. Fighter-gated → zero effect on anyone else.
    const idTint = (fighter._idSwapActive && fighter._idSwapTint) ? fighter._idSwapTint
                 : (fighter._omoTfActive && fighter._omoTfTint) ? fighter._omoTfTint
                 : (fighter._gfSwapActive && fighter._killerTint) ? (fighter._killerFlicker ? "#c9ccd6" : fighter._killerTint)   // GHOSTFACE Killer Swap — blue(Enforcer)/violet(Assassin) wash; flickers silver in the last 2s
                 : null;
    let idTintCanvas = null;
    if (idTint && _sheetReady(sheet)) {
      const tc = this._idTintCanvas || (this._idTintCanvas = document.createElement("canvas"));
      if (tc.width !== drawWidth)  tc.width  = drawWidth;
      if (tc.height !== drawHeight) tc.height = drawHeight;
      const tctx = tc.getContext("2d");
      tctx.clearRect(0, 0, drawWidth, drawHeight);
      tctx.imageSmoothingEnabled = false;
      tctx.globalCompositeOperation = "source-over";
      tctx.drawImage(sheet, sx, sy, drawWidth, drawHeight, 0, 0, drawWidth, drawHeight);  // borrowed frame
      tctx.globalCompositeOperation = "source-in";   // keep the fill ONLY where the sprite is opaque → its silhouette
      tctx.fillStyle = idTint;
      tctx.fillRect(0, 0, drawWidth, drawHeight);
      tctx.globalCompositeOperation = "source-over";
      idTintCanvas = tc;
    }

    // IMPACT FRAME (Black Flash) — flat cursed-RED silhouette washed over the charcoal-filtered body (same
    // source-in mask as the identity tint above). Only while _impactFlash is live; alpha scales with level.
    const impFl = (fighter._impactFlash && fighter._impactFlash.timer > 0) ? fighter._impactFlash : null;
    const impOv = impFl ? _impactFlashOverlay(impFl) : null;   // phase-driven overlay colour/alpha/composite (red multiply by default)
    let impactTintCanvas = null, impactRedAlpha = 0, impactTintOp = "multiply";
    if (impFl && _sheetReady(sheet)) {
      impactRedAlpha = impOv.alpha; impactTintOp = impOv.op;
      const tc = this._impactTintCanvas || (this._impactTintCanvas = document.createElement("canvas"));
      if (tc.width !== drawWidth)  tc.width  = drawWidth;
      if (tc.height !== drawHeight) tc.height = drawHeight;
      const tctx = tc.getContext("2d");
      tctx.clearRect(0, 0, drawWidth, drawHeight);
      tctx.imageSmoothingEnabled = false;
      tctx.globalCompositeOperation = "source-over";
      tctx.drawImage(sheet, sx, sy, drawWidth, drawHeight, 0, 0, drawWidth, drawHeight);
      tctx.globalCompositeOperation = "source-in";   // fill ONLY where the sprite is opaque → its silhouette
      tctx.fillStyle = impOv.color;
      tctx.fillRect(0, 0, drawWidth, drawHeight);
      tctx.globalCompositeOperation = "source-over";
      impactTintCanvas = tc;
    }

    // FEEL PASS (Phase 2) — BATTLE DAMAGE marks. fighter._bdMarkTex is a NORMALIZED marks texture (built by
    // battleDamage.js from accumulated damage); clip it to THIS frame's silhouette via the same source-atop
    // mask trick, so scuffs/scorch/frost/blood only ever land on the character's own pixels. Render-layer
    // only; drawn as an extra overlay after the body in both facing branches below.
    let bdMarkClipCanvas = null;
    const bdTex = fighter._bdMarkTex;
    if (bdTex && _sheetReady(sheet)) {
      const mc = this._bdMarkClip || (this._bdMarkClip = document.createElement("canvas"));
      if (mc.width !== drawWidth)  mc.width  = drawWidth;
      if (mc.height !== drawHeight) mc.height = drawHeight;
      const mctx = mc.getContext("2d");
      mctx.clearRect(0, 0, drawWidth, drawHeight);
      mctx.imageSmoothingEnabled = true;
      mctx.globalCompositeOperation = "source-over";
      mctx.drawImage(sheet, sx, sy, drawWidth, drawHeight, 0, 0, drawWidth, drawHeight);   // current frame
      mctx.globalCompositeOperation = "source-atop";   // keep the marks ONLY where the frame is opaque
      mctx.drawImage(bdTex, 0, 0, bdTex.width, bdTex.height, 0, 0, drawWidth, drawHeight);
      mctx.globalCompositeOperation = "source-over";
      bdMarkClipCanvas = mc;
    }
    // MSV1-BLOOD: this frame's blood overlay (sprite pixel space, clipped to the frame's alpha); null = none.
    const bloodCanvas = _sheetReady(sheet) ? bloodFrame(fighter, { sheet: profileAction.sheet || legacyFrameData?.sheet, sourceX: frameData.sourceX, sourceY: frameData.sourceY, width: drawWidth, height: drawHeight, frames: frameData.frames }, this.frameIndex, action, sheet, sx, sy) : null;

    // STAGE 1 — WOODCUT / SCREEN-PRINT posterize: crush the frame to 2-3 FLAT grayscale tones (a hard
    // threshold, no smooth shading) on an offscreen canvas — a true posterize (ctx.filter has no posterize,
    // and SVG url() filters don't apply here). The flat red silhouette (above, multiply) then reads as the
    // second print colour. This is procedural, not bespoke line art — see the report caveat.
    let impactPostCanvas = null;
    if (impFl && _sheetReady(sheet)) {
      const lvl = _impactFlashLevel(impFl);
      const tones = lvl >= 2 ? 2 : 3;                 // 2-tone (harder) at high tiers, 3-tone at low
      const contrast = 1.35 + lvl * 0.28;             // pre-emphasis so the flat shapes read boldly
      const pc = this._impactPostCanvas || (this._impactPostCanvas = document.createElement("canvas"));
      // Hitstop repeats the same source rectangle. Canvas-backed sheets can change in place.
      const src = typeof HTMLImageElement !== "undefined" && sheet instanceof HTMLImageElement && sheet.currentSrc;
      const cached = this._impactPostFrame;
      if (!src || cached?.sheet !== sheet || cached.src !== src || cached.x !== sx || cached.y !== sy ||
          pc.width !== drawWidth || pc.height !== drawHeight || cached.level !== lvl) {
        if (pc.width !== drawWidth)  pc.width  = drawWidth;
        if (pc.height !== drawHeight) pc.height = drawHeight;
        const pctx = pc.getContext("2d", { willReadFrequently: true });
        pctx.clearRect(0, 0, drawWidth, drawHeight);
        pctx.imageSmoothingEnabled = false;
        pctx.drawImage(sheet, sx, sy, drawWidth, drawHeight, 0, 0, drawWidth, drawHeight);
        const img = pctx.getImageData(0, 0, drawWidth, drawHeight);
        const d = img.data, step = tones - 1;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 8) continue;                   // preserve the sprite's alpha silhouette
          let l = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255;
          l = (l - 0.5) * contrast + 0.5;               // contrast around mid-grey
          l = l < 0 ? 0 : l > 1 ? 1 : l;
          const v = (Math.round(l * step) / step * 255) | 0;   // QUANTIZE to `tones` flat levels
          d[i] = d[i + 1] = d[i + 2] = v;
        }
        pctx.putImageData(img, 0, 0);
        this._impactPostFrame = src ? { sheet, src, x: sx, y: sy, level: lvl } : null;
      }
      impactPostCanvas = pc;
      fighter._lastSpriteFilter = "posterize" + tones + "tone";   // honest diagnostic (the ctx.filter charcoal is now the fallback)
    }
    // While posterizing, draw the flat offscreen frame (source 0,0) with NO ctx.filter; otherwise the sheet.
    const _spr    = impactPostCanvas || sheet;
    const _sprX   = impactPostCanvas ? 0 : sx;
    const _sprY   = impactPostCanvas ? 0 : sy;
    const _sprFilter = fighter._fxFilter || (impactPostCanvas ? "none" : spriteFilter);   // _fxFilter: post-match finisher tint (signatureFatality.js)
    if (fighter.rosterKey === 'violet') ctx.globalAlpha *= violetAlpha(fighter);   // Violet VANISH: 35 % while invisible (render-only)
    // FINISHER PRESENTATION (signatureFatality.js, post-match only): _fxAlpha fades/hides the sprite; _fxRecord asks for the
    // exact frame drawn (sheet + source rect + world rect) so the finisher can redraw it cut, shattered or dissolving.
    // Both unset → strict no-op for every fighter.
    if (fighter._fxAlpha != null) ctx.globalAlpha *= fighter._fxAlpha;
    if (fighter._fxRecord) fighter._lastFrameDraw = { img: _spr, sx: _sprX, sy: _sprY, sw: drawWidth, sh: drawHeight, x: fighter.x - offsetX, y: drawY, w: dstW, h: dstH, flip: drawFacing === -1 };

    if (_sheetReady(sheet)) {
      if (_sprFilter !== "none") ctx.filter = _sprFilter;

      if (drawFacing === -1) {
        ctx.scale(-1, 1);

        ctx.drawImage(
          _spr,
          _sprX,
          _sprY,
          drawWidth,         // source rect = native frame size
          drawHeight,
          -fighter.x + offsetX - dstW,   // flip math uses SCALED width
          drawY,
          dstW,              // destination size = scaled
          dstH
        );
        if (idTintCanvas) {
          ctx.filter = "none"; ctx.globalAlpha = IDSWAP_TINT_ALPHA;
          ctx.drawImage(idTintCanvas, 0, 0, drawWidth, drawHeight, -fighter.x + offsetX - dstW, drawY, dstW, dstH);
          ctx.globalAlpha = 1;
        }
        if (impactTintCanvas) {
          ctx.filter = "none"; ctx.globalCompositeOperation = impactTintOp; ctx.globalAlpha = impactRedAlpha;   // phase overlay: multiply (black/red) tints the ink; source-over (white) washes it out
          ctx.drawImage(impactTintCanvas, 0, 0, drawWidth, drawHeight, -fighter.x + offsetX - dstW, drawY, dstW, dstH);
          ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
        }
        if (bdMarkClipCanvas) {   // FEEL PASS (Phase 2): battle-damage marks, pre-clipped to the frame
          ctx.filter = "none"; ctx.drawImage(bdMarkClipCanvas, 0, 0, drawWidth, drawHeight, -fighter.x + offsetX - dstW, drawY, dstW, dstH);
        }
        if (bloodCanvas) { ctx.filter = "none"; ctx.drawImage(bloodCanvas, 0, 0, drawWidth, drawHeight, -fighter.x + offsetX - dstW, drawY, dstW, dstH); }   // MSV1-BLOOD
      } else {
        ctx.drawImage(
          _spr,
          _sprX,
          _sprY,
          drawWidth,         // source rect = native frame size
          drawHeight,
          fighter.x - offsetX,
          drawY,
          dstW,              // destination size = scaled
          dstH
        );
        if (idTintCanvas) {
          ctx.filter = "none"; ctx.globalAlpha = IDSWAP_TINT_ALPHA;
          ctx.drawImage(idTintCanvas, 0, 0, drawWidth, drawHeight, fighter.x - offsetX, drawY, dstW, dstH);
          ctx.globalAlpha = 1;
        }
        if (impactTintCanvas) {
          ctx.filter = "none"; ctx.globalCompositeOperation = impactTintOp; ctx.globalAlpha = impactRedAlpha;   // phase overlay: multiply (black/red) tints the ink; source-over (white) washes it out
          ctx.drawImage(impactTintCanvas, 0, 0, drawWidth, drawHeight, fighter.x - offsetX, drawY, dstW, dstH);
          ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
        }
        if (bdMarkClipCanvas) {   // FEEL PASS (Phase 2): battle-damage marks, pre-clipped to the frame
          ctx.filter = "none"; ctx.drawImage(bdMarkClipCanvas, 0, 0, drawWidth, drawHeight, fighter.x - offsetX, drawY, dstW, dstH);
        }
        if (bloodCanvas) { ctx.filter = "none"; ctx.drawImage(bloodCanvas, 0, 0, drawWidth, drawHeight, fighter.x - offsetX, drawY, dstW, dstH); }   // MSV1-BLOOD
      }
    } else {
      // Fallback procedural box
      this._drawBox(ctx, fighter.x, fighter.y, fighterW, fighterH, fighter);
    }

    if (_sheetReady(sheet)) _drawSkinGlitch(ctx, fighter, _spr, _sprX, _sprY, drawWidth, drawHeight, drawFacing === -1 ? -fighter.x + offsetX - dstW : fighter.x - offsetX, drawY, dstW, dstH);

    ctx.restore();

    if ((fighter._dnaScheme || fighter._shActive || isOmniSkin(fighter)) && _sheetReady(sheet)) drawDnaEmblem(ctx, fighter, sheet, sx, sy, drawWidth, drawHeight, drawFacing === -1);   // DNA badge on the copied body

    // Snapshot the frame just drawn — the source for a transition after-image next tick. Only when a real
    // sheet drew (the box path can't ghost). Captures the OLD world X so the ghost trails where it was.
    if (_sheetReady(sheet)) {
      this._lastRender = {
        sheet, sx, sy, dw: drawWidth, dh: drawHeight,
        fx: fighter.x, offsetX, drawY, dstW, dstH,
        facing: drawFacing, filter: spriteFilter, wasAttacking: !!fighter.attacking
      };
    }

    // (A rotating spin/blur "_speedBlur" ghost-copy overlay was drawn here for speed-tier teleport-
    // dashes; it obscured the dash sprite into an unreadable swirl and was REMOVED. Speed-tier chars
    // now show their real dash sprite on the blink via the dash-pose default in game.js.)

    // Pause animation during hitstop OR while the game is paused. The pause
    // render path still calls draw(), which would otherwise keep advancing
    // frames; game.js sets fighter._animFrozen while in the PAUSED state.
    // domainFrozen (Task 3) holds the current frame as well as the action, so the
    // enemy is locked on a single still pose for the whole of Gojo's domain.
    // _timeSlowFlag: Killua's Godspeed time-slow skips the opponent's update on a fraction of frames;
    // holding its animation on those same frames makes the slowed frame-rate read on the sprite too.
    if ((fighter.hitstop || 0) <= 0 && !fighter._animFrozen && !fighter.domainFrozen && !fighter._timeSlowFlag) {
      this.updateFrames(frameData, fighter);
    }

    // Spawn event support
    this._checkSpawn(frameData, fighter);
  }

  // Draw the captured outgoing-attack pose as a fading after-image (the transition-snap smoother). Replays
  // the exact drawImage of the frame it was captured from — same sheet/source-rect/scale/facing/tint — at
  // its ORIGINAL world X, with alpha decaying over XFADE_FRAMES. Self-contained save/restore so it never
  // perturbs the main sprite draw. Purely cosmetic.
  _drawTransitionGhost(ctx, x, y, w, h, visibility) {
    const g = this._xfade;
    if (!g || g.life <= 0 || !_sheetReady(g.sheet)) return;
    const oldX = g.fx - g.offsetX;
    const overlapW = Math.max(0, Math.min(x + w, oldX + g.dstW) - Math.max(x, oldX));
    const overlapH = Math.max(0, Math.min(y + h, g.drawY + g.dstH) - Math.max(y, g.drawY));
    if (overlapW * overlapH >= 0.65 * Math.min(w * h, g.dstW * g.dstH)) return;
    const alpha = XFADE_PEAK * (g.life / g.max) * visibility;
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha *= alpha;
    if (g.filter && g.filter !== "none") ctx.filter = g.filter;
    if (g.facing === -1) {
      ctx.scale(-1, 1);
      ctx.drawImage(g.sheet, g.sx, g.sy, g.dw, g.dh, -g.fx + g.offsetX - g.dstW, g.drawY, g.dstW, g.dstH);
    } else {
      ctx.drawImage(g.sheet, g.sx, g.sy, g.dw, g.dh, g.fx - g.offsetX, g.drawY, g.dstW, g.dstH);
    }
    ctx.restore();
  }

  updateFrames(frameData, fighter) {
    if (this.locked) return;

    this.frameTimer++;

    let speed = frameData.speed || 5;

    // Dynamically adjust animation speed if tied to a specific attack duration
    if (fighter.attacking && fighter.currentAttack) {
      const totalFrames = frameData.frames || 1;
      const totalDuration = fighter.currentAttack.total || speed * totalFrames;

      // Spread the animation evenly across the attack's total physical frames
      speed = Math.max(1, Math.floor(totalDuration / totalFrames));
    }
    // LOCOMOTION FEEL: scale the walk/run/dash leg-cycle to the fighter's ACTUAL horizontal velocity, so a
    // faster mover plays a proportionally faster cycle (feet stay planted → reads as fast). WITHOUT this the
    // cycle rate is a fixed per-strip constant, so a 9.5px/f sprinter and a 6.75px/f walker share ONE rate:
    // the fast fighter's feet "skate" and high Speed stats never visually land ("stat says fast, looks normal").
    // Proportional to |vx| around a roster-AVERAGE reference velocity, so average-speed characters are
    // UNCHANGED; faster characters (Toji/Flash/Minato) speed up, slower ones slow down. Clamped so it never
    // gets silly (a very fast dash / buff-form velocity can't blur into strobing, and a crawl can't freeze).
    else if (!fighter.attacking && !(typeof globalThis !== "undefined" && globalThis.__locoScaleOff) &&
             (this.currentAction === "walk" || this.currentAction === "run" || this.currentAction === "dash")) {
      const vx = Math.abs(fighter.vx || 0);
      if (vx > 0.2) {
        const LOCO_REF_VX = 6.75;   // ≈ average-speed (Speed ~87) walk velocity → those characters unchanged
        const mult = Math.min(1.7, Math.max(0.5, LOCO_REF_VX / vx));
        speed = Math.max(1, Math.round(speed * mult));
      }
    }

    if (this.frameTimer >= speed) {
      this.frameIndex++;
      this.frameTimer = 0;

      const total = frameData.frames || 1;

      if (this.frameIndex >= total) {
        if (frameData.loop) {
          // Loop movement and idle animations. `loopStart` (default 0) restarts the loop past a
          // one-shot buildup section so only the tail repeats (e.g. Goku Black's charge aura).
          this.frameIndex = Math.min(frameData.loopStart || 0, total - 1);
        } else if (frameData.lockLastFrame || fighter.attacking) {
          // Lock onto the final recovery frame until the combat phase ends
          this.frameIndex = total - 1;
          this.locked = true;
        } else {
          this.frameIndex = total - 1;
        }
      }
    }
  }

  _getActionDef(charKey, actionKey, skinAnim = null) {
    try {
      const def = _getAction(charKey, actionKey, skinAnim);
      if (def) return def;
    } catch (_) {}

    return { ..._FALLBACK, sheet: null };
  }

  _checkSpawn(actionDef, fighter) {
    if (!actionDef?.spawn || this._spawnFired) return;
    if (this.frameIndex < (actionDef.spawn.spawnFrame ?? 0)) return;

    this._spawnFired = true;
    fighter._pendingSpawn = {
      type: actionDef.spawn.type,
      projectileKey: actionDef.spawn.projectileKey || null,
      summonKey: actionDef.spawn.summonKey || null,
      effectKey: actionDef.spawn.effectKey || null,
      behavior: actionDef.behavior,
      origin: {
        x: fighter.x,
        y: fighter.y,
        facing: fighter.facing
      }
    };
  }

  _drawBox(ctx, x, y, w, h, fighter) {
    const flash = (fighter.colorFlash || 0) > 0;

    // MK-feel Stage 5 (Landmine 2): Toji's three stances are functionally DIFFERENT movesets that were
    // only ever telegraphed by his sprites. Now that he can render as a procedural box, tint the box per
    // stance so the three are visually distinguishable (paired with the HUD stance label in game.js).
    const STANCE_TINT = { blade: "#4aa3df", chain: "#e0a145", gun: "#8a8f98" };
    const stanceTint = fighter.weaponStance ? STANCE_TINT[fighter.weaponStance] : null;

    ctx.fillStyle = flash
      ? "#ffffff"
      : (stanceTint || fighter.color || (fighter.side === "p1" ? "#3b82f6" : "#ef4444"));

    _rrect(ctx, x, y, w, h, 12);
    ctx.fill();

    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 2;
    _rrect(ctx, x, y, w, h, 12);
    ctx.stroke();

    // Head
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h * 0.12, h * 0.11, 0, Math.PI * 2);
    ctx.fill();

    // Facing dot
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    const dotX = (fighter.facing ?? 1) >= 0 ? x + w - 14 : x + 6;
    ctx.beginPath();
    ctx.arc(dotX, y + h * 0.2, 5, 0, Math.PI * 2);
    ctx.fill();

    // Name
    if (fighter.name) {
      ctx.font = "bold 11px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(fighter.name, x + w / 2, y - 4);
    }
  }

  isFinished() {
    if (!this._actionDef) return true;
    if (this._actionDef.loop) return false;
    return this.frameIndex >= (this._actionDef.frames || 1) - 1;
  }

  isPlaying(key) {
    return this.currentAction === key;
  }

  getCurrentFrame() {
    return this.frameIndex;
  }

  getCurrentAction() {
    return this.currentAction;
  }
}

// ─────────────────────────────────────────────────────────────────
// PENDING SPAWN PROCESSOR
// Call from game.js each frame after fighter updates.
// ─────────────────────────────────────────────────────────────────
export function processPendingSpawns(fighter, context = {}) {
  if (!fighter?._pendingSpawn) return;

  const pending = fighter._pendingSpawn;
  fighter._pendingSpawn = null;

  const { spawnProjectile, spawnSummon, spawnEffect, getOpponent } = context;

  try {
    switch (pending.type) {
      case "projectile":
        if (typeof spawnProjectile === "function" && pending.projectileKey) {
          spawnProjectile(fighter, pending.projectileKey, {}, context);
        }
        break;

      case "summon":
        if (typeof spawnSummon === "function" && pending.summonKey) {
          const target =
            typeof getOpponent === "function" ? getOpponent(fighter) : null;
          spawnSummon(fighter, { summonId: pending.summonKey }, target);
        }
        break;

      case "effect":
        if (typeof spawnEffect === "function" && pending.effectKey) {
          spawnEffect(fighter, pending.effectKey, pending.origin, context);
        }
        break;
    }
  } catch (_) {}
}

// ─────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────
function _rrect(ctx, x, y, w, h, r = 10) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}


// ── SKIN REVEAL GLITCH + HOLD (render-only; never touches simulation state) ───────────────────────────────────────────────
const _SKIN_REVEAL = 100                                  // draws (~1.7 s) of the reveal glitch at a fighter's birth
const _albThemed = new WeakSet()
const _skinDraws = new WeakMap(), _skinHold = new WeakMap(), _skinGlitch = new WeakMap()
function _isSkinned(f) { return !!(f && f.skinId && f.skinId !== 'default' && !f._dnaScheme && !f._shActive) }
function _skinRevealSheet(f, action, path, raw, sheet, dim, baseDef) {
  if (!f || !sheet) return sheet
  // HOLD: the recolour helpers return null → `sheet === raw` for a frame; keep the last good copy of this path
  let hold = _skinHold.get(f); if (!hold) { hold = new Map(); _skinHold.set(f, hold) }
  if (path) { if (sheet !== raw) hold.set(path, sheet); else if ((f._benTheme || f._benAlienTheme || f._dnaScheme || isOmniSkin(f) || _albThemed.has(f)) && hold.has(path)) sheet = hold.get(path) }
  const n = (_skinDraws.get(f) || 0) + 1; _skinDraws.set(f, n)
  _skinGlitch.set(f, 0)
  if (n > _SKIN_REVEAL || !_isSkinned(f) || f._noSkinReveal) return sheet
  // the ORIGINAL look of this pose: the base character's own sheet (same frame layout), else the un-recoloured sheet
  let orig = raw
  const bd = f.animationData?.[action], bpath = bd?.sheet
  if (bpath && bpath !== path && bd.frames === dim?.frames && bd.width === dim?.width && bd.height === dim?.height) { const b = _loadSheet(bpath); if (_sheetReady(b)) orig = b }
  if (!orig || orig === sheet || !_sheetReady(orig)) return sheet
  // ORIGINAL (with a few skin flashes) → HEAVY GLITCH (fast swaps, torn, RGB split) → SKIN (a last stutter). Per draw count.
  const showOrig = n < 34 ? !(n % 11 === 0 || n % 11 === 1) : n < 78 ? ((n >> 1) % 3) !== 0 : n < 92 ? (n % 7) === 0 : false
  _skinGlitch.set(f, n < 30 ? 0.35 : n < 78 ? 1 : n < 92 ? 0.55 : 0.2)
  _skinFlash.set(f, n === 34 || n === 78 ? 1 : 0)
  return showOrig ? orig : sheet
}
const _skinFlash = new WeakMap()
let _gTint = null
function _tintFrame(img, sx, sy, sw, sh, col) {           // the current frame, flat-tinted (for the RGB split)
  if (typeof document === 'undefined') return null
  if (!_gTint) _gTint = document.createElement('canvas')
  const c = _gTint; if (c.width !== sw || c.height !== sh) { c.width = sw; c.height = sh }
  const x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, sw, sh)
  x.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh); x.globalCompositeOperation = 'source-atop'; x.fillStyle = col; x.fillRect(0, 0, sw, sh)
  return c
}
function _drawSkinGlitch(ctx, f, img, sx, sy, sw, sh, x, y, w, h) {
  const g = _skinGlitch.get(f); if (!g) return
  const n = _skinDraws.get(f) || 0, k = h / sh
  ctx.save(); ctx.filter = 'none'
  // RGB SPLIT: a cyan ghost one way, a magenta ghost the other
  const sp = Math.round((6 + (n % 5) * 3) * g)
  for (const [col, dx] of [['#00f0ff', -sp], ['#ff2bd6', sp]]) {
    const t = _tintFrame(img, sx, sy, sw, sh, col); if (!t) break
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * g
    try { ctx.drawImage(t, 0, 0, sw, sh, x + dx, y, w, h) } catch (_) {}
  }
  ctx.globalCompositeOperation = 'source-over'
  // TORN SLICES of the body, shoved hard sideways
  for (let i = 0; i < 7; i++) {
    const r = ((n * 13 + i * 29) % 17) / 17; if (r > 0.6 * g + 0.15) continue
    const y0 = Math.floor(sh * ((i + r) / 7)), hh = Math.max(2, Math.floor(sh * (0.05 + 0.08 * r)))
    const dx = (((n * 7 + i * 11) % 13) - 6) * 7 * g
    ctx.globalAlpha = 0.95
    try { ctx.drawImage(img, sx, sy + y0, sw, hh, x + dx, y + y0 * k, w, hh * k) } catch (_) {}
  }
  // scan lines + blocky static over the body
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 10; i++) {
    const ly = y + ((n * 5 + i * 23) % 100) / 100 * h
    ctx.globalAlpha = 0.5 * g; ctx.fillStyle = i % 2 ? '#22d3ee' : '#f472b6'
    ctx.fillRect(x + w * 0.15, ly, w * 0.7, 2 + (i % 3))
  }
  for (let i = 0; i < 14 * g; i++) {
    const bx = x + w * (0.2 + 0.6 * (((n * 31 + i * 17) % 97) / 97)), by = y + h * (((n * 19 + i * 41) % 89) / 89)
    ctx.globalAlpha = 0.6 * g; ctx.fillStyle = i % 3 ? '#ffffff' : '#a855f7'; ctx.fillRect(bx, by, 4 + (i % 4) * 3, 3)
  }
  // the moment it SWAPS: a white flash over the whole figure
  if (_skinFlash.get(f)) { const t = _tintFrame(img, sx, sy, sw, sh, '#ffffff'); if (t) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.9; try { ctx.drawImage(t, 0, 0, sw, sh, x, y, w, h) } catch (_) {} } }
  ctx.restore()
}
