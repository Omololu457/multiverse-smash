// dnaScan.js — DNA SCAN (2026-11-24, owner request): Ben, Albedo and Kevin can SCAN the opponent and turn into them.
//   ↓ + U   SCAN (ultimate, 100 meter) — a frozen cinematic: the Omnitrix / Ultimatrix beam scans the foe (Kevin absorbs
//           their DNA). The foe becomes a 6th alien for the REST OF THE MATCH (one stored DNA slot; a new scan replaces it).
//   ↓↓ then U  THE 6TH ALIEN (2026-11-25, owner request): the scanned foe sits on the Omnitrix dial like any other alien —
//           ↓↓ then U transforms (from human OR straight from another alien), ↓↓ then ; turns back, and while wearing the
//           copy ↓↓ then J / K / L / O / P drops it and dials that alien. (A single ↓ + U is still the SCAN.)
//   U + L   TRANSFORM into the scanned form (25 meter, 20 s, then the device times out — 4 s recharge). U + L again while
//           transformed = turn back early. The copy is the FULL kit (normals / specials / forms / ultimate), drawn in the
//           copier's own colour scheme with the copier's badge on the chest (dnaScanFx.js).
// Engine: the same field-swap Chrollo's Skill Hunter / the Transformation Jutsu use, with its own state (f._dna) so it never
// touches theirs. Input arrives from the very top of game.js updateMovementInput (dnaScanTick) on the RAW pad/keys; presses
// it takes are swallowed with the squad mask (f._squadEat) and a held-back U is re-injected (f._squadInject), the same
// contract as the Thunder Megazord's U + L. Cinematics go through cineRegistry (freeze + screen pass) → no other game.js hooks.
// Deterministic: no Math.random / wall clock in the simulation.
import { characters } from './characters.js'
import { registerFreezeCine } from './cineRegistry.js'
import { readRawControlsUnmasked, clearInputBuffer } from './input.js'
import { revertToHuman } from './fighters.js'
import { revertEdoTensei, revertTransformJutsu, revertSkillHunter } from './abilities.js'
import { kevinForm } from './kevinState.js'
import { DNA_SCENE, DNA_PULSES, DNA_FIGHTERS, dnaPreload } from './dnaScanFx.js'

export const DNA = {
  dialTap: 16, dialArm: 18,   // ↓↓ dial: same windows as the Omnitrix menu (game.js OMX_DOUBLE_TAP_WINDOW / OMX_ARM_WINDOW)
  scanCost: 100, morphCost: 25, duration: 20 * 60, recharge: 4 * 60, chord: 4,
  scanTotal: 112, scanLock: 84, morphTotal: 76, morphSwap: 40,
}
const SCANNERS = { ben10: 'ben', albedo: 'albedo', kevin_levin: 'kevin' }
const NO_COPY = new Set(['ben10', 'albedo'])   // the Omnitrix can't sample another Omnitrix wielder
const EXTRA_STASH = ['_skinAnim', '_recolorTag', '_baseSkinAnim', '_benTheme', 'omnitrix', 'currentForm', 'transformIndex']

const LIVE = new Set()
const ctrX = f => f.x + (f.w || 60) / 2

// base (selected) character of a fighter that may itself be wearing someone else's kit
function baseKey(f) {
  if (!f) return ''
  if (f._dna?.active && f._dna.stash) return String(f._dna.stash.rosterKey || '').toLowerCase()
  if (f._shActive && f._shStash) return String(f._shStash.rosterKey || '').toLowerCase()
  if (f._tjActive && f._tjStash?.rosterKey) return String(f._tjStash.rosterKey).toLowerCase()
  if (f._edoActive && f._edoStash?.rosterKey) return String(f._edoStash.rosterKey).toLowerCase()
  return String(f.rosterKey || '').toLowerCase()
}
function scanTarget(f, opp) {
  if (!opp || opp === f || opp.eliminated) return null
  const key = baseKey(opp)
  if (!key || NO_COPY.has(key) || key === f._dna.base || !characters[key]) return null
  if (opp._canvasHeightFrac) return null
  return key
}
function free(f) {
  return !((f.hitstun || 0) > 0) && !((f.blockstun || 0) > 0) && !f.knockdownState && !f.eliminated && (f.health || 0) > 0 && !f._tauntPlaying
}
function spend(f, n) {
  if (f.infiniteEnergy) return true
  if ((f.energy || 0) < n) return false
  f.energy = Math.max(0, (f.energy || 0) - n)
  if (f.omnitrix && typeof f.omnitrix.power === 'number') f.omnitrix.power = Math.max(0, f.omnitrix.power - n)
  return true
}
function snapKeys(r) { return { block: !!r.block, light: !!r.light, heavy: !!r.heavy, special: !!r.special, grab: !!r.grab, charge: !!r.charge } }
function eat(f, ...keys) { f._squadEat = { ...(f._squadEat || {}) }; for (const k of keys) f._squadEat[k] = true }

// ── the swap ──────────────────────────────────────────────────────────────────────────────────────────────────────────
// a held-back / re-injected U belongs to the body it was pressed in — never let it land on the other one
function dropPending(f) {
  const d = f._dna; if (d) { d.hold = null; d.injected = false; d.uAt = -99 }
  f._squadInject = null
  if (f._squadEat) { delete f._squadEat.ultimate; if (!Object.keys(f._squadEat).length) f._squadEat = null }
}
function clearTransient(f) {
  f.attacking = false; f.currentMove = null; f.currentAttack = null
  f._spriteCastMove = null; f._spriteCastTimer = 0; f.isCharging = false
  f._rekkaNext = null; f._cmdHitLanded = false; f._cmdPrevHeavy = false; f._cmdPrevLight = false
  const h = f.spriteHandler; if (h) { h.currentAction = null; h.frameIndex = 0; h.frameTimer = 0; h.locked = false }
}
function cleanseForms(f) {
  f._susanooStage = 0; f._susanooTimer = 0; f._susanooActive = false; f._suppressUltCooldown = false
  f._itachiSusanoo = false; f._itachiSusanooTimer = 0; f._mangekyouActive = false
  f._godspeedActive = false; f._godspeedTrail = null; f._flashTimeActive = false; f._ftTrail = null; f._oppTimeScale = null
  f.attackSpeedMultiplier = 1
  f._canvasHeightFrac = null; f._rooted = false; f.isLaunched = false; f._flightActive = false
}
// FULL-BODY copy. game.js registers a factory that builds the target EXACTLY as a round start does (createFighter spreads
// the whole character def + derives speed / jump / size / dash / multipliers, applySkin loads the art, per-character
// setup like Tobirama's Edo vessel). The copier then takes every KIT / IDENTITY field of that body — so every
// character-specific system (gated on rosterKey or on any field of the character def) runs the opponent's full kit.
// Live state (position, health, meter, combo, stun, inputs, AI…) stays the copier's own. Only the fields the swap
// touched are stashed and restored.
let FACTORY = null
const KEEP_NEW = /^_(dna|squadEat|squadInject|ai|cpu|net|lab|harness|last|replay|mirror|input|omx|ben)|^(teleportFlash|energyDrainPerFrame|kiDrainPerSecond)$/i
export function setDnaFighterFactory(fn) { FACTORY = fn }
const LIVE_KEYS = new Set(['x', 'y', 'vx', 'vy', 'facing', 'side', 'controls', 'playerNumber', 'health', 'maxHealth', 'energy', 'anchor', 'groundY',
  'benExperimental', 'selectedAliens', 'hitstun', 'blockstun', 'hitstop', 'attackCooldown', 'currentAttack', 'attacking', 'currentMove',
  'currentMoveData', 'moveTimer', 'movePhase', 'hasHitThisMove', 'isBlocking', 'grounded', 'onGround', 'isLaunched', 'airHits', 'maxAirHits',
  'comboCounter', 'comboTimer', 'comboBreakStocks', 'directionHistory', 'motionHistory', 'teleportFlash', 'invulnTimer', 'colorFlash',
  'parryFlash', 'armorFlash', 'clashFlash', 'leftTapTime', 'rightTapTime', 'isGrabbed', 'grabTimer', 'grabInputBuffer', 'knockdownState',
  'knockdownTimer', 'techRoll', 'wallBounce', 'airDashCount', 'airDashing', 'airDashTimer', 'attackBox', 'dashTimer', 'dashCooldown',
  'jumpsUsed', 'jumpCount', 'jumpHeld', 'juggleCount', 'infiniteEnergy', '_dna', '_dnaScheme', '_dnaSheetLive', '_aiControlled'])
function buildBody(f, key, opp) {
  const oppSkin = opp && baseKey(opp) === key ? opp.skinId : null
  if (FACTORY) { try { const t = FACTORY(key, f, oppSkin); if (t) return t } catch (e) { console.warn('[dna] body factory failed', e) } }
  const T = characters[key]                                // fallback (no factory: unit harness) — the def itself
  return { ...T, rosterKey: key, maxEnergy: T.stats?.maxEnergy || 100, dashTeleport: !!T.movement?.dashTeleport, runWhenAdvancing: !!T.movement?.runWhenAdvancing,
    currentForm: T.transformationOrder?.[0] || 'base', transformIndex: 0 }
}
export function applyDnaForm(f, key, opp = null) {
  const d = f._dna, T = characters[key]
  if (!d || !T || d.active) return false
  if (f.omnitrix && f.transformed) { try { revertToHuman(f) } catch (_) {} }   // Ben/Albedo: drop the current alien first
  const body = buildBody(f, key, opp)
  const stash = {}, has = {}
  d.pre = new Set(Object.keys(f))   // fields that existed before the copy — anything the copy's systems ADD is dropped on revert
  const take = k => { if (!(k in stash)) { stash[k] = f[k]; has[k] = Object.prototype.hasOwnProperty.call(f, k) } }
  // the copier's OWN character-def fields that the target doesn't have go away for the duration (Ben's omnitrix config…)
  const own = characters[d.base] || {}
  for (const k of Object.keys(own)) if (!LIVE_KEYS.has(k) && !(k in body)) { take(k); delete f[k] }
  for (const k of EXTRA_STASH) take(k)
  take('damageMultiplier'); take('defenseMultiplier')
  const oldH = f.h || 100
  for (const k of Object.keys(body)) { if (LIVE_KEYS.has(k)) continue; take(k); f[k] = body[k] }
  // feet stay on the same line when the body height changes
  if (body.h && body.h !== oldH) f.y = (f.y || 0) + oldH - body.h
  d.stash = stash; d.has = has
  f.name = T.name || key
  f._benTheme = null
  f.omnitrix = null                                   // the Omnitrix machinery sleeps while wearing the sample
  f.energy = Math.min(f.energy || 0, f.maxEnergy || 100)    // the pool carries over (no free full bar)
  clearTransient(f)
  f._dnaScheme = d.scheme
  d.active = true; d.timer = DNA.duration; d.total = DNA.duration; d.formKey = key
  f.ultimateCooldown = 0
  dropPending(f)
  try { clearInputBuffer(f) } catch (_) {}
  f.teleportFlash = 14
  LIVE.add(f)
  return true
}
// FORCED BODY SWAP (2026-11-30, Alien X's RECAST BEING): ANY fighter is rewritten into another character for `frames`, then
// turned back — the same full-body swap as the DNA copy, but with no copier: no Omnitrix colours (drawn as the real character),
// no scan / dial inputs (dnaScanTick only runs its timer), and a fighter that had no DNA state gets it removed again after.
export function forceDnaForm(f, key, frames = 600) {
  if (!f || !characters[key] || f.eliminated || f._shActive || f._tjActive || f._edoActive || f._canvasHeightFrac) return false
  const own = !f._dna
  if (own) f._dna = { base: baseKey(f), scheme: null, scanKey: null, scanName: '', active: false, timer: 0, total: frames, cd: 0, t: 0, pu: false, pl: false, uAt: -99, lAt: -99, lEnergy: 0, hold: null, injected: false }
  const d = f._dna
  if (d.active || cine.active) { if (own) delete f._dna; return false }
  const keepScheme = d.scheme; d.scheme = null
  d.forced = true; d.forcedOwn = own; d.forcedScheme = keepScheme
  if (!applyDnaForm(f, key, null)) { d.forced = false; d.scheme = keepScheme; if (own) delete f._dna; return false }
  d.timer = d.total = frames
  return true
}
export const isForcedDnaForm = f => !!(f?._dna?.forced && f._dna.active)
export function revertDnaForm(f, why = 'manual') {
  const d = f?._dna
  if (!d?.active || !d.stash) return false
  // a body swap the COPY started (Tobirama's Edo Tensei vessel, Naruto-universe Transform Jutsu, Chrollo's Skill Hunter)
  // unwinds first, so its own stash lands on the copy — then the copy's stash restores the copier
  try { if (f._edoActive) revertEdoTensei(f) } catch (_) {}
  try { if (f._tjActive) revertTransformJutsu(f) } catch (_) {}
  try { if (f._shActive) revertSkillHunter(f) } catch (_) {}
  const s = d.stash, has = d.has || {}
  cleanseForms(f)
  f.energyDrainPerFrame = null; f.kiDrainPerSecond = 0   // a copied form's meter drain never follows the copier home
  const oldH = f.h || 100
  for (const k of Object.keys(s)) { if (has[k] === false) delete f[k]; else f[k] = s[k] }
  // runtime state the COPIED character's systems created during the form (form timers, stances, drains, summon refs…)
  if (d.pre) for (const k of Object.keys(f)) if (!d.pre.has(k) && !LIVE_KEYS.has(k) && !KEEP_NEW.test(k)) delete f[k]
  d.pre = null
  if (f.h && f.h !== oldH) f.y = (f.y || 0) + oldH - f.h
  f.energy = Math.min(f.energy || 0, f.maxEnergy || 100)
  clearTransient(f)
  f._dnaScheme = null; f._dnaSheetLive = false
  d.active = false; d.stash = null; d.has = null; d.timer = 0; d.cd = DNA.recharge
  dropPending(f)
  if (f.omnitrix && why === 'timeout') f.omnitrix.timeoutCooldown = Math.max(f.omnitrix.timeoutCooldown || 0, 60)
  try { clearInputBuffer(f) } catch (_) {}
  f.teleportFlash = 14
  if (f.omnitrix) f._benSfx = why === 'timeout' ? 'ben_timeout' : 'ben_revert'
  DNA_PULSES.push({ f, scheme: d.scheme, k: 0, total: 30 })
  LIVE.delete(f)
  if (d.forced) { d.forced = false; d.scheme = d.forcedScheme ?? d.scheme; if (d.forcedOwn) { delete f._dna; DNA_FIGHTERS.delete(f) } }   // a forced swap leaves no DNA state behind
  return true
}

// ── cinematics (frozen) ───────────────────────────────────────────────────────────────────────────────────────────────
const cine = { active: false }
const sfx = (ctx, id, gain = 0.8) => { try { ctx?.sound?.playJuiceSfx?.(id, { gain }) } catch (_) {} }
const ben = (ctx, id) => { try { ctx?.sound?.playBen10?.(id, 1, 7) } catch (_) {} }
function startCine(kind, f, t, key) {
  const T = characters[key] || {}
  Object.assign(cine, { active: true, kind, k: 0, f, t, key, cam: null, camSaved: null, done: false })
  Object.assign(DNA_SCENE, { active: true, kind, k: 0, total: kind === 'scan' ? DNA.scanTotal : DNA.morphTotal, caster: f, target: t,
    scheme: f._dna.scheme, name: T.name || key, portrait: T.portrait || null, lockAt: DNA.scanLock, swapAt: DNA.morphSwap })
  dnaPreload(T.portrait)
  f.attacking = false; f.currentAttack = null; f.currentMove = null; f.vx = 0
  f._spriteCastMove = f.omnitrix ? 'transform' : null; f._spriteCastTimer = f.omnitrix ? 40 : 0
}
function endCine() {
  const cam = cine.cam, sv = cine.camSaved
  if (cam && sv) { cam.maxZoom = sv.maxZoom; cam.maxZoomStep = sv.maxZoomStep }
  if (cine.f) { cine.f._spriteCastMove = null; cine.f._spriteCastTimer = 0; cine.f.attackCooldown = Math.max(cine.f.attackCooldown || 0, 10) }
  for (const k of Object.keys(cine)) delete cine[k]
  cine.active = false
  DNA_SCENE.active = false; DNA_SCENE.caster = DNA_SCENE.target = null
}
function update(ctx = {}) {
  if (!cine.active) return
  const f = cine.f, t = cine.t, k = cine.k, cam = ctx.camera
  if (!f) return endCine()
  if (cam && !cine.cam) { cine.cam = cam; cine.camSaved = { maxZoom: cam.maxZoom, maxZoomStep: cam.maxZoomStep }; cam.maxZoom = 1.7; cam.maxZoomStep = 0.05 }
  if (cine.kind === 'scan') {
    if (k === 0) { ben(ctx, 'ben_transform'); sfx(ctx, 'charge_hum_rise', 0.7); cam?.shake?.(2, 12) }
    if (k === 18) sfx(ctx, 'energy_tone_hold', 0.65)
    if (k === 30 || k === 60) sfx(ctx, 'warp_wobble_01', 0.5)
    if (k === DNA.scanLock) {
      sfx(ctx, 'impact_crack_01', 0.8); ben(ctx, 'ben_swap'); cam?.shake?.(8, 14)
      const d = f._dna; d.scanKey = cine.key; d.scanName = characters[cine.key]?.name || cine.key; d.scans = (d.scans || 0) + 1
    }
    if (cam?.focusOnFighter) { if (k < 16) cam.focusOnFighter(f, 1.3); else if (k < DNA.scanLock + 6 && t) { cam.focusOnFighter(t, 1.25 + 0.25 * Math.min(1, (k - 16) / 50)) } else cam.focusBetween ? cam.focusBetween(f, t || f, 1.0) : cam.focusOnFighter(f, 1.0) }
    if (++cine.k > DNA.scanTotal) endCine()
  } else {
    if (k === 0) { ben(ctx, 'ben_transform'); sfx(ctx, 'sting_pitch_rise_hold', 0.6) }
    if (k === 14) sfx(ctx, 'charge_swell_riser', 0.75)
    if (k === DNA.morphSwap) { applyDnaForm(f, cine.key, cine.t); sfx(ctx, 'boom_medium_01', 0.85); ben(ctx, 'ben_swap'); cam?.shake?.(14, 18) }
    if (cam?.focusOnFighter) cam.focusOnFighter(f, k < DNA.morphSwap + 10 ? 1.25 + 0.35 * Math.min(1, k / DNA.morphSwap) : 1.6 - 0.6 * Math.min(1, (k - DNA.morphSwap - 10) / 24))
    if (++cine.k > DNA.morphTotal) endCine()
  }
  DNA_SCENE.k = cine.k
}
function clear() {
  if (cine.active) { if (cine.kind === 'morph' && cine.k <= DNA.morphSwap && cine.f) { /* never swapped: refund nothing, just drop */ } endCine() }
  for (const f of [...LIVE]) revertDnaForm(f, 'reset')
  for (const f of DNA_FIGHTERS) { if (f._dna) { f._dna.cd = 0; dropPending(f) } }
  DNA_PULSES.length = 0
}
registerFreezeCine('dna_scan', { active: () => !!cine.active, update, clear })
export const clearDnaForms = clear   // training reset (game.js resetTraining): drop any copy + a running scan / morph cinematic; the stored scan stays

// ── per-frame input + timers (game.js updateMovementInput, top) ───────────────────────────────────────────────────────
export function dnaScanTick(f, opp) {
  if (!f) return
  if (!f._dna) {
    const id = SCANNERS[String(f.rosterKey || '').toLowerCase()]
    if (!id) return
    f._dna = { base: String(f.rosterKey).toLowerCase(), scheme: id, scanKey: null, scanName: '', active: false, timer: 0, total: DNA.duration, cd: 0, t: 0, pu: false, pl: false, uAt: -99, lAt: -99, lEnergy: 0, hold: null, injected: false }
    DNA_FIGHTERS.add(f)
  }
  const d = f._dna
  d.t++
  d.stamp = DNA_SCENE.tick = (DNA_SCENE.tick || 0) + 1
  if (d.injected) { f._squadInject = null; d.injected = false }
  if (cine.active) return
  if (d.cd > 0) d.cd--
  if (d.active && --d.timer <= 0) revertDnaForm(f, 'timeout')
  if (d.forced || !f._dna) return                          // a FORCED swap (Alien X): only its timer runs — no scan / dial inputs

  const raw = f._aiControlled ? cpuRaw(f, opp, d) : (readRawControlsUnmasked(f) || {})
  const U = !!raw.ultimate, L = !!raw.special
  const uE = U && !d.pu, lE = L && !d.pl
  d.pu = U; d.pl = L
  if (lE) { d.lAt = d.t; d.lEnergy = f.energy || 0 }
  if (uE) d.uAt = d.t

  // ↓↓ — the Omnitrix dial, as it reaches the 6th (DNA) slot. A fresh ↓ edge within dialTap of the last one arms it.
  const Dn = !!raw.down
  if (Dn && !d.pd) { if (d.t - (d.lastDn ?? -99) <= DNA.dialTap) d.arm = DNA.dialArm; d.lastDn = d.t }
  d.pd = Dn
  if (d.arm > 0) {
    d.arm--
    if (uE && d.scanKey) {                                   // ↓↓ then U — the scanned alien
      d.arm = 0; d.hold = null
      eat(f, 'ultimate', 'down')
      if (!d.active && d.cd <= 0 && free(f) && !(f._kevin && kevinForm(f)) && (f.infiniteEnergy || (f.energy || 0) >= DNA.morphCost)) {
        spend(f, DNA.morphCost)
        startCine('morph', f, opp, d.scanKey)
      }
      return
    }
    if (d.active) {
      const e = k => !!raw[k] && !(d.pk || {})[k]
      if (e('block')) { d.arm = 0; eat(f, 'block'); revertDnaForm(f, 'manual'); d.cd = 0; d.pk = snapKeys(raw); return }   // ↓↓ then ; — back to human
      const slot = ['light', 'heavy', 'special', 'grab', 'charge'].find(e)
      if (slot && d.stash?.omnitrix) {                       // ↓↓ then J/K/L/O/P — drop the copy and dial that alien this same frame
        d.arm = 0; revertDnaForm(f, 'manual'); d.cd = 0
        f._omx = {}; f._omxArm = DNA.dialArm                 // the Omnitrix wakes up armed; its own dial reads this press as the pick
        d.pk = snapKeys(raw); return
      }
    }
  }
  d.pk = snapKeys(raw)

  // ↓ + U — SCAN (not while wearing a sample; Kevin only in his base form)
  if (uE && raw.down && !d.active && free(f) && !f.attacking && !(f.attackCooldown > 0) && !(f._kevin && kevinForm(f))) {
    const key = scanTarget(f, opp)
    if (key && (f.infiniteEnergy || (f.energy || 0) >= DNA.scanCost)) {
      spend(f, DNA.scanCost)
      eat(f, 'ultimate', 'down')
      startCine('scan', f, opp, key)
      return
    }
  }
  if (!d.scanKey) return
  // U + L — TRANSFORM (or turn back). Either order within DNA.chord frames.
  const chord = (uE && (L || d.t - d.lAt <= DNA.chord)) || (lE && (U || (d.hold != null)))
  if (chord) {
    d.hold = null
    if (d.active) { eat(f, 'ultimate', 'special'); revertDnaForm(f, 'manual'); return }
    if (d.cd <= 0 && free(f) && !(f._kevin && kevinForm(f)) && (f.infiniteEnergy || Math.max(f.energy || 0, d.t - d.lAt <= DNA.chord ? d.lEnergy : 0) >= DNA.morphCost)) {
      // L came first and already started a special: cancel it and give its meter back
      if (d.t - d.lAt <= DNA.chord && f.attacking) { f.attacking = false; f.currentAttack = null; f.currentMove = null; f.energy = Math.max(f.energy || 0, d.lEnergy) }
      spend(f, DNA.morphCost)
      eat(f, 'ultimate', 'special')
      startCine('morph', f, opp, d.scanKey)
      return
    }
  }
  // U first (no ↓, no L yet): hold it back up to DNA.chord frames waiting for L; no L → re-inject U so the normal ultimate fires
  if (uE && !raw.down && !L && (d.active || d.cd <= 0)) d.hold = d.t
  if (d.hold != null) {
    if (d.t - d.hold < DNA.chord && U) { eat(f, 'ultimate'); return }
    d.hold = null
    if (f._squadEat) { delete f._squadEat.ultimate; if (!Object.keys(f._squadEat).length) f._squadEat = null }
    if (U || d.t - d.uAt <= DNA.chord + 1) { f._squadInject = { ultimate: true }; d.injected = true }
  }
}

// CPU: scan when the meter is full and the foe is close; transform when the device is ready; turn back near the end
function cpuRaw(f, opp, d) {
  const r = {}
  if (!opp || d.t % 20) return r
  const dist = Math.abs(ctrX(opp) - ctrX(f)), h = ((d.t / 20) * 2654435761 >>> 0) % 100
  if (!d.scanKey && (f.energy || 0) >= DNA.scanCost && dist < 600 && h < 35 && scanTarget(f, opp)) { r.down = true; r.ultimate = true; d.pu = false }
  else if (d.scanKey && !d.active && d.cd <= 0 && (f.energy || 0) >= DNA.morphCost + 20 && h < 25) { r.ultimate = true; r.special = true; d.pu = false; d.pl = false }
  return r
}

export const dnaState = f => f?._dna ? { base: f._dna.base, scanKey: f._dna.scanKey, active: f._dna.active, timer: f._dna.timer, cd: f._dna.cd, rosterKey: f.rosterKey, scheme: f._dnaScheme || null, cine: cine.active ? cine.kind : null } : null
export const dnaCineActive = () => !!cine.active
