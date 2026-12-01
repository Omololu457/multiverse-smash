// alienx.js — ALIEN X (Celestialsapien), a READY Omnitrix alien. One registry entry + one sheet + one ledger.
// Leaf module: imports only its generated art table (no engine imports, no cycles). The engine reaches it only through the
// generic, ben10-gated ready-form hooks (ben10State.benReadyForm / abilities.tickBenAlienForm / fireSpecial / fireUltimate —
// see docs/ben10/ADD_ALIEN.md), which hand it an `api` with the shared primitives.
// All simulation state lives in fighter.omnitrix.formState (plain data, GAME_STATE); render-only effects never write it.
// No randomness in the simulation.
import { ALIENX_ANIM, ALIENX_GEOM } from "./alienxAssets.js"
import { benAlienDefenseMult } from "./benAlienBalance.js"   // global READY-alien toughness buff
import { flightTakeoff, isFlying, FLIGHT_PHASE, flightKnockedDown } from "./flight.js"
export { ALIENX_ANIM, ALIENX_GEOM }

// axVoice = the Stance frame held during a 20f voice switch; flight poses (sprite.js maps the flight controller's pose to
// fly / flyHover / flyCruise / …) all = the Dash frame (axFly). Render aliases only; no new art.
const A0 = ALIENX_ANIM
const ANIM = { ...A0, axVoice: A0.guard, fly: A0.axFly, flyHover: A0.axFly, flyCruise: A0.axFly, flyRise: A0.axFly, flyDive: A0.axFly }
// Pre-mod frame data (startup / damage / on-block advantage); blockstun derives the advantage.
const normal = (damage, startup, active, recovery, advantage, extra = {}) => ({
  damage, startup, active, recovery, blockstun: active + recovery + advantage,
  hitstun: 18, knockbackX: 3, knockbackY: -2, frameExact: true, ...extra })

// DELIBERATION IS COSTLY: Omnitrix Power drains ×1.5 while Alien X is active (~13 s from full; base 5/s → 7.5/s).
// 2026-11-30 owner "buff him as much as you can": the drain is now a DISCOUNT (×0.6) — Alien X stays out far longer.
export const AX_DRAIN_MULT = 0.6
// THREE VOICES (stance, GAME_STATE): Block + Light taps cycle Ben → Bellicus → Serena → Ben. 20f switch (Stance frame),
// 120f cooldown, refused in hitstun, during his own active frames and during the ultimate. Resets to Ben on swap / revert /
// KO / rematch (fresh formState) and after the ultimate.
//   BEN      balanced: base values; the only voice whose Decree hits build Void pips.
//   BELLICUS aggression: damage +20%, defense −15%, Decree startup +2f.
//   SERENA   restraint: defense +20%, damage −15%, guard drains 40% slower (block chip ×0.6), Decree Power −3 (min 6).
export const AX_VOICES = ["ben", "bellicus", "serena"]
export const AX_VOICE = { SWITCH: 20, COOLDOWN: 120, SWALLOW: 10,
  // 2026-11-30 max buff: no voice has a downside any more — Bellicus is pure offense, Serena pure defense, Ben both.
  ben:      { dmg: 1.10, def: 1.10, startup: 0, cost: 0, chip: 0.8, label: "BEN" },
  bellicus: { dmg: 1.40, def: 1.00, startup: -2, cost: 0, chip: 1.0, label: "BELLICUS" },
  serena:   { dmg: 1.00, def: 1.45, startup: 0, cost: -3, chip: 0.4, label: "SERENA" } }
export const AX_MIN_DECREE_COST = 4
// WHO is inside the Celestialsapien (2026-11-30, owner: "give albedo the same god powers … but instead of the same personalities
// give him two other personalities like parallels to Bellicus and Serena"). Presentation only — the stance keys / numbers above
// are shared, so Ben's and Albedo's Alien X stay an exact gameplay mirror:
//   Ben:    BEN    · BELLICUS (aggression)          · SERENA (compassion / restraint)
//   Albedo: ALBEDO · VINDICUS (spite and vengeance) · GLACIA (cold, calculating detachment)
export const AX_PERSONAS = {
  ben:    { ben: { label: "BEN",    col: "#7dff6a" },
            bellicus: { label: "BELLICUS", col: "#f87171", tint: "#ef4444", bolt: "#f87171" },
            serena:   { label: "SERENA",   col: "#93c5fd", tint: "#3b82f6" } },
  albedo: { ben: { label: "ALBEDO", col: "#ff5a5a" },
            bellicus: { label: "VINDICUS", col: "#fb923c", tint: "#b91c1c", bolt: "#fb923c" },
            serena:   { label: "GLACIA",   col: "#a5f3fc", tint: "#94a3b8" } } }
export const personaOf = (f, voice) => (AX_PERSONAS[(f?.rosterKey || "").toLowerCase() === "albedo" ? "albedo" : "ben"])[voice || "ben"]
// VOID → UNMADE (status on the OPPONENT, owned by this form's GAME_STATE — swap / revert / KO clear it). Clean hits from
// Nullify, Gravity and Void Grasp add ONE pip per cast (however many ticks hit), max 3, Ben voice only; none from blocks,
// FX or Starfall Dash. Pips expire 240f after the last. 3 pips → UNMADE (pips consumed): for 300f the opponent's NEXT
// special is negated (startup plays, Power spent, no hitbox / projectile — abilities.triggerSpecial negate hook).
// Consumed on use or when the 300f expire; no refresh while active; 420f immunity after.
export const AX_VOID = { MAX: 3, EXPIRE: 420, UNMADE: 480, IMMUNE: 240 }   // 2026-11-30: pips from EVERY voice, longer Unmade, shorter immunity
// FLIGHT (flight.js profile "alienx"): hold Jump in the air (≥ 8f) to hover-fly; max 120f per airtime, cruise 4.0, high
// drag, never above the jump apex + 140 px, knocked out of the sky (40f grounded lock) by a hard hit, never refills jumps.
export const AX_FLIGHT = { MAX: 300, CAP: 240, HOLD: 6 }   // 2026-11-30: 120 → 300f, cap 140 → 240 px
// DECREES (the five specials; pre-mod; startup / damage / on-block). Slow, committed, non-cancellable on whiff. Bellicus
// adds +2f to every Decree startup (decreeStartup); Serena takes 3 off every Decree Power cost, min 6 (decreeCost). The
// ultimate is not a Decree for these voice rules (its cost / timing are fixed).
export const AX_COST = { nullify: 8, gravity: 10, rewind: 14, grasp: 9, starfall: 7, ultimate: 50, judgment: 12, supernova: 12, meteor: 10, blink: 8, volley: 9 }   // 2026-11-30 −30–40 %
// CELESTIAL JUDGMENT (2026-11-23, grounded ↑ + P): a pillar of starlight TRACKS the opponent for TRACK f, locks, then crashes
// down at LAND — a launcher, +1 Void pip. SUPERNOVA (air ↑ / ← + P): he goes nova — a radial star burst (R) around him after
// STARTUP, knocks away, +1 pip; cooldown CD.
export const AX_JUDGMENT = { TRACK: 14, LAND: 20, ACTIVE: 5, RECOVERY: 14, W: 130, H: 340, DMG: 125, ON_BLOCK: -4 }
export const AX_SUPERNOVA = { STARTUP: 9, ACTIVE: 6, RECOVERY: 12, R: 185, DMG: 115, CD: 150 }
export const AX_NULLIFY = { STARTUP: 16, ACTIVE: 8, RECOVERY: 14, DIST: 220, R: 90, DMG: 70, ON_BLOCK: -6 }
export const AX_GRAVITY = { STARTUP: 20, GAP: 6, RECOVERY: 16, R: 85, DMG1: 35, DMG2: 45, AIR: 90, PIN: 45, ON_BLOCK: -8, SLAM_VY: 16, BOUNCE_VY: -10, BOUNCE_WAIT: 45 }
export const AX_REWIND = { BACK: 60, HEAL: 120, RECOVERY: 20, COOLDOWN: 480 }
export const AX_GRASP = { STARTUP: 10, RANGE: 150, WHIFF: 20, TICKS: [8, 16, 24], TICK: 26, HOLD: 30, THROW: 200, CARRY: 12, RECOVERY: 12, DASH_WINDOW: 14 }
export const AX_STARFALL = { STARTUP: 3, DIST: 320, FRAMES: 18, DMG: 80, LAND: 6 }
// ABSOLUTE DECREE: grab-style opener 40 → starfield + float casting Circle f1–12 → 3 rings × 25 → Big Bang 135 (250 raw)
export const AX_ULT = { OPENER_AT: 12, OPENER: 55, WHIFF: 40, RISE: 18, FLOAT: 70, RINGS_AT: [40, 56, 72], RING: 50, BANG_AT: 96, BANG: 240, END: 116, LOCKOUT: 60 }   // 2026-11-23 rings 25→35, Bang 135→170; 2026-11-30 opener 40→55, rings 35→50, Bang 170→240 (445 raw), 50 Power, 60f lockout
// ── 2026-11-30 NEW DECREES + PASSIVES (owner: "add more stuff for alien x like moves … buff him as much as you can") ──
// METEOR DECREE (air ↓ + P): hangs, then crashes straight down as a falling star (DIVE hit), and the landing sends a
// SHOCKWAVE both ways (launcher, +1 Void pip). Once per airtime (its own flag — Starfall stays available).
export const AX_METEOR = { STARTUP: 6, VY: 24, MAXF: 40, DIVE: 55, SHOCK: 95, SHOCK_W: 380, SHOCK_H: 120, LAND: 14 }
// REALITY BLINK (grounded ←← + P): he steps out of reality and reappears BEHIND the opponent (invulnerable through the
// blink), facing them, and strikes. +1 Void pip. Cooldown CD.
export const AX_BLINK = { OUT: 6, STRIKE: 4, ACTIVE: 4, RECOVERY: 12, DMG: 75, BEHIND: 70, CD: 90 }
// STAR VOLLEY (air ← + P): a fan of 3 star bolts forward-down — Alien X finally has a zoning tool. +1 pip per cast.
export const AX_VOLLEY = { STARTUP: 6, RECOVERY: 14, N: 3, DMG: 34, SPEED: 15, LIFE: 70 }
// CELESTIAL REGENERATION (passive): after REGEN_WAIT f without taking damage, +1 HP every REGEN_EVERY f.
// COSMIC ARMOR (passive): his heavy + launcher normals have super armor.
// ASCENDANCE (after a landed Absolute Decree): ASCEND f of ×ASCEND_DMG damage / ×ASCEND_DEF defense.
// ── 2026-11-30 GOD POWERS (owner: "give him god powers … changing maps to space or the middle of the ocean, the 3
// personalities, changing the characters, controlling the opponent"). All on the ULTIMATE button + the held direction
// (no chords; ↓ + U stays the DNA scan):
//   U            Absolute Decree (the cinematic ultimate)
//   ↑ + U        COUNCIL OF THREE — Bellicus and Serena (Albedo: Vindicus and Glacia, AX_PERSONAS) step out of him as giant star-silhouettes for DUR f: Bellicus fires a
//                star bolt at the foe every FIRE f, Serena heals him and deletes one foe projectile near him every WARD f.
//   ← + U        REALITY REWRITE — rewrites the map: SPACE (low gravity for everyone, floaty juggles) ↔ the middle of the
//                OCEAN (the foe wades: ×SLOW movement, sinks slowly; Alien X floats unaffected). Alternates each cast.
//   → + U        REWRITE BEING — rewrites the foe: shrunk to ×SCALE size, ×SLOW movement, deals ×DEALT damage to him, takes
//                ×TAKEN from him.
//   →→ + U       PUPPET DECREE — mind control: for DUR f the foe cannot attack, block, Special or Ultimate, and YOUR
//                left / right / jump move THEM (Alien X stays still, channeling — you can still attack). A hit on him ends it.
export const AX_GOD = {
  CAST: 22, ULT_LOCK: 30, DECREE_LOCK: 480,   // the engine's universal 1200f ultimate lockout is capped: god powers use their own cooldowns
  council: { cost: 30, DUR: 600, CD: 900, FIRE: 45, BOLT: 30, BOLT_SPEED: 13, HEAL_EVERY: 5, WARD: 90, WARD_R: 220, DEF: 1.25 },
  // REALITY REWRITE: 10 s; the foe SUFFOCATES in space / is CRUSHED by the deep-ocean pressure — loud, but low damage (1 raw every 20f — ~90 real damage over 10 s)
  reality: { cost: 25, DUR: 600, CD: 420, LOWG: 0.42, SLOW: 0.6, SINK: 4, TICK: 1, EVERY: 20 },
  rewrite: { cost: 30, DUR: 480, CD: 900, SCALE: 0.55, SLOW: 0.7, DEALT: 0.5, TAKEN: 1.3 },
  puppet:  { cost: 40, DUR: 180, CD: 900, WALK: 5.5, HOP: -14 },
  // 2026-11-30 round 2 (owner: "switching the other person's character … Superman walks up, grabs them, snaps … half the map")
  recast:  { cost: 35, DUR: 600, CD: 900 },                                     // ←← + U: the foe becomes a RANDOM fighter for 10 s
  hand:    { cost: 35, CD: 600, WALK: 4.2, WALK_MAX: 150, REACH: 90, SLOW: 0.45, HOLD_AT: [24, 48, 78], SNAP: [16, 16, 40], LIFT: 46, END: 96 },   // air + U
  split:   { cost: 25, DUR: 600, CD: 600, EVERY: 40 },                          // air ↑ + U: half the stage is space, half the ocean
}
export const AX_PASSIVE = { REGEN_WAIT: 90, REGEN_EVERY: 8, ASCEND: 720, ASCEND_DMG: 1.30, ASCEND_DEF: 1.30 }

export const ALIENX = {
  id: "alienx", poolKey: "alienx", displayName: "Alien X", slot: 8,
  status: "ready", sheetPath: "./ben10_alienx_ready_idle_uniform.png",
  ledgerPath: "docs/ben10/aliens/alienx/SPRITE_LEDGER.md",
  mods: { speed: 1.05, damage: 1.35, defense: 1.40, weight: 1.60 },   // 2026-11-30 max buff (was 0.80 / 1.20 / 1.25 / 1.40)
  movement: "flight", maxJumps: 2,              // the shared double jump; flight never refills it
  flightProfile: "alienx",                      // flight.js FLIGHT_PROFILES.alienx (per-alien flight profile hook)
  drainMult: AX_DRAIN_MULT,                     // per-alien Power drain multiplier hook (fighters.updateTransformDevice)
  moves: { jab: "Jab", heavy: "Heavy", low: "Low", launcher: "Launcher", air: "Air",
    special1: "Nullify", special2: "Gravity", special3: "Rewind", special4: "Void Grasp", special5: "Starfall Dash", special6: "Celestial Judgment", special7: "Supernova",
    special8: "Meteor Decree", special9: "Reality Blink", special10: "Star Volley",
    ultimate: "Absolute Decree" },
  basic_attacks: {
    // 2026-11-30 max buff: harder + faster; heavy / launcher carry COSMIC ARMOR (super armor)
    light:  normal(30, 5, 3, 10, 2),                                                      // Attacks f1
    heavy:  normal(85, 13, 5, 20, -3, { knockbackX: 9, rangeX: 210, superArmor: true }),   // Attacks f2-4, 210 px
    down:   normal(42, 7, 3, 13, -1, { hitLevel: "low" }),                                 // Attacks f5-6, hits low
    up:     normal(72, 11, 5, 22, -5, { launcher: true, launchVy: -16, selfVy: 0, superArmor: true }),   // Attacks f8-9
    air:    normal(48, 7, 4, 10, 3)                                                        // Attacks f10
  },
  anim: ANIM,
  phasing: f => !!axState(f)?.puppet,   // the PUPPET walks straight through him
  onApply, onClear, tick, moveFrames, damageTaken, damageDealt, negateSpecial, onContact, fireSpecial, fireUltimate,
  drawHud: drawAlienXHud, drawFx: drawAlienXFx, drawUnder: drawAlienXUnder
}

// ── state ─────────────────────────────────────────────────────────────────────────────────────────────────
export function freshAlienXState() {
  return { kind: "alienx", t: 0, castId: 0, baseDmg: 1.0,
    voice: "ben", switchT: 0, voiceCd: 0, prevBL: false, swallowL: 0, switches: 0, ult: null,
    airborne: false, apexY: null, capY: null, jumpHeld: 0, flightUsed: 0, flights: 0,
    hist: [], histI: 0, rewindCd: 0, fwdPrev: false, fwdTapT: -999, dashTapT: -999, starUsed: false,
    nullify: null, gravity: null, bounce: null, grasp: null, star: null, judge: null, nova: null, novaCd: 0, lastUltRaw: 0,
    meteor: null, meteorUsed: false, blink: null, blinkCd: 0, volley: null, bwdPrev: false, bwdTapT: -999, backTapT: -999,
    lastHp: null, calmT: 0, ascendT: 0,
    held: { l: false, r: false, u: false, d: false }, floorY: null,
    recast: null, recastCd: 0, hand: null, handCd: 0, split: null, splitCd: 0, ultCap: 0, godAt: null, council: null, councilCd: 0, realm: null, realmNext: "space", realmCd: 0, rewrite: null, rewriteCd: 0, puppet: null, puppetCd: 0, gods: 0,
    stats: { nullified: 0, rewinds: 0, healed: 0, grasps: 0, techs: 0, starfalls: 0, meteors: 0, blinks: 0, volleys: 0, regen: 0 },
    void: { pips: 0, pipT: 0, lastPipCast: -1, unmadeT: 0, immune: 0, unmades: 0, negated: 0, negatedAt: -999 } }
}
export const axState = f => (f?.omnitrix?.formState?.kind === "alienx" && f.transformed && f.activeAlien === "alienx") ? f.omnitrix.formState : null

function onApply(f) {
  if (!f.omnitrix) return
  f.omnitrix.formState = freshAlienXState()
  f.omnitrix.formState.baseDmg = f.damageMultiplier ?? ALIENX.mods.damage   // mods.damage × Vow (set by applyAlien)
  f._alienFlightProfile = ALIENX.flightProfile; f._flightCtl = null           // cleared by clearBenFormState
}

// ── per-frame tick (GAME_STATE only; called once per fighter per frame by abilities.tickBenAlienForm) ─────
function tick(f, input, ctx, api) {
  const s = axState(f); if (!s) return
  s.t++
  tickVoice(f, s, input || {})
  applyVoiceMods(f, s)
  tickVoid(s)
  tickFlight(f, s, input || {})
  const opp = api && api.getOpponent ? api.getOpponent(f) : null
  if (f.onGround || f.grounded) { s.starUsed = false; if (!s.meteor) s.meteorUsed = false }   // Starfall / Meteor: once per airtime
  tickPassives(f, s)
  { const i = input || {}; s.held.l = !!i.left; s.held.r = !!i.right; s.held.u = !!(i.up || i.jump); s.held.d = !!i.down
    if (f.onGround || f.grounded) s.floorY = f.y + (f.h || 110) }
  if (s.rewindCd > 0) s.rewindCd--
  tickDashTap(f, s, input || {})
  tickNullify(f, s, api, opp)
  tickGravity(f, s, api, opp)
  tickGrasp(f, s, api, opp)
  tickStarfall(f, s, api)
  tickJudgment(f, s, api, opp)
  tickSupernova(f, s, api)
  tickMeteor(f, s, api)
  tickBlink(f, s, api, opp)
  tickVolley(f, s, api)
  tickUlt(f, s, opp, api)
  tickGod(f, s, api, opp, input || {}, ctx)
  recordHistory(f, s)
}

// ── FLIGHT ────────────────────────────────────────────────────────────────────────────────────────────────
function tickFlight(f, s, input) {
  const c = f._flightCtl, flying = !!c && isFlying(f), grounded = !!(f.onGround || f.grounded)
  const jump = !!(input.jump || input.up)
  s.jumpHeld = jump ? s.jumpHeld + 1 : 0
  if (grounded) { s.airborne = false; s.apexY = null; s.capY = null; s.flightUsed = 0 }
  else { s.airborne = true; if (!flying) s.apexY = s.apexY == null ? f.y : Math.min(s.apexY, f.y) }
  if (flying) {
    s.flightUsed++
    if ((f.hitstun || 0) > 0) { flightKnockedDown(f); return }                     // hard hit → drop + 40f grounded lock
    if (!jump || s.flightUsed >= AX_FLIGHT.MAX || s.ult || s.switchT > 0) { c.phase = FLIGHT_PHASE.GROUNDED; c.wantDescend = false; return }
    if (s.capY != null && f.y < s.capY) { f.y = s.capY; if ((f.vy || 0) < 0) f.vy = 0 }   // never above apex + 140
    if (!f.attacking && !(f._spriteCastTimer > 0 && f._spriteCastMove !== "axFly")) { f._spriteCastMove = "axFly"; f._spriteCastTimer = 2 }
    return
  }
  if (s.puppet) return                                                              // Jump drives the puppet
  if (grounded || !jump || s.jumpHeld < AX_FLIGHT.HOLD || s.flightUsed >= AX_FLIGHT.MAX || f.attacking ||
      (f.hitstun || 0) > 0 || s.ult || s.switchT > 0) return
  const jc = f.jumpCount
  if (flightTakeoff(f)) {
    f.jumpCount = jc                                                                // flight never refills jumps
    s.capY = (s.apexY ?? f.y) - AX_FLIGHT.CAP; s.flights++
  }
}

// ── THREE VOICES ──────────────────────────────────────────────────────────────────────────────────────────
export function inOwnActiveFrames(f) {
  const a = f.attacking && f.currentAttack
  if (!a) return false
  const el = (a.total || 0) - (a.timer || 0)
  return el >= (a.activeStart || 0) && el <= (a.activeEnd ?? a.activeStart ?? 0)
}
export const voiceOf = s => AX_VOICE[(s && s.voice) || "ben"]
export function canSwitchVoice(f, s) {
  return !!s && s.switchT <= 0 && s.voiceCd <= 0 && !((f.hitstun || 0) > 0) && !inOwnActiveFrames(f) && !s.ult
}
export function cycleVoice(f, s) {
  if (!canSwitchVoice(f, s)) return false
  s.voice = AX_VOICES[(AX_VOICES.indexOf(s.voice) + 1) % AX_VOICES.length]
  s.switchT = AX_VOICE.SWITCH; s.voiceCd = AX_VOICE.COOLDOWN; s.switches++
  f.attacking = false; f.currentAttack = null; f.currentMove = null
  f.attackCooldown = Math.max(f.attackCooldown || 0, AX_VOICE.SWITCH); f.vx = 0
  f._spriteCastMove = "axVoice"; f._spriteCastTimer = AX_VOICE.SWITCH
  f.colorFlash = Math.max(f.colorFlash || 0, 8)
  return true
}
export function resetVoice(s) { if (s) { s.voice = "ben"; s.switchT = 0 } }
// Block + Light (raw held buttons, edge on Light while Block is held). The Light press is swallowed: the jab is refused
// (moveFrames) while Block is held and until Light has been released for one input-buffer window (10f).
function tickVoice(f, s, input) {
  if (s.switchT > 0) { s.switchT--; f.vx = 0 }
  if (s.voiceCd > 0) s.voiceCd--
  const bl = !!(input.block && input.light)
  if (bl && !s.prevBL) cycleVoice(f, s)
  s.prevBL = bl
  if (input.light && (input.block || s.swallowL > 0)) s.swallowL = AX_VOICE.SWALLOW
  else if (s.swallowL > 0) s.swallowL--
}
// stance modifiers: damage / defense multipliers re-derived every frame from the form's base (mods × Vow)
function applyVoiceMods(f, s) {
  const v = voiceOf(s)
  const asc = s.ascendT > 0
  f.damageMultiplier = s.baseDmg * v.dmg * (asc ? AX_PASSIVE.ASCEND_DMG : 1)
  f.defenseMultiplier = benAlienDefenseMult(ALIENX.mods, "alienx") * v.def * (asc ? AX_PASSIVE.ASCEND_DEF : 1) * (s.council ? AX_GOD.council.DEF : 1)
}
// Decree timing / cost under the current voice (Bellicus +2f startup; Serena −3 Power, min 6)
export const decreeStartup = (s, base) => base + voiceOf(s).startup
export const decreeCost = (s, base) => voiceOf(s).cost ? Math.max(AX_MIN_DECREE_COST, base + voiceOf(s).cost) : base
// moveFrames hook (combat.startMove): refuse the jab while a Block + Light voice tap is being swallowed / Block is held.
function moveFrames(f, key, md) {
  const s = axState(f); if (!s) return md
  if (key === "light" && (s.swallowL > 0 || f.isBlocking)) return false
  if (s.switchT > 0) return false                                         // the 20f switch is committed
  return md
}
// damageTaken hook (combat.applyScaledDamage): Serena's guard drains 40% slower = block chip ×0.6.
function damageTaken(f, raw, opts) {
  const s = axState(f); if (!s) return raw
  if (s.rewrite && opts && opts.attacker && opts.attacker !== f) raw *= AX_GOD.rewrite.DEALT       // REWRITE BEING: the shrunk foe
  if (opts && opts.source === "block-chip") return raw * voiceOf(s).chip
  return raw
}
// damageDealt hook (ben10State.benAlienDamageMods): the REWRITTEN foe takes ×1.3 from him.
function damageDealt(f, target, raw) {
  const s = axState(f); if (!s || !s.rewrite || !target || target === f) return raw
  return raw * AX_GOD.rewrite.TAKEN
}

// ── VOID → UNMADE ─────────────────────────────────────────────────────────────────────────────────────────
function tickVoid(s) {
  const v = s.void
  if (v.pips > 0 && --v.pipT <= 0) { v.pips = 0; v.pipT = 0 }
  if (v.unmadeT > 0) { if (--v.unmadeT <= 0) { v.unmadeT = 0; v.immune = AX_VOID.IMMUNE } }
  else if (v.immune > 0) v.immune--
}
// one pip per CAST (a cast id), Ben voice only, never while Unmade is active or the opponent is immune
export function addVoid(s, cast) {
  const v = s.void
  if (cast == null || cast === v.lastPipCast) return false
  if (v.unmadeT > 0 || v.immune > 0) return false
  v.lastPipCast = cast
  v.pips = Math.min(AX_VOID.MAX, v.pips + 1); v.pipT = AX_VOID.EXPIRE
  if (v.pips >= AX_VOID.MAX) { v.pips = 0; v.pipT = 0; v.unmadeT = AX_VOID.UNMADE; v.unmades++ }
  return true
}
// negateSpecial hook (abilities.triggerSpecial, asked for the fighter pressing Special): true while UNMADE is active on
// that opponent; commit = consume it (→ 420f immunity). It never changes input polling or the simulation clock.
function negateSpecial(f, target, commit) {
  const s = axState(f); if (!s || !target || target === f) return false
  const v = s.void
  if (!(v.unmadeT > 0)) return false
  if (commit) { v.unmadeT = 0; v.immune = AX_VOID.IMMUNE; v.negated++; v.negatedAt = s.t }
  return true
}

// ── DECREES ───────────────────────────────────────────────────────────────────────────────────────────────
//   ↓↘→ + P  Nullify (air: Starfall Dash)   ↓↙← + P  Gravity   ←↙↓ + P  Rewind   →→ + P  Void Grasp
// (the direction held the frame Special is pressed — the shared alien motion inputs — plus a frame-counted →→ tap)
const cx = o => o.x + (o.w || 60) / 2
function fireSpecial(f, ctx, api) {
  const s = axState(f); if (!s) return false
  const dir = f._specialHeldDir || null
  if (!(f.onGround || f.grounded)) {
    if (dir === "D") return castMeteor(f, s, api) || castStarfall(f, s, api)          // air ↓ + P: Meteor Decree (Starfall if spent)
    if (dir === "B") return castVolley(f, s, api) || castSupernova(f, s, api)         // air ← + P: Star Volley
    if (dir === "U") return castSupernova(f, s, api)
    return castStarfall(f, s, api)
  }
  if (dir === "B" && s.t - s.backTapT <= AX_GRASP.DASH_WINDOW) return castBlink(f, s, api)   // ←← + P: Reality Blink
  if (dir === "U") return castJudgment(f, s, api)
  if (dir === "B") return castGravity(f, s, api)
  if (dir === "D") return castRewind(f, s, api, ctx)
  if (dir === "F" && s.t - s.dashTapT <= AX_GRASP.DASH_WINDOW) return castGrasp(f, s, api)
  return castNullify(f, s, api)
}
// →→ : two FORWARD press edges within 14f, neither with Down held (↓↘→ holds Forward from ↘, so it never makes a 2nd edge)
function tickDashTap(f, s, input) {
  const face = f.facing || 1, fwd = face > 0 ? !!input.right : !!input.left
  if (fwd && !s.fwdPrev && !input.down) {
    if (s.t - s.fwdTapT <= AX_GRASP.DASH_WINDOW) s.dashTapT = s.t
    s.fwdTapT = s.t
  }
  s.fwdPrev = fwd
  const bwd = face > 0 ? !!input.left : !!input.right                       // ←← (Reality Blink), same rule mirrored
  if (bwd && !s.bwdPrev && !input.down) {
    if (s.t - s.bwdTapT <= AX_GRASP.DASH_WINDOW) s.backTapT = s.t
    s.bwdTapT = s.t
  }
  s.bwdPrev = bwd
}
function canAct(f, s) {
  return f.transformed && f.activeAlien === "alienx" && !f.attacking && !((f.attackCooldown || 0) > 0) && !((f.hitstun || 0) > 0) &&
    !((f.blockstun || 0) > 0) && !(f._benPowerCommit > 0) && !s.ult && !(s.switchT > 0) && !s.grasp && !s.star && !s.meteor && !s.blink
}
function beginCast(f, s, api, pose, cost, total, { commit = true } = {}) {
  if (!canAct(f, s)) return false
  if (!api.spendEnergy(f, cost)) return false
  f.isCharging = false
  f._benActionEpoch = (f._benActionEpoch || 0) + 1
  f._spriteCastMove = pose; f._spriteCastTimer = total
  f.attackCooldown = total; if (commit) { f._benPowerCommit = total; f.vx = 0 }
  s.castId++
  return true
}
// a stationary rectangular hitbox (a "ring" / grab box) riding the shared projectile pipeline; vx carries the facing
// (knockback direction) at a negligible speed
const hitbox = (f, api, name, face, md) => api.spawnProjectile(f, name, { speed: 0, vx: face * 0.01, vy: 0, rectHitbox: true, isSpecial: true, ...md }, {})

// NULLIFY — ring 220 px ahead (24f startup): deletes ONE opponent projectile inside it; 40 if the opponent is inside
function castNullify(f, s, api) {
  const st = decreeStartup(s, AX_NULLIFY.STARTUP), total = st + AX_NULLIFY.ACTIVE + AX_NULLIFY.RECOVERY
  if (!beginCast(f, s, api, "axCast", decreeCost(s, AX_COST.nullify), total)) return false
  const face = f.facing || 1
  s.nullify = { t: 0, st, x: cx(f) + face * AX_NULLIFY.DIST, y: f.y + f.h * 0.5, face, cast: s.castId, deleted: false }
  api.scheduleBenSpawn(f, st, () => hitbox(f, api, "ax_nullify", face, { damage: AX_NULLIFY.DMG, spawnX: s.nullify ? s.nullify.x : cx(f) + face * AX_NULLIFY.DIST,
    spawnY: f.y + f.h * 0.5, w: AX_NULLIFY.R * 2, h: 150, lifetime: AX_NULLIFY.ACTIVE, hitstun: 22, blockstun: Math.max(1, (total - st + 1) + AX_NULLIFY.ON_BLOCK),
    knockbackX: 5, knockbackY: -3, alien: { ax: "nullify", pip: true, cast: s.castId } }))
  return true
}
function tickNullify(f, s, api, opp) {
  const n = s.nullify; if (!n) return
  n.t++
  if (n.t >= n.st && n.t < n.st + AX_NULLIFY.ACTIVE && !n.deleted && opp) {
    const live = api.activeProjectiles()                                  // ownership-aware: only the opponent's, one piece
    for (let i = 0; i < live.length; i++) {
      const p = live[i]
      if (p.owner !== opp || p.visualOnly) continue
      const pr = Math.max(p.radius || 0, (p.w || 0) / 2, (p.h || 0) / 2)
      if (Math.hypot((p.x || 0) - n.x, (p.y || 0) - n.y) <= AX_NULLIFY.R + pr) { live.splice(i, 1); n.deleted = true; s.stats.nullified++; break }
    }
  }
  if (n.t >= n.st + AX_NULLIFY.ACTIVE + 8) s.nullify = null
}

// GRAVITY — ring where the opponent stood AT CAST (no tracking), 28f; grounded 2 hits + 30f pin, airborne slam + bounce
function castGravity(f, s, api) {
  const opp = api.getOpponent(f); if (!opp) return false
  const st = decreeStartup(s, AX_GRAVITY.STARTUP), total = st + AX_GRAVITY.GAP + AX_GRAVITY.RECOVERY
  if (!beginCast(f, s, api, "axCast", decreeCost(s, AX_COST.gravity), total)) return false
  s.gravity = { t: 0, st, total, x: cx(opp), y: opp.y + opp.h * 0.5, face: f.facing || 1, cast: s.castId, air: null }
  return true
}
function tickGravity(f, s, api, opp) {
  const g = s.gravity
  if (g) {
    g.t++
    const blk = at => Math.max(1, (g.total - at + 1) + AX_GRAVITY.ON_BLOCK)   // the hit frame counts for both sides
    const box = { spawnX: g.x, spawnY: g.y, w: AX_GRAVITY.R * 2, h: 170, lifetime: 2 }
    if (g.t === g.st) {
      g.air = !!opp && !(opp.onGround || opp.grounded)                      // decided at the active frame, at the cast-time spot
      if (g.air) hitbox(f, api, "ax_gravity", g.face, { ...box, damage: AX_GRAVITY.AIR, hitstun: 34, blockstun: blk(g.st),
        knockbackX: 1, knockbackY: AX_GRAVITY.SLAM_VY, alien: { ax: "gravAir", pip: true, cast: g.cast } })
      else hitbox(f, api, "ax_gravity", g.face, { ...box, damage: AX_GRAVITY.DMG1, hitstun: 16, blockstun: 10, noHitstop: true,
        knockbackX: 0.5, knockbackY: 0, alien: { ax: "grav1", pip: true, cast: g.cast } })
    }
    if (!g.air && g.t === g.st + AX_GRAVITY.GAP) hitbox(f, api, "ax_gravity", g.face, { ...box, damage: AX_GRAVITY.DMG2, hitstun: 22,
      blockstun: blk(g.st + AX_GRAVITY.GAP), knockbackX: 1, knockbackY: 0, alien: { ax: "grav2", pip: true, cast: g.cast } })
    if (g.t >= g.total) s.gravity = null
  }
  const b = s.bounce                                                       // air slam → one ground bounce
  if (b && opp) {
    b.t++
    if (b.t > 2 && (opp.onGround || opp.grounded)) {
      opp.vy = AX_GRAVITY.BOUNCE_VY; opp.onGround = false; opp.grounded = false
      opp.hitstun = Math.max(opp.hitstun || 0, 26); s.bounce = null
    } else if (b.t > AX_GRAVITY.BOUNCE_WAIT) s.bounce = null
  }
}

// REWIND — back to where he stood 60f ago (stage-clamped) + heal HP lost in those 60f (≤ 40, never above the 60f-ago value)
function recordHistory(f, s) {
  const e = [f.x, f.y, f.health, (f.onGround || f.grounded) ? 1 : 0]
  if (s.hist.length < AX_REWIND.BACK) s.hist.push(e)
  else { s.hist[s.histI] = e; s.histI = (s.histI + 1) % AX_REWIND.BACK }
}
export const rewindSnapshot = s => !s || !s.hist.length ? null : (s.hist.length < AX_REWIND.BACK ? s.hist[0] : s.hist[s.histI])
function castRewind(f, s, api, ctx) {
  if (s.rewindCd > 0) return false
  const snap = rewindSnapshot(s); if (!snap) return false
  const total = AX_REWIND.RECOVERY
  if (!beginCast(f, s, api, "axRewind", decreeCost(s, AX_COST.rewind), total)) return false
  const lo = ctx?.stageLeft ?? 0, hi = (ctx?.stageWidth ?? ctx?.worldWidth ?? Infinity) - (f.w || 60)
  f.x = Math.max(lo, Math.min(hi, snap[0])); f.y = snap[1]; f.vx = 0; f.vy = 0
  f.onGround = f.grounded = !!snap[3]
  const heal = Math.max(0, Math.min(AX_REWIND.HEAL, snap[2] - f.health))
  f.health = Math.min(f.maxHealth || Infinity, f.health + heal)
  s.rewindCd = AX_REWIND.COOLDOWN; s.stats.rewinds++; s.stats.healed += heal
  if (f._flightCtl) f._flightCtl.phase = FLIGHT_PHASE.GROUNDED
  return true
}

// VOID GRASP — command grab: 16f startup, 120 px, 28f whiff recovery; 3 × 15, throw 200 px, +1 pip; standard throw-escape
function castGrasp(f, s, api) {
  const st = decreeStartup(s, AX_GRASP.STARTUP)
  if (!beginCast(f, s, api, "axGrasp", decreeCost(s, AX_COST.grasp), st + AX_GRASP.WHIFF)) return false
  s.grasp = { t: 0, st, phase: "startup", cast: s.castId, face: f.facing || 1, scale: 1, x0: 0, y0: 0 }
  return true
}
export function graspReaches(f, opp) {
  const face = f.facing || 1, d = (cx(opp) - cx(f)) * face
  return d >= -10 && d <= AX_GRASP.RANGE && (f.onGround || f.grounded) && (opp.onGround || opp.grounded) &&
    !opp.eliminated && !opp.knockdownState && !opp.isGrabbed && !((opp.invulnTimer || 0) > 0)
}
function tickGrasp(f, s, api, opp) {
  const g = s.grasp; if (!g) return
  g.t++
  if (g.phase === "startup") {
    if ((f.hitstun || 0) > 0) { s.grasp = null; return }                  // stuffed
    if (g.t < g.st) return
    if (!opp || !graspReaches(f, opp)) { g.phase = "whiff"; return }
    if (!((opp.hitstun || 0) > 0 || (opp.blockstun || 0) > 0) && (opp.grabInputBuffer || 0) > 0) {   // throw tech (combat.resolveGrab rule)
      f.vx = -g.face * 3; opp.vx = g.face * 3; opp.attackCooldown = Math.max(opp.attackCooldown || 0, 18)
      s.stats.techs++; g.phase = "whiff"; return
    }
    g.phase = "hold"; g.t = 0; g.scale = api.getComboScale ? api.getComboScale(f) : 1
    f.comboCounter = (f.comboCounter || 0) + 1; f.comboTimer = 90
    opp.attacking = false; opp.currentAttack = null; opp.isBlocking = false
    f.attackCooldown = AX_GRASP.HOLD + AX_GRASP.CARRY + AX_GRASP.RECOVERY; f._benPowerCommit = f.attackCooldown
    f._spriteCastMove = "axGrasp"; f._spriteCastTimer = AX_GRASP.HOLD
    s.stats.grasps++; addVoid(s, g.cast)                                   // clean connect → +1 Void pip
    return
  }
  if (g.phase === "whiff") { if (g.t >= g.st + AX_GRASP.WHIFF) s.grasp = null; return }
  if (!opp || opp.eliminated) { s.grasp = null; return }
  if (g.phase === "hold") {
    opp.hitstun = Math.max(opp.hitstun || 0, 6); opp.vx = 0; opp.vy = 0
    opp.x = cx(f) + g.face * 52 - (opp.w || 60) / 2; f.vx = 0
    if (AX_GRASP.TICKS.includes(g.t)) { api.applyScaledDamage(opp, AX_GRASP.TICK * g.scale, { attacker: f, move: "void_grasp", source: "ability" }); opp.colorFlash = 6 }
    if (g.t >= AX_GRASP.HOLD) { g.phase = "throw"; g.t = 0; g.x0 = opp.x; g.y0 = opp.y; f._spriteCastMove = "axThrow"; f._spriteCastTimer = AX_GRASP.CARRY + 4 }
    return
  }
  if (g.phase === "throw") {                                              // 200 px carry over 12f (ease-out arc)
    const k = Math.min(1, g.t / AX_GRASP.CARRY), e = 1 - (1 - k) * (1 - k)
    opp.x = g.x0 + g.face * AX_GRASP.THROW * e; opp.y = g.y0 - Math.sin(Math.PI * k) * 36
    opp.vx = 0; opp.vy = 0; opp.hitstun = Math.max(opp.hitstun || 0, 14)
    if (g.t >= AX_GRASP.CARRY) { opp.hitstun = Math.max(opp.hitstun || 0, 20); s.grasp = null }
  }
}

// STARFALL DASH (air) — diagonal-down 300 px over 20f, 50, once per airtime, no jump refill, no Void pip
function castStarfall(f, s, api) {
  if (s.starUsed) return false
  const st = decreeStartup(s, AX_STARFALL.STARTUP)
  if (!beginCast(f, s, api, "axFly", decreeCost(s, AX_COST.starfall), st + AX_STARFALL.FRAMES + AX_STARFALL.LAND, { commit: false })) return false
  s.starUsed = true
  if (f._flightCtl) f._flightCtl.phase = FLIGHT_PHASE.GROUNDED                  // leaves hover-flight (no refill)
  s.star = { t: 0, st, face: f.facing || 1, cast: s.castId, landed: false }
  return true
}
function tickStarfall(f, s, api) {
  const d = s.star; if (!d) return
  d.t++
  const v = AX_STARFALL.DIST / AX_STARFALL.FRAMES / Math.SQRT2, live = d.t - d.st
  const end = () => { delete f._benGlide; s.star = null
    const L = api.activeProjectiles(); for (let i = L.length - 1; i >= 0; i--) if (L[i].owner === f && L[i].name === "ax_starfall") L.splice(i, 1) }
  if ((f.hitstun || 0) > 0) { end(); return }
  if (live < 0) { f.vx = 0; f.vy = 0; f._benGlide = { vx: 0, vy: 0 }; return }   // hang during startup
  if (live === 0) api.spawnProjectile(f, "ax_starfall", { damage: AX_STARFALL.DMG, speed: 0, vx: d.face * v, vy: v,
    spawnX: cx(f) + d.face * 20, spawnY: f.y + f.h * 0.6, w: 80, h: 80, rectHitbox: true, lifetime: AX_STARFALL.FRAMES, isSpecial: true,
    hitstun: 24, blockstun: 12, knockbackX: 6, knockbackY: 2, alien: { ax: "starfall", pip: false, cast: d.cast } }, {})
  f._spriteCastMove = "axFly"; f._spriteCastTimer = 2
  if (live >= AX_STARFALL.FRAMES || (live > 0 && (f.onGround || f.grounded))) { end(); f.attackCooldown = AX_STARFALL.LAND; return }
  f._benGlide = { vx: d.face * v, vy: v }
}

// CELESTIAL JUDGMENT — the pillar follows the opponent's x while it gathers, locks at TRACK, crashes at LAND
function castJudgment(f, s, api) {
  const opp = api.getOpponent(f); if (!opp) return false
  const st = decreeStartup(s, AX_JUDGMENT.LAND), total = st + AX_JUDGMENT.ACTIVE + AX_JUDGMENT.RECOVERY
  if (!beginCast(f, s, api, "axCast", decreeCost(s, AX_COST.judgment), total)) return false
  s.judge = { t: 0, st, total, x: cx(opp), floor: opp.y + (opp.h || 110), face: f.facing || 1, cast: s.castId }
  return true
}
function tickJudgment(f, s, api, opp) {
  const j = s.judge; if (!j) return
  j.t++
  if (opp && j.t <= Math.min(AX_JUDGMENT.TRACK, j.st - 4)) { j.x += Math.max(-9, Math.min(9, cx(opp) - j.x)); if (opp.onGround || opp.grounded) j.floor = opp.y + (opp.h || 110) }
  if (j.t === j.st) hitbox(f, api, "ax_judgment", j.face, { damage: AX_JUDGMENT.DMG, spawnX: j.x, spawnY: j.floor - AX_JUDGMENT.H / 2, w: AX_JUDGMENT.W, h: AX_JUDGMENT.H,
    lifetime: AX_JUDGMENT.ACTIVE, hitstun: 30, blockstun: Math.max(1, (j.total - j.st + 1) + AX_JUDGMENT.ON_BLOCK), knockbackX: 2, knockbackY: -14, launcher: true,
    alien: { ax: "judgment", pip: true, cast: j.cast } })
  if (j.t === j.st) api.shake?.(7, 8)
  if (j.t >= j.total + 6) s.judge = null
}
// SUPERNOVA (air) — he hangs, flares, then bursts: a radial hit around him
function castSupernova(f, s, api) {
  if (s.novaCd > 0) return false
  const st = decreeStartup(s, AX_SUPERNOVA.STARTUP)
  if (!beginCast(f, s, api, "axCastHold", decreeCost(s, AX_COST.supernova), st + AX_SUPERNOVA.ACTIVE + AX_SUPERNOVA.RECOVERY, { commit: false })) return false
  s.nova = { t: 0, st, face: f.facing || 1, cast: s.castId }; s.novaCd = AX_SUPERNOVA.CD
  return true
}
function tickSupernova(f, s, api) {
  if (s.novaCd > 0) s.novaCd--
  const n = s.nova; if (!n) return
  n.t++
  if ((f.hitstun || 0) > 0) { delete f._benGlide; s.nova = null; return }
  if (n.t <= n.st + AX_SUPERNOVA.ACTIVE) { f.vx = 0; f.vy = 0; f._benGlide = { vx: 0, vy: 0 } } else delete f._benGlide
  if (n.t === n.st) {
    hitbox(f, api, "ax_supernova", n.face, { damage: AX_SUPERNOVA.DMG, spawnX: cx(f), spawnY: f.y + f.h * 0.5, w: AX_SUPERNOVA.R * 2, h: AX_SUPERNOVA.R * 2,
      lifetime: AX_SUPERNOVA.ACTIVE, hitstun: 28, blockstun: 12, knockbackX: 10, knockbackY: -6, alien: { ax: "supernova", pip: true, cast: n.cast } })
    api.shake?.(9, 10)
  }
  if (n.t >= n.st + AX_SUPERNOVA.ACTIVE + AX_SUPERNOVA.RECOVERY) { delete f._benGlide; s.nova = null }
}

// ── 2026-11-30 PASSIVES ─────────────────────────────────────────────────────────────────────────────────
// Celestial Regeneration: any HP loss resets the calm timer; after REGEN_WAIT calm frames, +1 HP every REGEN_EVERY.
function tickPassives(f, s) {
  if (s.ascendT > 0) s.ascendT--
  const hp = f.health || 0
  if (s.lastHp != null && hp < s.lastHp) s.calmT = 0; else s.calmT++
  if (s.calmT >= AX_PASSIVE.REGEN_WAIT && hp > 0 && !f.eliminated && (s.calmT - AX_PASSIVE.REGEN_WAIT) % AX_PASSIVE.REGEN_EVERY === 0) {
    const mx = f.maxHealth || hp
    if (hp < mx) { f.health = Math.min(mx, hp + 1); s.stats.regen++ }
  }
  s.lastHp = f.health || 0
}

// METEOR DECREE (air ↓ + P) — hang, then dive straight down as a falling star; landing = two-way shockwave
function castMeteor(f, s, api) {
  if (s.meteorUsed || s.star) return false
  const st = decreeStartup(s, AX_METEOR.STARTUP)
  if (!beginCast(f, s, api, "axFly", decreeCost(s, AX_COST.meteor), st + AX_METEOR.MAXF + AX_METEOR.LAND, { commit: false })) return false
  s.meteorUsed = true
  if (f._flightCtl) f._flightCtl.phase = FLIGHT_PHASE.GROUNDED
  s.meteor = { t: 0, st, face: f.facing || 1, cast: s.castId, landT: -1, lx: 0, ly: 0 }
  s.stats.meteors++
  return true
}
function tickMeteor(f, s, api) {
  const m = s.meteor; if (!m) return
  m.t++
  const grounded = !!(f.onGround || f.grounded), live = m.t - m.st
  const clearDive = () => { const L = api.activeProjectiles(); for (let i = L.length - 1; i >= 0; i--) if (L[i].owner === f && L[i].name === "ax_meteor") L.splice(i, 1) }
  if (m.landT >= 0) { if (m.t - m.landT >= AX_METEOR.LAND) s.meteor = null; return }
  if ((f.hitstun || 0) > 0) { delete f._benGlide; clearDive(); s.meteor = null; return }
  if (live < 0) { f.vx = 0; f.vy = 0; f._benGlide = { vx: 0, vy: 0 }; f._spriteCastMove = "axCastHold"; f._spriteCastTimer = 2; return }
  if (live === 0) api.spawnProjectile(f, "ax_meteor", { damage: AX_METEOR.DIVE, speed: 0, vx: m.face * 0.01, vy: AX_METEOR.VY,
    spawnX: cx(f), spawnY: f.y + f.h * 0.7, w: 90, h: 90, rectHitbox: true, lifetime: AX_METEOR.MAXF, isSpecial: true,
    hitstun: 24, blockstun: 12, knockbackX: 3, knockbackY: 8, alien: { ax: "meteor", pip: true, cast: m.cast, hidden: true } }, {})
  f._spriteCastMove = "axFly"; f._spriteCastTimer = 2
  if ((live > 0 && grounded) || live >= AX_METEOR.MAXF) {                 // impact: shockwave both ways
    delete f._benGlide; clearDive()
    m.landT = m.t; m.lx = cx(f); m.ly = f.y + (f.h || 110)
    hitbox(f, api, "ax_meteor_shock", m.face, { damage: AX_METEOR.SHOCK, spawnX: m.lx, spawnY: m.ly - AX_METEOR.SHOCK_H / 2,
      w: AX_METEOR.SHOCK_W, h: AX_METEOR.SHOCK_H, lifetime: 4, hitstun: 30, blockstun: 14, knockbackX: 6, knockbackY: -12, launcher: true,
      alien: { ax: "meteorShock", pip: true, cast: m.cast, hidden: true } })
    api.shake?.(12, 12)
    f.attackCooldown = AX_METEOR.LAND
    return
  }
  f._benGlide = { vx: 0, vy: AX_METEOR.VY }
}

// REALITY BLINK (grounded ←← + P) — vanish, reappear behind the opponent facing them, strike
function castBlink(f, s, api) {
  if (s.blinkCd > 0) return false
  const opp = api.getOpponent(f); if (!opp || opp.eliminated) return false
  const total = AX_BLINK.OUT + AX_BLINK.STRIKE + AX_BLINK.ACTIVE + AX_BLINK.RECOVERY
  if (!beginCast(f, s, api, "axCast", decreeCost(s, AX_COST.blink), total)) return false
  s.blink = { t: 0, cast: s.castId, fx: cx(f), fy: f.y + f.h * 0.5, tx: 0, ty: 0, face: f.facing || 1 }
  s.blinkCd = AX_BLINK.CD; s.stats.blinks++
  f.invulnTimer = Math.max(f.invulnTimer || 0, AX_BLINK.OUT + AX_BLINK.STRIKE)
  return true
}
function tickBlink(f, s, api, opp) {
  if (s.blinkCd > 0) s.blinkCd--
  const b = s.blink; if (!b) return
  b.t++
  if (b.t === AX_BLINK.OUT && opp) {                                         // reappear on the far side
    const side = cx(opp) >= b.fx ? 1 : -1
    f.x = cx(opp) + side * AX_BLINK.BEHIND - (f.w || 60) / 2
    f.y = Math.min(f.y, opp.y + (opp.h || 110) - (f.h || 110))
    f.facing = -side; b.face = -side; b.tx = cx(f); b.ty = f.y + f.h * 0.5
    f.vx = 0
  }
  if (b.t === AX_BLINK.OUT + AX_BLINK.STRIKE) {
    hitbox(f, api, "ax_blink", b.face, { damage: AX_BLINK.DMG, spawnX: cx(f) + b.face * 55, spawnY: f.y + f.h * 0.5, w: 120, h: 120,
      lifetime: AX_BLINK.ACTIVE, hitstun: 26, blockstun: 14, knockbackX: 8, knockbackY: -6, alien: { ax: "blink", pip: true, cast: b.cast, hidden: true } })
    api.shake?.(5, 6)
  }
  if (b.t >= AX_BLINK.OUT + AX_BLINK.STRIKE + AX_BLINK.ACTIVE + AX_BLINK.RECOVERY) s.blink = null
}

// STAR VOLLEY (air ← + P) — a fan of 3 star bolts, forward and down
function castVolley(f, s, api) {
  if (s.volley) return false
  const st = decreeStartup(s, AX_VOLLEY.STARTUP)
  if (!beginCast(f, s, api, "axCastHold", decreeCost(s, AX_COST.volley), st + AX_VOLLEY.RECOVERY, { commit: false })) return false
  s.volley = { t: 0, st, face: f.facing || 1, cast: s.castId }; s.stats.volleys++
  return true
}
function tickVolley(f, s, api) {
  const v = s.volley; if (!v) return
  v.t++
  if (v.t < v.st) { f.vx *= 0.5; f.vy = Math.min(f.vy || 0, 1) }
  if (v.t === v.st) {
    for (let i = 0; i < AX_VOLLEY.N; i++) {
      const vy = [0, 4, 8][i] || 0, vx = v.face * Math.sqrt(Math.max(1, AX_VOLLEY.SPEED * AX_VOLLEY.SPEED - vy * vy))
      api.spawnProjectile(f, "ax_star", { damage: AX_VOLLEY.DMG, speed: AX_VOLLEY.SPEED, vx, vy, spawnX: cx(f) + v.face * 30, spawnY: f.y + f.h * 0.45,
        w: 22, h: 22, radius: 11, color: "#fde68a", lifetime: AX_VOLLEY.LIFE, isSpecial: true, hitstun: 16, blockstun: 8, knockbackX: 4, knockbackY: -2,
        alien: { ax: "volley", pip: true, cast: v.cast } }, {})
    }
  }
  if (v.t >= v.st + AX_VOLLEY.RECOVERY) s.volley = null
}

// ── GOD POWERS ──────────────────────────────────────────────────────────────────────────────────────────
// the direction held (relative to facing) when Ultimate is pressed; Down is left to the DNA scan
export function heldDir(f, s) {
  const h = s.held, face = f.facing || 1
  if (h.u) return "U"
  const fwd = face > 0 ? h.r : h.l, back = face > 0 ? h.l : h.r
  return fwd && !back ? "F" : back && !fwd ? "B" : null
}
// the foe each god power touches, kept OUTSIDE GAME_STATE only so onClear can undo the render shrink on swap / revert / KO
const VICTIM = new WeakMap()
function godCast(f, s, api, cost) {
  if (!beginCast(f, s, api, "axCastHold", cost, AX_GOD.CAST)) return false
  s.gods++; s.godAt = s.t; s.ultCap = AX_GOD.ULT_LOCK; api.shake?.(6, 10); f.colorFlash = Math.max(f.colorFlash || 0, 12)
  return true
}
function castCouncil(f, s, api) {
  const g = AX_GOD.council; if (s.councilCd > 0 || s.council) return false
  if (!godCast(f, s, api, g.cost)) return false
  s.council = { t: 0, cast: s.castId, fired: 0, warded: 0, healed: 0 }; s.councilCd = g.CD
  return true
}
function castReality(f, s, api) {
  const g = AX_GOD.reality; if (s.realmCd > 0) return false
  if (!godCast(f, s, api, g.cost)) return false
  s.realm = { kind: s.realmNext, t: 0, cast: s.castId }; s.realmNext = s.realmNext === "space" ? "ocean" : "space"; s.realmCd = g.CD
  return true
}
function castRewrite(f, s, api) {
  const g = AX_GOD.rewrite, opp = api.getOpponent(f); if (s.rewriteCd > 0 || s.rewrite || !opp || opp.eliminated) return false
  if (!godCast(f, s, api, g.cost)) return false
  s.rewrite = { t: 0, cast: s.castId }; s.rewriteCd = g.CD; VICTIM.set(f, opp)
  return true
}
function castPuppet(f, s, api) {
  const g = AX_GOD.puppet, opp = api.getOpponent(f); if (s.puppetCd > 0 || s.puppet || !opp || opp.eliminated) return false
  if (!godCast(f, s, api, g.cost)) return false
  s.puppet = { t: 0, cast: s.castId, prevJump: false }; s.puppetCd = g.CD; VICTIM.set(f, opp)
  return true
}
// RECAST BEING (←← + U): rewrite the foe into a random fighter for 10 s (the DNA full-body swap, forced; their own HP / meter stay)
function castRecast(f, s, api) {
  const g = AX_GOD.recast, opp = api.getOpponent(f)
  if (s.recastCd > 0 || !opp || opp.eliminated || !api.forceBodySwap || api.isBodySwapped?.(opp)) return false
  const cur = String(opp.rosterKey || "").toLowerCase(), keys = (api.swapKeys?.() || []).filter(k => k !== cur)
  if (!keys.length) return false
  if (!godCast(f, s, api, g.cost)) return false
  const key = keys[Math.floor(axHash(s.castId * 7919 + s.t, (opp.x | 0) + (opp.health | 0), 31) * keys.length)]   // deterministic "random"
  if (!api.forceBodySwap(opp, key, g.DUR)) { s.recast = { t: 0, cast: s.castId, key: null, name: "" }; return true }
  s.recast = { t: 0, cast: s.castId, key, name: String(opp.name || key) }; s.recastCd = g.CD
  opp.teleportFlash = 20; opp.colorFlash = 20; api.shake?.(10, 14)
  return true
}
// GOD'S HAND (air + U): he drops down, glides at the foe like a walking god (invulnerable, their legs give way), lifts them by
// the throat and SNAPS them three times, then throws them away. A whiff (150f, never reached) just ends.
function castHand(f, s, api) {
  const g = AX_GOD.hand, opp = api.getOpponent(f); if (s.handCd > 0 || s.hand || !opp || opp.eliminated) return false
  if (!godCast(f, s, api, g.cost)) return false
  s.hand = { phase: "walk", t: 0, cast: s.castId, raw: 0, face: cx(opp) >= cx(f) ? 1 : -1 }; s.handCd = g.CD; VICTIM.set(f, opp)
  f.attackCooldown = g.WALK_MAX + g.END; f._benPowerCommit = f.attackCooldown
  return true
}
// SPLIT REALITY (air ↑ + U): the stage tears down the middle where he stands — SPACE on one side, the deep OCEAN on the other
function castSplit(f, s, api) {
  const g = AX_GOD.split; if (s.splitCd > 0) return false
  if (!godCast(f, s, api, g.cost)) return false
  s.split = { t: 0, cast: s.castId, x: cx(f) }; s.splitCd = g.CD; s.realm = null
  return true
}
function unshrink(opp) { if (opp && opp._axShrunk) { if (opp._trapShrinkFrac === AX_GOD.rewrite.SCALE) opp._trapShrinkFrac = null; delete opp._axShrunk } }
// ben10State.clearBenFormState asks this before the form state is dropped (swap / revert / KO / rematch)
function onClear(f) { unshrink(VICTIM.get(f)); VICTIM.delete(f) }
// one realm's pull on one fighter: SPACE = low gravity for everyone + the FOE suffocates; OCEAN = the FOE wades, sinks and is
// crushed by the pressure. The damage is small on purpose (2 per tick) — the show (shake, flash, gasps, bubbles) does the talking.
function realmOn(f, s, api, p, kind, t, every, rec) {
  if (!p || p.eliminated) return
  const g = AX_GOD.reality, air = !(p.onGround || p.grounded), free = !(p._flightCtl && isFlying(p)) && !p._benGlide && !(p === f && (s.ult || s.meteor || s.hand))
  if (kind === "space" && air && free && (p.vy || 0) > -30) p.vy = (p.vy || 0) - g.LOWG                         // low gravity
  if (p === f) return
  if (kind === "ocean") { p._benSlow = { ttl: 2, k: g.SLOW }; if (air && free && (p.vy || 0) > g.SINK) p.vy = g.SINK }   // the foe wades / sinks slowly
  if (t > 20 && t % every === 0 && (p.health || 0) > 1) {
    api.applyScaledDamage(p, Math.min(g.TICK, (p.health || 0) - 1), { attacker: f, move: kind === "space" ? "suffocation" : "crushing_depth", source: "ability" })
    p.colorFlash = Math.max(p.colorFlash || 0, 6); rec.hurt = (rec.hurt || 0) + 1; rec.hurtAt = t
    if (t % (every * 4) === 0) api.shake?.(kind === "ocean" ? 5 : 3, 10)
  }
}
function tickHand(f, s, api, opp) {
  const h = s.hand; if (!h) return
  const g = AX_GOD.hand; h.t++
  if (!opp || opp.eliminated) { endHand(f, s, null); return }
  if (h.phase === "walk") {
    f.invulnTimer = Math.max(f.invulnTimer || 0, 2); f.hitstun = 0
    h.face = cx(opp) >= cx(f) ? 1 : -1; f.facing = h.face
    if (!(f.onGround || f.grounded)) f.vy = Math.max(f.vy || 0, 9)                 // drops out of the air first
    else { f.x += h.face * g.WALK; f.vx = 0 }
    opp._benSlow = { ttl: 2, k: g.SLOW }                                            // their legs give way: you can't outrun a god
    f._spriteCastMove = (f.onGround || f.grounded) ? "axFly" : "axCastHold"; f._spriteCastTimer = 2
    if (Math.abs(cx(opp) - cx(f)) <= g.REACH && Math.abs((opp.y + (opp.h || 110)) - (f.y + (f.h || 110))) < 160) {
      h.phase = "hold"; h.t = 0; h.scale = api.getComboScale ? api.getComboScale(f) : 1
      opp.attacking = false; opp.currentAttack = null; opp.isBlocking = false
      f.comboCounter = (f.comboCounter || 0) + 1; f.comboTimer = 120; api.shake?.(6, 8)
      f.attackCooldown = g.END + 20; f._benPowerCommit = f.attackCooldown
    } else if (h.t > g.WALK_MAX) endHand(f, s, null)
    return
  }
  if (h.phase === "hold") {
    f.vx = 0; f.invulnTimer = Math.max(f.invulnTimer || 0, 2)
    opp.hitstun = Math.max(opp.hitstun || 0, 10); opp.vx = 0; opp.vy = 0; opp.isBlocking = false
    opp.x = cx(f) + h.face * 58 - (opp.w || 60) / 2; opp.y = f.y + (f.h || 110) - (opp.h || 110) - Math.min(g.LIFT, h.t * 3)
    opp.onGround = opp.grounded = false
    f._spriteCastMove = "axGrasp"; f._spriteCastTimer = 2
    const k = g.HOLD_AT.indexOf(h.t)
    if (k >= 0) { api.applyScaledDamage(opp, g.SNAP[k] * h.scale, { attacker: f, move: "gods_hand", source: "ability" }); h.raw += g.SNAP[k]
      opp.colorFlash = 10; api.shake?.(k === 2 ? 18 : 9, k === 2 ? 16 : 8); h.snapAt = h.t }
    if (h.t >= g.END) endHand(f, s, opp)
  }
}
function endHand(f, s, opp) {
  const h = s.hand; s.hand = null
  if (opp && h && h.phase === "hold") { opp.hitstun = Math.max(opp.hitstun || 0, 34); opp.vx = h.face * 13; opp.vy = -9 }
  f._spriteCastMove = null; f._spriteCastTimer = 0; f.attackCooldown = 12; f._benPowerCommit = 12
}
function tickGod(f, s, api, opp, input, ctx) {
  for (const k of ["councilCd", "realmCd", "rewriteCd", "puppetCd", "recastCd", "handCd", "splitCd"]) if (s[k] > 0) s[k]--
  if (s.ultCap > 0) { f.ultimateCooldown = Math.min(f.ultimateCooldown || 0, s.ultCap); s.ultCap = 0 }   // set by the cast; applied the frame after triggerUltimate stamped its lockout
  const lo = ctx?.stageLeft ?? 0, hi = (ctx?.stageWidth ?? ctx?.worldWidth ?? 1600)
  // COUNCIL OF THREE
  const c = s.council
  if (c) { const g = AX_GOD.council; c.t++
    if (opp && !opp.eliminated && c.t % g.FIRE === 0) {                      // Bellicus: an aimed star bolt
      const sx = cx(f) - (f.facing || 1) * 70, sy = f.y - 30, tx = cx(opp), ty = opp.y + (opp.h || 110) * 0.45
      const d = Math.max(1, Math.hypot(tx - sx, ty - sy))
      api.spawnProjectile(f, "ax_bellicus", { damage: g.BOLT, speed: g.BOLT_SPEED, vx: (tx - sx) / d * g.BOLT_SPEED, vy: (ty - sy) / d * g.BOLT_SPEED,
        spawnX: sx, spawnY: sy, w: 24, h: 24, radius: 12, color: personaOf(f, "bellicus").bolt, lifetime: 90, isSpecial: true, hitstun: 16, blockstun: 8,
        knockbackX: 4, knockbackY: -2, alien: { ax: "bellicus", pip: true, cast: c.cast * 1000 + c.t } }, {})
      c.fired++
    }
    if (c.t % g.HEAL_EVERY === 0 && f.health > 0 && f.health < (f.maxHealth || f.health)) { f.health = Math.min(f.maxHealth, f.health + 1); c.healed++ }   // Serena
    if (opp && c.t % g.WARD === 0) { const L = api.activeProjectiles()
      for (let i = 0; i < L.length; i++) { const p = L[i]; if (p.owner === opp && !p.visualOnly && Math.hypot((p.x || 0) - cx(f), (p.y || 0) - (f.y + f.h / 2)) <= g.WARD_R) { L.splice(i, 1); c.warded++; break } } }
    if (c.t >= g.DUR) s.council = null
  }
  // REALITY REWRITE (the map)
  const r = s.realm
  if (r) { const g = AX_GOD.reality; r.t++
    for (const p of [f, opp]) realmOn(f, s, api, p, r.kind, r.t, g.EVERY, r)
    if (r.t >= g.DUR) s.realm = null
  }
  // SPLIT REALITY — each half applies its own realm to whoever stands in it
  const sp = s.split
  if (sp) { sp.t++
    for (const p of [f, opp]) if (p && !p.eliminated) realmOn(f, s, api, p, cx(p) < sp.x ? "space" : "ocean", sp.t, AX_GOD.split.EVERY, sp)
    if (sp.t >= AX_GOD.split.DUR) s.split = null
  }
  // RECAST BEING — the swap runs on the DNA timer; this only tracks it for the HUD / fx
  if (s.recast) { s.recast.t++; if (s.recast.t >= AX_GOD.recast.DUR || !(opp && api.isBodySwapped?.(opp))) s.recast = null }
  tickHand(f, s, api, opp)
  // REWRITE BEING
  const w = s.rewrite
  if (w) { const g = AX_GOD.rewrite; w.t++
    if (opp && !opp.eliminated && w.t < g.DUR) { if (opp._trapShrinkFrac == null || opp._axShrunk) { opp._trapShrinkFrac = g.SCALE; opp._axShrunk = true }
      opp._benSlow = { ttl: 2, k: g.SLOW * (s.realm?.kind === "ocean" ? AX_GOD.reality.SLOW : 1) } }
    else { unshrink(opp); s.rewrite = null }
  }
  else if (opp && opp._axShrunk) unshrink(opp)                               // never leave a stale shrink behind
  // PUPPET DECREE (mind control)
  const pu = s.puppet
  if (pu) { const g = AX_GOD.puppet; pu.t++
    if (!opp || opp.eliminated || pu.t > g.DUR || ((f.hitstun || 0) > 0)) { s.puppet = null; if (opp) opp._kotoMirror = 0 }
    else {
      opp._kotoMirror = Math.max(opp._kotoMirror || 0, 2)                    // engine lock: no Specials / Ultimate (Shisui's hook)
      opp.attackCooldown = Math.max(opp.attackCooldown || 0, 2); opp.isBlocking = false; opp.isCharging = false
      if (opp.attacking && !opp.hitstun) { opp.attacking = false; opp.currentAttack = null }
      opp._benSlow = { ttl: 2, k: 0 }                                           // their own legs don't answer
      f._benSlow = { ttl: 2, k: 0 }                                             // he channels: his directions drive THEM
      f._benPinT = Math.max(f._benPinT || 0, 2)                                // …and his Jump too (physics: no jump while pinned)
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0)
      if (dir) { opp.x = Math.max(lo, Math.min(hi - (opp.w || 60), opp.x + dir * g.WALK)); opp.facing = dir }
      const jump = !!(input.up || input.jump)
      if (jump && !pu.prevJump && (opp.onGround || opp.grounded) && !(opp.hitstun > 0)) { opp.vy = g.HOP; opp.onGround = opp.grounded = false }
      pu.prevJump = jump
    }
  }
}

// contact hook (combat → ben10State.benAlienContact): clean hits from Nullify / Gravity add ONE pip per cast (Void Grasp
// adds its own on connect); Gravity's 2nd grounded hit pins, the air slam bounces; the ultimate's opener captures.
function onContact(f, target, { proj = null, blocked = false } = {}) {
  const s = axState(f); if (!s || !proj || proj.visualOnly) return
  const tag = proj.alien; if (!tag || !tag.ax || blocked) return
  if (tag.pip) addVoid(s, tag.cast)
  if (tag.ax === "grav2") target._benPinT = AX_GRAVITY.PIN                // physics: no jump, ×0.5 walk (self-decrementing)
  if (tag.ax === "gravAir") s.bounce = { t: 0 }
  if (tag.ax === "ultOpen" && s.ult && s.ult.phase === "opener" && !target.eliminated) startUltCinematic(f, s, target)
}

// ── ultimate: ABSOLUTE DECREE (same input as Omnitrix Overload, alien form only) ──────────────────────────────
function fireUltimate(f, ctx, api) {
  const s = axState(f); if (!s) return false
  const gd = heldDir(f, s)
  if (!(f.onGround || f.grounded)) return gd === "U" ? castSplit(f, s, api) : castHand(f, s, api)   // air: ↑ Split Reality, else God's Hand
  if (gd === "U") return castCouncil(f, s, api)
  if (gd === "B") return s.t - s.backTapT <= AX_GRASP.DASH_WINDOW + 6 ? castRecast(f, s, api) : castReality(f, s, api)
  if (gd === "F") return s.t - s.dashTapT <= AX_GRASP.DASH_WINDOW + 6 ? castPuppet(f, s, api) : castRewrite(f, s, api)
  if (!beginCast(f, s, api, "axGrasp", AX_COST.ultimate, AX_ULT.OPENER_AT + AX_ULT.WHIFF)) return false
  const face = f.facing || 1
  s.ult = { phase: "opener", t: 0, face, raw: 0, cast: s.castId }; s.ultCap = AX_GOD.DECREE_LOCK
  api.focusCamera?.(f, api.getOpponent(f), 0.92, 20)
  api.scheduleBenSpawn(f, AX_ULT.OPENER_AT, () => hitbox(f, api, "ax_ult_open", face, {
    damage: AX_ULT.OPENER, spawnX: cx(f) + face * (f.w / 2 + 50), spawnY: f.y + f.h * 0.5, w: 120, h: 110, lifetime: 3,
    isUltimate: true, hitstun: 40, blockstun: 16, knockbackX: 0, knockbackY: 0, alien: { ax: "ultOpen", cast: s.castId } }))
  return true                                                              // whiff / block: no capture → 60f recovery
}
function startUltCinematic(f, s, target) {
  const u = s.ult
  u.phase = "rise"; u.t = 0; u.raw = AX_ULT.OPENER
  u.home = { x: f.x, y: f.y }; u.thome = { x: target.x, y: target.y }
  f.attackCooldown = AX_ULT.END + AX_ULT.LOCKOUT; f._benPowerCommit = AX_ULT.END; f._spriteCastTimer = AX_ULT.END
  f.invulnTimer = Math.max(f.invulnTimer || 0, AX_ULT.END + 2)            // cinematic only (the opponent is captured)
  if (f._flightCtl) f._flightCtl.phase = FLIGHT_PHASE.GROUNDED
}
function tickUlt(f, s, opp, api) {
  const u = s.ult; if (!u) return
  if (u.phase === "opener") { if (++u.t > AX_ULT.OPENER_AT + 12) s.ult = null; return }   // whiffed / blocked
  if (!opp || opp.eliminated) { endUlt(f, s, null); return }
  u.t++
  opp.hitstun = Math.max(opp.hitstun || 0, 8); opp.vx = 0; opp.vy = 0; opp.x = u.thome.x; opp.y = u.thome.y
  opp.attacking = false; opp.currentAttack = null
  f.vx = 0; f.vy = 0; f.x = u.home.x; f.y = u.home.y - Math.min(AX_ULT.FLOAT, u.t * (AX_ULT.FLOAT / AX_ULT.RISE))   // floats up
  f.onGround = false; f.grounded = false
  const hit = (dmg, shake) => { api.applyScaledDamage(opp, dmg, { attacker: f, move: "absolute_decree", source: "ability" }); u.raw += dmg; opp.colorFlash = 8; api.shake?.(shake, 8) }
  if (u.t < AX_ULT.RISE) { u.phase = "rise"; f._spriteCastMove = "axFly" }
  else if (u.t < AX_ULT.BANG_AT) { u.phase = "rings"; f._spriteCastMove = "axCast"
    const k = AX_ULT.RINGS_AT.indexOf(u.t); if (k >= 0) hit(AX_ULT.RING, 3 + k * 2) }
  else if (u.t < AX_ULT.END) { u.phase = "bang"; f._spriteCastMove = "axCastHold"
    if (u.t === AX_ULT.BANG_AT) hit(AX_ULT.BANG, 16) }                    // ignores Unmade timing; applies no Unmade
  else { endUlt(f, s, opp); return }
  f._spriteCastTimer = 2
}
function endUlt(f, s, opp) {
  const u = s.ult
  if (u?.home) { f.x = u.home.x; f.y = u.home.y; f.vx = 0; f.vy = 0 }     // positions restore
  if (opp && u?.thome) { opp.x = u.thome.x; opp.y = u.thome.y; opp.hitstun = Math.max(opp.hitstun || 0, 30); opp.vx = (u.face || 1) * 10; opp.vy = -8 }
  s.lastUltRaw = u?.raw || 0
  if (s.lastUltRaw > 0) s.ascendT = AX_PASSIVE.ASCEND                       // a landed Decree → ASCENDANCE
  s.ult = null
  resetVoice(s); s.voiceCd = 0                                             // Stance resets to Ben
  f.attackCooldown = AX_ULT.LOCKOUT; f._benPowerCommit = AX_ULT.LOCKOUT; f._spriteCastMove = null; f._spriteCastTimer = 0
}

// ── RENDER-ONLY (reads GAME_STATE, never writes it; no sim effect) ────────────────────────────────────────
export function drawAlienXHud(ctx, f, { x, enY, enH = 8, pbw, flip }) {
  const s = axState(f); if (!ctx || !s) return
  const y = enY + enH + 3, pv = personaOf(f, s.voice), col = pv.col || "#fff"
  ctx.save()
  ctx.font = "bold 8px Arial"; ctx.textBaseline = "top"; ctx.textAlign = flip ? "right" : "left"
  const cd = s.voiceCd > 0 ? `  (${Math.ceil(s.voiceCd / 60)}s)` : ""
  ctx.fillStyle = col; ctx.fillText(`VOICE ${pv.label}${s.switchT > 0 ? " …" : ""}${cd}`, flip ? x + 8 + pbw : x + 8, y)
  const v = s.void
  const vt = v.unmadeT > 0 ? "UNMADE" : v.immune > 0 ? "IMMUNE" : "◆".repeat(v.pips) + "◇".repeat(AX_VOID.MAX - v.pips)
  ctx.fillStyle = v.unmadeT > 0 ? "#c084fc" : "#e5e7eb"; ctx.fillText(`VOID ${vt}`, flip ? x + 8 + pbw : x + 8, y + 10)
  const god = [s.ascendT > 0 && `ASCENDANT ${Math.ceil(s.ascendT / 60)}s`, s.council && "COUNCIL", s.realm && s.realm.kind.toUpperCase(),
    s.rewrite && "REWRITE", s.puppet && `PUPPET ${Math.ceil((AX_GOD.puppet.DUR - s.puppet.t) / 60)}s`,
    s.recast && `RECAST ${Math.ceil((AX_GOD.recast.DUR - s.recast.t) / 60)}s`, s.hand && "GOD'S HAND", s.split && "SPLIT"].filter(Boolean)
  if (god.length) { ctx.fillStyle = "#fde68a"; ctx.fillText(god.join(" · "), flip ? x + 8 + pbw : x + 8, y + 20) }
  ctx.restore()
}
// world-space overlays: the UNMADE void glyph over the opponent (+ a burst when a special is negated). Render-only.
export function drawAlienXFx(c, f, frame = 0, opp = null) {
  const s = axState(f); if (!c || !s) return
  c.save(); c.imageSmoothingEnabled = false
  const n = s.nullify                                                      // Nullify ring (opens over the startup)
  if (n) drawPixelRing(c, n.x, n.y, AX_NULLIFY.R * Math.min(1, n.t / n.st), n.t >= n.st ? "#f8fafc" : "#94a3b8", n.t >= n.st ? 4 : 3, frame)
  const g = s.gravity                                                      // Gravity ring (closes on the cast-time spot)
  if (g) drawPixelRing(c, g.x, g.y, AX_GRAVITY.R * (1.6 - 0.6 * Math.min(1, g.t / g.st)), g.t >= g.st ? "#c084fc" : "#a78bfa", g.t >= g.st ? 4 : 3, frame)
  const j = s.judge                                                        // Celestial Judgment: gathering glyph → pillar of starlight
  if (j) { const gy = j.floor, live = j.t - j.st
    if (live < 0) { drawPixelRing(c, j.x, gy - 4, 20 + 30 * (j.t / j.st), "#fde68a", 3, frame); c.globalAlpha = 0.25 + 0.35 * (j.t / j.st); c.fillStyle = "#fef9c3"; c.fillRect(Math.round(j.x - 3), gy - 900, 6, 900); c.globalAlpha = 1 }
    else if (live < 16) { const a = 1 - live / 16, w = AX_JUDGMENT.W * (0.6 + 0.4 * a)
      c.globalAlpha = a; c.fillStyle = "#fef3c7"; c.fillRect(Math.round(j.x - w / 2), gy - 1400, Math.round(w), 1400)
      c.fillStyle = "#ffffff"; c.fillRect(Math.round(j.x - w / 5), gy - 1400, Math.round(w * 0.4), 1400)
      for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? "#fde68a" : "#ffffff"; c.fillRect(Math.round(j.x + (axHash(j.cast, i, 7) - 0.5) * w * 2.4), Math.round(gy - axHash(j.cast, i, 8) * 70 * (1 + live * 0.3)), 5, 5) }
      drawPixelRing(c, j.x, gy - 4, 40 + live * 9, "#ffffff", 4, frame); c.globalAlpha = 1 } }
  const nv = s.nova                                                        // Supernova: the flare, then the burst
  if (nv) { const ox = cx(f), oy = f.y + f.h * 0.5, live = nv.t - nv.st
    if (live < 0) drawPixelRing(c, ox, oy, 14 + 40 * (nv.t / nv.st), "#fde68a", 4, frame)
    else if (live < 18) { const r = 30 + live * (AX_SUPERNOVA.R / 9); c.globalAlpha = 1 - live / 18
      for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; c.fillStyle = i % 2 ? "#ffffff" : "#fb923c"
        for (let q = 2; q < 7; q++) c.fillRect(Math.round(ox + Math.cos(a) * r * q / 6), Math.round(oy + Math.sin(a) * r * q / 6), 5, 5) }
      drawPixelRing(c, ox, oy, r, "#ffffff", 5, frame); c.globalAlpha = 1 } }
  const m = s.meteor                                                       // Meteor Decree: falling-star trail, then the shockwave
  if (m) { const ox = cx(f), oy = f.y + f.h * 0.6
    if (m.landT < 0 && m.t >= m.st) { for (let i = 0; i < 10; i++) { c.globalAlpha = 1 - i / 10; c.fillStyle = i % 2 ? "#fde68a" : "#ffffff"
      c.fillRect(Math.round(ox - 9 + (axHash(m.cast, i, 9) - 0.5) * 20), Math.round(oy - i * 18), 10, 10) } c.globalAlpha = 1
      drawPixelRing(c, ox, oy + 20, 34, "#ffffff", 4, frame) }
    else if (m.landT >= 0) { const k = m.t - m.landT, w = AX_METEOR.SHOCK_W / 2 * Math.min(1, 0.3 + k / 6); c.globalAlpha = 1 - k / AX_METEOR.LAND
      for (const sd of [-1, 1]) for (let q = 0; q < 12; q++) { c.fillStyle = q % 2 ? "#fde68a" : "#c4b5fd"; c.fillRect(Math.round(m.lx + sd * w * q / 12), Math.round(m.ly - 6 - Math.sin(q / 12 * Math.PI) * 40), 7, 7) }
      drawPixelRing(c, m.lx, m.ly - 10, 30 + k * 10, "#ffffff", 4, frame); c.globalAlpha = 1 } }
  const bl = s.blink                                                       // Reality Blink: collapse ring where he was, burst where he lands
  if (bl) { if (bl.t < AX_BLINK.OUT + 8) drawPixelRing(c, bl.fx, bl.fy, Math.max(2, 50 - bl.t * 5), "#c084fc", 4, frame)
    if (bl.t >= AX_BLINK.OUT && bl.t < AX_BLINK.OUT + 12) drawPixelRing(c, bl.tx, bl.ty, 10 + (bl.t - AX_BLINK.OUT) * 6, "#ffffff", 4, frame)
    if (bl.t >= AX_BLINK.OUT + AX_BLINK.STRIKE && bl.t < AX_BLINK.OUT + AX_BLINK.STRIKE + 8) { c.fillStyle = "#f8fafc"
      for (let i = 0; i < 8; i++) c.fillRect(Math.round(bl.tx + bl.face * (20 + i * 12)), Math.round(bl.ty - 18 + (i % 3) * 14), 10, 4) } }
  drawGodFx(c, f, s, frame, opp)
  if (s.ascendT > 0) { const ox = cx(f); for (let i = 0; i < 6; i++) { const a = (frame * 0.06) + i / 6 * Math.PI * 2       // Ascendance halo
    c.fillStyle = i % 2 ? "#fde68a" : "#ffffff"; c.fillRect(Math.round(ox + Math.cos(a) * 46), Math.round(f.y - 10 + Math.sin(a) * 10), 4, 4) } }
  const u = s.ult
  if (u && u.thome && opp) {                                               // ult: 3 rings closing on the opponent, then the Big Bang
    const ox = u.thome.x + (opp.w || 60) / 2, oy = u.thome.y + (opp.h || 110) / 2
    AX_ULT.RINGS_AT.forEach((at, k) => { const d = at - u.t; if (d > -6 && d < 24) drawPixelRing(c, ox, oy, 26 + Math.max(0, d) * 7, d <= 0 ? "#ffffff" : "#e2e8f0", 4, frame + k) })
    const b = u.t - AX_ULT.BANG_AT
    if (b >= 0 && b < 20) { const r = 20 + b * 16
      for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; c.fillStyle = i % 2 ? "#ffffff" : "#fde68a"
        for (let q = 0; q < 6; q++) c.fillRect(Math.round(ox + Math.cos(a) * (r * q / 6)), Math.round(oy + Math.sin(a) * (r * q / 6)), 4, 4) }
      drawPixelRing(c, ox, oy, r, "#ffffff", 5, frame) }
  }
  if (opp && opp._lastDrawX != null && opp._lastDrawW != null) {
    const ox = opp._lastDrawX + opp._lastDrawW / 2, oy = opp._lastDrawY - 14
    if (s.void.unmadeT > 0) drawVoidGlyph(c, ox, oy, 3, frame)
    else if (s.void.pips > 0) for (let i = 0; i < s.void.pips; i++) drawVoidGlyph(c, ox + (i - (s.void.pips - 1) / 2) * 14, oy, 1, frame)
    const since = s.t - s.void.negatedAt
    if (since >= 0 && since < 30) { c.strokeStyle = `rgba(192,132,252,${1 - since / 30})`; c.lineWidth = 3; c.beginPath(); c.arc(ox, oy + 40, 10 + since * 2, 0, Math.PI * 2); c.stroke() }
  }
  c.restore()
}
// pixel-style ring of square dots (procedural, render-only)
export function drawPixelRing(c, x, y, r, col, k = 4, frame = 0) {
  if (!(r > 0)) return
  const n = Math.max(12, Math.round(r * 0.6)), spin = (frame % 60) / 60 * Math.PI * 2 / n
  c.fillStyle = col
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + spin; c.fillRect(Math.round(x + Math.cos(a) * r - k / 2), Math.round(y + Math.sin(a) * r - k / 2), k, k) }
}
// ultimate starfield under the fighters (world space; fades in / out with the cinematic; both fighters stay readable)
export function drawAlienXUnder(c, f) {
  const s0 = axState(f); if (c && s0 && s0.realm) drawRealm(c, f, s0)
  if (c && s0 && s0.split) { const sp = s0.split, a = Math.max(0, Math.min(1, sp.t / 14) * Math.min(1, (AX_GOD.split.DUR - sp.t) / 20))
    for (const [kind, sd] of [["space", -1], ["ocean", 1]]) { c.save(); c.beginPath(); c.rect(sd < 0 ? sp.x - 6000 : sp.x, -6000, 6000, 12000); c.clip()
      drawRealm(c, f, s0, { kind, t: sp.t, cast: sp.cast + (sd > 0 ? 1 : 0) }, a); c.restore() }
    c.save(); c.globalAlpha = a; const fy = s0.floorY ?? (f.y + (f.h || 110))                 // the tear down the middle
    for (let y = fy + 40; y > fy - 1400; y -= 12) { const jx = (axHash(sp.cast, y | 0, 41) - 0.5) * 16 + Math.sin((y + sp.t * 5) / 30) * 4
      c.fillStyle = (y / 12 | 0) % 2 ? "#ffffff" : "#c084fc"; c.fillRect(Math.round(sp.x + jx - 3), Math.round(y), 6, 12) }
    c.restore() }
  const s = s0; if (!c || !s || !s.ult || s.ult.phase === "opener" || !s.ult.home) return
  const t = s.ult.t, a = Math.max(0, Math.min(1, t / 8) * Math.min(1, (AX_ULT.END - t) / 8))
  const x0 = s.ult.home.x + (f.w || 60) / 2, y0 = s.ult.home.y
  c.save(); c.globalAlpha = 0.82 * a; c.fillStyle = "#02030a"; c.fillRect(-4000, -4000, 16000, 12000)
  c.globalAlpha = a
  for (let i = 0; i < 140; i++) {
    const sx = x0 + (axHash(s.ult.cast, i, 1) - 0.5) * 1800, sy = y0 + (axHash(s.ult.cast, i, 2) - 0.75) * 900
    const tw = (axHash(s.ult.cast, i, 3) * 60 + t) % 60 < 30 ? 1 : 0.55, k = axHash(s.ult.cast, i, 4) < 0.15 ? 3 : 2
    c.globalAlpha = a * tw; c.fillStyle = axHash(s.ult.cast, i, 5) < 0.2 ? "#c4b5fd" : "#ffffff"; c.fillRect(Math.round(sx), Math.round(sy), k, k)
  }
  c.restore()
}
// REALITY REWRITE backdrop: the whole stage becomes deep SPACE (stars, a ringed planet, the Earth, a moon-rock floor) or
// the middle of the OCEAN (sky, open sea horizon, swell, light shafts, a water floor). World space, under the fighters.
function drawRealm(c, f, s, rec = null, alpha = null) {
  const r = rec || s.realm, t = r.t, a = alpha ?? Math.max(0, Math.min(1, t / 14) * Math.min(1, (AX_GOD.reality.DUR - t) / 20))
  if (!(a > 0)) return
  const fy = s.floorY ?? (f.y + (f.h || 110)), x0 = cx(f), L = x0 - 2600, W = 5200
  c.save(); c.globalAlpha = a
  if (r.kind === "space") {
    const g = c.createLinearGradient ? c.createLinearGradient(0, fy - 900, 0, fy) : null
    if (g) { g.addColorStop(0, "#02010a"); g.addColorStop(0.7, "#0b0a2a"); g.addColorStop(1, "#1e1b4b"); c.fillStyle = g } else c.fillStyle = "#05041a"
    c.fillRect(L, fy - 2400, W, 2400)
    for (let i = 0; i < 260; i++) { const sx = L + axHash(r.cast, i, 11) * W, sy = fy - 40 - axHash(r.cast, i, 12) * 1300
      c.globalAlpha = a * ((axHash(r.cast, i, 13) * 50 + t) % 50 < 25 ? 1 : 0.5); c.fillStyle = axHash(r.cast, i, 14) < 0.2 ? "#c4b5fd" : "#ffffff"
      const k = axHash(r.cast, i, 15) < 0.1 ? 3 : 2; c.fillRect(Math.round(sx), Math.round(sy), k, k) }
    c.globalAlpha = a
    const px = x0 + 380, py = fy - 330                                      // a ringed planet
    c.fillStyle = "#7c3aed"; c.beginPath?.(); c.arc?.(px, py, 90, 0, Math.PI * 2); c.fill?.()
    c.fillStyle = "#a78bfa"; c.beginPath?.(); c.arc?.(px - 22, py - 22, 60, 0, Math.PI * 2); c.fill?.()
    c.strokeStyle = "#fde68a"; c.lineWidth = 6; c.beginPath?.(); c.ellipse?.(px, py, 170, 34, -0.3, 0, Math.PI * 2); c.stroke?.()
    const ex = x0 - 460, ey = fy - 360                                      // the Earth, far away
    c.fillStyle = "#1d4ed8"; c.beginPath?.(); c.arc?.(ex, ey, 54, 0, Math.PI * 2); c.fill?.()
    c.fillStyle = "#22c55e"; c.fillRect(ex - 24, ey - 18, 26, 18); c.fillRect(ex + 6, ey + 6, 22, 16)
    c.fillStyle = "#57534e"; c.fillRect(L, fy, W, 900)                       // moon-rock floor
    c.fillStyle = "#a8a29e"; c.fillRect(L, fy, W, 6)
    for (let i = 0; i < 40; i++) { c.fillStyle = "#44403c"; const kx = L + axHash(r.cast, i, 16) * W, kw = 30 + axHash(r.cast, i, 17) * 90; c.fillRect(Math.round(kx), fy + 14 + Math.round(axHash(r.cast, i, 18) * 40), Math.round(kw), 8) }
  } else {                                                                    // THE BOTTOM OF THE OCEAN: dark water, light shafts, seabed
    const g = c.createLinearGradient ? c.createLinearGradient(0, fy - 1100, 0, fy) : null
    if (g) { g.addColorStop(0, "#0c4a6e"); g.addColorStop(0.55, "#082f49"); g.addColorStop(1, "#020617"); c.fillStyle = g } else c.fillStyle = "#082f49"
    c.fillRect(L, fy - 2400, W, 2400)
    for (let i = 0; i < 7; i++) { c.globalAlpha = a * (0.10 + 0.05 * Math.sin(t / 30 + i)); c.fillStyle = "#7dd3fc"     // light shafts from far above
      const sx = x0 - 1000 + i * 320 + Math.sin(t / 50 + i) * 40; c.beginPath?.(); c.moveTo?.(sx, fy - 1300); c.lineTo?.(sx + 70, fy - 1300); c.lineTo?.(sx + 200, fy); c.lineTo?.(sx + 90, fy); c.fill?.() }
    c.globalAlpha = a
    for (let i = 0; i < 26; i++) { const kx = L + 400 + axHash(r.cast, i, 51) * (W - 800), kh = 120 + axHash(r.cast, i, 52) * 260   // kelp
      for (let y = 0; y < kh; y += 10) { c.fillStyle = y % 20 ? "#166534" : "#15803d"; c.fillRect(Math.round(kx + Math.sin((y + t * 2) / 40 + i) * (y / 18)), Math.round(fy - y - 10), 8, 10) } }
    for (let i = 0; i < 70; i++) { const bx = L + axHash(r.cast, i, 53) * W, sp = 0.6 + axHash(r.cast, i, 54) * 1.4   // rising bubbles
      const by = fy - ((axHash(r.cast, i, 55) * 1200 + t * sp * 2) % 1200); c.fillStyle = "#bae6fd"; c.fillRect(Math.round(bx + Math.sin((by) / 30) * 5), Math.round(by), 4, 4) }
    c.fillStyle = "#a16207"; c.fillRect(L, fy, W, 900)                       // seabed sand + rocks
    c.fillStyle = "#ca8a04"; c.fillRect(L, fy, W, 5)
    for (let i = 0; i < 40; i++) { c.fillStyle = "#3f3f46"; const kx = L + axHash(r.cast, i, 56) * W; c.fillRect(Math.round(kx), fy - 14, 30 + Math.round(axHash(r.cast, i, 57) * 60), 16) }
  }
  c.restore()
}
// COUNCIL OF THREE silhouettes: his own idle frame, tinted red (Bellicus) / blue (Serena), floating either side. Render-only;
// the tinted copies are cached canvases (browser only — a no-op under node).
const _tint = {}
let _axImg = null
function tintedAlienX(col) {
  if (typeof document === "undefined" || typeof Image === "undefined") return null
  if (!_axImg) { _axImg = new Image(); _axImg.src = ALIENX.sheetPath }
  if (!_axImg.complete || !_axImg.naturalWidth) return null
  if (_tint[col]) return _tint[col]
  const cv = document.createElement("canvas"), w = ALIENX_GEOM.cellW, h = ALIENX_GEOM.cellH; cv.width = w; cv.height = h
  const x = cv.getContext("2d"); x.drawImage(_axImg, 0, 0, w, h, 0, 0, w, h); x.globalCompositeOperation = "source-atop"; x.globalAlpha = 0.7; x.fillStyle = col; x.fillRect(0, 0, w, h)
  return (_tint[col] = cv)
}
function drawGodFx(c, f, s, frame, opp) {
  const co = s.council
  if (co) { const a = Math.min(1, co.t / 16, (AX_GOD.council.DUR - co.t) / 20), face = f.facing || 1, H = (f.h || 110) * 1.35, k = H / ALIENX_GEOM.cellH, Wd = ALIENX_GEOM.cellW * k
    const pb = personaOf(f, "bellicus"), ps = personaOf(f, "serena")
    for (const [col, side, name] of [[pb.tint, -1, pb.label], [ps.tint, 1, ps.label]]) {
      const bx = cx(f) + side * face * 95, by = f.y + (f.h || 110) - H - 30 + Math.sin((frame + side * 20) / 14) * 6
      const img = tintedAlienX(col)
      c.globalAlpha = 0.72 * a
      if (img) { c.save(); c.translate(bx, 0); c.scale(face, 1); c.drawImage(img, -Wd / 2, by, Wd, H); c.restore() }
      else { c.fillStyle = col; c.fillRect(Math.round(bx - 18), Math.round(by + 20), 36, Math.round(H - 30)) }
      drawPixelRing(c, bx, by + H * 0.35, 26 + (frame % 30), col, 3, frame)
      c.globalAlpha = a; c.font = "bold 10px Arial"; c.textAlign = "center"; c.fillStyle = col; c.fillText?.(name, bx, by + 4)
    }
    c.globalAlpha = 1 }
  if (s.puppet && opp) { const hx = cx(f), hy = f.y + (f.h || 110) * 0.4, ox = cx(opp), oy = opp.y + 6
    for (const dx of [-14, 0, 14]) { const n = 24; for (let i = 0; i <= n; i++) { const q = i / n, sag = Math.sin(q * Math.PI) * 30
      c.fillStyle = i % 2 ? "#c084fc" : "#f5f3ff"; c.fillRect(Math.round(hx + (ox + dx - hx) * q - 1), Math.round(Math.min(hy, oy) - 40 + (oy - Math.min(hy, oy) + 40) * q * q - sag * 0.2 - 1), 3, 3) } }
    drawVoidGlyph(c, ox, oy - 22, 2, frame)
    c.font = "bold 11px Arial"; c.textAlign = "center"; c.fillStyle = "#e9d5ff"; c.fillText?.("PUPPET", ox, oy - 40) }
  if (s.rewrite && opp && opp._lastDrawX != null) { const ox = opp._lastDrawX + (opp._lastDrawW || 60) / 2, oy = (opp._lastDrawY ?? opp.y) + 30
    for (let i = 0; i < 10; i++) { c.fillStyle = i % 3 ? "#f0abfc" : "#22d3ee"; c.fillRect(Math.round(ox + (axHash(s.rewrite.t >> 2, i, 21) - 0.5) * 90), Math.round(oy + axHash(s.rewrite.t >> 2, i, 22) * 80), 6 + (i % 3) * 3, 3) }
    c.font = "bold 10px Arial"; c.textAlign = "center"; c.fillStyle = "#f0abfc"; c.fillText?.("REWRITTEN", ox, oy - 26) }
  const realmFx = (kind, rec) => { if (!opp || opp._lastDrawX == null) return
    const ox = opp._lastDrawX + (opp._lastDrawW || 60) / 2, oy = opp._lastDrawY ?? opp.y, oh = opp.h || 110
    if (kind === "ocean") { for (let i = 0; i < 10; i++) { const k = ((frame * 2 + i * 23) % 90) / 90; c.globalAlpha = 1 - k; c.fillStyle = "#e0f2fe"
        c.fillRect(Math.round(ox - 12 + axHash(i, 0, 61) * 24 + Math.sin(frame / 8 + i) * 4), Math.round(oy + 20 - k * 90), 4 + (i % 2) * 2, 4 + (i % 2) * 2) }
      c.globalAlpha = 0.22 + 0.1 * Math.sin(frame / 6); c.strokeStyle = "#0ea5e9"; c.lineWidth = 6
      const sq = 6 + Math.sin(frame / 5) * 4; c.strokeRect(Math.round(ox - 40 + sq), Math.round(oy + sq), Math.round(80 - sq * 2), Math.round(oh * 0.9 - sq * 2)) }   // the pressure closing in
    else { for (let i = 0; i < 6; i++) { const k = ((frame + i * 11) % 60) / 60; c.globalAlpha = (1 - k) * 0.8; c.fillStyle = "#e2e8f0"
        c.fillRect(Math.round(ox + (opp.facing || 1) * (14 + k * 30)), Math.round(oy + 16 - k * 12 + i), 3, 3) }       // last breath freezing in the vacuum
      c.globalAlpha = 0.18 + 0.12 * Math.sin(frame / 4); c.fillStyle = "#ef4444"; c.fillRect(Math.round(ox - 34), Math.round(oy), 68, Math.round(oh * 0.9)) }
    c.globalAlpha = 1; c.font = "bold 11px Arial"; c.textAlign = "center"; c.fillStyle = kind === "ocean" ? "#7dd3fc" : "#fca5a5"
    c.fillText?.(kind === "ocean" ? "CRUSHING DEPTH" : "SUFFOCATING", ox, oy - 30)
    if (rec.hurtAt != null && rec.t - rec.hurtAt < 14) { c.fillStyle = "#fef2f2"; c.fillText?.("▼", ox + 26, oy - 4 - (rec.t - rec.hurtAt) * 2) } }
  if (s.realm && s.realm.t > 20) realmFx(s.realm.kind, s.realm)
  if (s.split && opp) realmFx(cx(opp) < s.split.x ? "space" : "ocean", s.split)
  if (s.recast && opp && opp._lastDrawX != null) { const ox = opp._lastDrawX + (opp._lastDrawW || 60) / 2, oy = opp._lastDrawY ?? opp.y
    if (s.recast.t < 24) { c.globalAlpha = 1 - s.recast.t / 24; for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? "#f0abfc" : "#22d3ee"
      c.fillRect(Math.round(ox + (axHash(s.recast.cast, i, 71) - 0.5) * 160), Math.round(oy + axHash(s.recast.cast, i, 72) * 140), 30 + (i % 4) * 12, 4) }
      drawPixelRing(c, ox, oy + 50, 20 + s.recast.t * 6, "#ffffff", 5, frame); c.globalAlpha = 1 }
    c.font = "bold 11px Arial"; c.textAlign = "center"; c.fillStyle = "#f0abfc"
    c.fillText?.(`RECAST → ${String(s.recast.name || "").toUpperCase()}  ${Math.ceil((AX_GOD.recast.DUR - s.recast.t) / 60)}s`, ox, oy - 44) }
  const hd = s.hand
  if (hd && opp) { const hx = cx(f), hy = f.y + (f.h || 110) * 0.45
    if (hd.phase === "walk") { c.globalAlpha = 0.5; for (let i = 1; i <= 4; i++) { c.fillStyle = "#e9d5ff"; c.fillRect(Math.round(hx - hd.face * i * 16 - 2), Math.round(f.y + (f.h || 110) - 6), 6, 4) } c.globalAlpha = 1
      c.font = "bold 11px Arial"; c.textAlign = "center"; c.fillStyle = "#fde68a"; c.fillText?.("GOD'S HAND", hx, f.y - 16) }
    else { const ox = cx(opp), oy = opp.y + 16
      c.fillStyle = "#f8fafc"; c.fillRect(Math.round(Math.min(hx, ox)), Math.round(oy), Math.round(Math.abs(ox - hx)), 6)     // the arm, out to the throat
      const d = hd.snapAt != null ? hd.t - hd.snapAt : 99
      if (d < 10) { c.globalAlpha = 1 - d / 10; drawPixelRing(c, ox, oy, 16 + d * 5, "#ffffff", 5, frame)
        c.font = "bold 16px Arial Black, Arial"; c.textAlign = "center"; c.fillStyle = "#fef08a"; c.fillText?.("SNAP!", ox, oy - 26 - d * 2); c.globalAlpha = 1 } } }
  if (s.realm && s.realm.t < 30) { c.globalAlpha = 1 - s.realm.t / 30; drawPixelRing(c, cx(f), f.y + (f.h || 110) / 2, 40 + s.realm.t * 30, "#ffffff", 6, frame); c.globalAlpha = 1 }
}
// render-only deterministic hash (cast id, index, axis) → [0, 1)
function axHash(a, b, c) {
  let h = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) >>> 0
  h = Math.imul(h ^ ((b | 0) + 0x27d4eb2f), 0xcc9e2d51) >>> 0
  h = Math.imul(h ^ ((c | 0) + 0x165667b1), 0x1b873593) >>> 0
  h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13
  return (h >>> 0) / 4294967296
}
// 7×7 pixel void glyph (white ring, black core, violet rim) — procedural, render-only
export function drawVoidGlyph(c, x, y, k = 3, frame = 0) {
  const rows = [".vwwwv.", "vw...wv", "w.bbb.w", "w.b.b.w", "w.bbb.w", "vw...wv", ".vwwwv."]
  const pal = { w: "#f8fafc", v: (frame >> 3) % 2 ? "#a855f7" : "#c084fc", b: "#030712" }
  for (let r = 0; r < rows.length; r++) for (let i = 0; i < rows[r].length; i++) {
    const ch = rows[r][i]; if (ch === ".") continue
    c.fillStyle = pal[ch]; c.fillRect(Math.round(x + (i - 3.5) * k), Math.round(y + (r - 3.5) * k), k, k)
  }
}
