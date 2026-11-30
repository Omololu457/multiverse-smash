// Serializable Ben state shared by the device and damage pipeline. No DOM, clocks or RNG.
import { getAlienDefinition } from "./aliens.js"
import { recedeFlood, clearFloodInstant, benFloodDamage, isElectricHit } from "./benFlood.js"   // the generic STORM TIDE flood (Ripjaws); leaf module
export const isBenDevice = f => ["ben10", "albedo"].includes((f?.rosterKey || "").toLowerCase())
// GENERIC READY-FORM HOOK (ADD_ALIEN.md): the active alien's registry entry when it is status "ready", else null.
// Every engine site that used to test `activeAlien === "swampfire"` for a ready-form rule (mods, lunge, power commit,
// knockback weight) now asks this, so a new ready alien needs no engine edit. ben10/albedo-gated → null for everyone else.
export const benReadyForm = f => {
  if (!isBenDevice(f) || !f.transformed || !f.activeAlien) return null
  const d = getAlienDefinition(f.activeAlien)
  return d && d.status === "ready" ? d : null
}
// Optional per-form hooks (absorb before a hit resolves / contact after a hit this fighter owns lands). Both are
// no-ops unless the defender / owner is a ready form that defines the hook.
export function benAlienAbsorb(defender, info) { const d = benReadyForm(defender); return !!(d && d.absorb && d.absorb(defender, info || {})) }
export function benAlienContact(owner, target, info) { const d = benReadyForm(owner); if (d && d.onContact) d.onContact(owner, target, info || {}) }
// Optional per-form body hooks (Megawhatt): hurtbox override (null = ordinary box), body phasing (no push, cross-ups),
// incoming-damage scale (×, after the form defense). All no-ops unless a ready form defines them.
export function benAlienHurtbox(f) { const d = benReadyForm(f); return d && d.hurtbox ? d.hurtbox(f) : null }
export function benAlienPhasing(a, b) { const da = benReadyForm(a), db = benReadyForm(b); return !!((da && da.phasing && da.phasing(a)) || (db && db.phasing && db.phasing(b))) }
export function benAlienIncoming(f) { const d = benReadyForm(f); return d && d.incomingScale ? d.incomingScale(f) : 1 }
// Optional WEAK-POINT hurtbox (Goop's anti-gravity projector): a second small box the form reports via `weakpoint(f)`.
// Tested at the melee + projectile overlap sites alongside the body; `onWeakpoint(f, hit, info)` is told the result
// of every test so the form can attribute the hit (the projector rule wins when both overlap). false for everyone else.
export function benAlienWeakHit(f, box, info) {
  const d = benReadyForm(f); if (!d || !d.weakpoint || !box) return false
  const w = d.weakpoint(f)
  const hit = !!w && box.x < w.x + w.w && box.x + box.w > w.x && box.y < w.y + w.h && box.y + box.h > w.y
  if (d.onWeakpoint) d.onWeakpoint(f, hit, info || {})
  return hit
}
// Optional damage hooks with full context at the one damage choke-point (applyScaledDamage): `damageTaken(f, raw, opts)`
// for damage the form takes, `damageDealt(f, target, raw, opts)` for damage attributed to it (opts.attacker /
// opts.boostFrom). Unlike incomingScale they also see melee (whose defense is pre-applied). raw unchanged otherwise.
// Optional LOW-PROFILE filter (Goop Puddle Form): `evade(f, info)` true = this melee move / projectile misses the BODY
// (info = { move, attacker } or { proj }); the weak point is still tested. false for everyone else.
export function benAlienEvades(f, info) { const d = benReadyForm(f); return !!(d && d.evade && d.evade(f, info || {})) }
// Optional GUARD-BREAK (Eyeguy Unblinking): `guardBreak(owner, target, { proj })` true = this projectile the form OWNS
// ignores the target's held guard for this hit (full damage + hitstun). The form consumes its own state in onContact
// (the projectile is stamped _benGuardBreak). false for everyone else.
export function benAlienGuardBreak(owner, target, info) {
  const d = benReadyForm(owner); if (!d || !d.guardBreak || !d.guardBreak(owner, target, info || {})) return false
  if (info && info.proj) info.proj._benGuardBreak = true
  return true
}
// Optional NEGATE-NEXT-SPECIAL (Alien X Unmade): `negateSpecial(owner, target, commit)` on the OWNER's ready form. Asked by
// abilities.triggerSpecial for the opponent of the fighter pressing Special: true = that special is negated (commit=false
// only asks; commit=true consumes the owner's state). false for everyone else (no ready form / no hook).
export function benAlienNegatesSpecial(owner, target, commit = false) {
  const d = benReadyForm(owner); return !!(d && d.negateSpecial && d.negateSpecial(owner, target, !!commit))
}
// Optional STRUCK-BY log (Brainstorm Pattern Read): `struck(f, info)` on the DEFENDER's ready form, told every attack that
// landed on it or was blocked by it — info = { kind: "melee" | "projectile" | "grab", move | proj, attacker, blocked, air }
// (combat.js melee contact, projectile contact, resolveGrab connect). Observation only: no return value, no-op otherwise.
export function benAlienStruck(defender, info) { const d = benReadyForm(defender); if (d && d.struck) d.struck(defender, info || {}) }
// SUPER ARMOR (optional `armor(f, { move, attacker, cat } | { proj, attacker })` hook, added with Rath): true = this hit lands
// WITHOUT hitstun / knockback / move cancel (damage still applies). combat.js asks it at the melee cast-armor test (launchers /
// spikes / ultimates still pierce, the engine-wide armor rule) and at the projectile hit (ultimates / unblockables pierce).
// Throws (resolveGrab) never consult it. null form / no hook → false: every other fighter / form is byte-identical.
export function benAlienArmor(defender, info) { const d = benReadyForm(defender); return !!(d && d.armor && d.armor(defender, info || {})) }
// Optional SPECIAL TAX status (Brainstorm Short-Circuit): `specialTax(owner, target)` on the OWNER's ready form, asked by
// abilities.triggerSpecial for the opponent of the fighter pressing Special. Return { startup, costMult } to tax that special
// (it is held for `startup` frames — the fighter can do nothing else — then fires through the normal path, and costMult − 1
// of whatever Power / energy it spent is charged on top), or null. The fighter's authored frame data, input polling and the
// simulation clock are untouched. null for everyone else (no ready form / no hook).
export function benAlienSpecialTax(owner, target) {
  const d = benReadyForm(owner); return d && d.specialTax ? d.specialTax(owner, target) || null : null
}
// Optional RENDER-ONLY body draw offset (Brainstorm normals' lunge / lift, the ult's held-opponent lift): the fighter's own
// ready form `bodyOffset(f)` plus its opponent's ready form `targetOffset(owner, f)`, summed → { dx, dy } world px, or null.
// game.js body draw only (a canvas translate, like the Ghostface staging dx) — never collision / hitboxes / GAME_STATE.
export function benAlienBodyOffset(f, opp) {
  const d = benReadyForm(f), o = opp ? benReadyForm(opp) : null
  const a = d && d.bodyOffset ? d.bodyOffset(f) : null, b = o && o.targetOffset ? o.targetOffset(opp, f) : null
  if (!a && !b) return null
  return { dx: (a?.dx || 0) + (b?.dx || 0), dy: (a?.dy || 0) + (b?.dy || 0) }
}
// NO POSITIONAL BONUS tag (added with Wildmutt's Omnidirectional Senses): a READY form whose registry entry lists
// `tags: ["noPositionalBonus"]` perceives all around — any mechanic that grants a BONUS because the attacker is behind / on the
// target's blind side (a cross-up launch, a blind-spot modifier, a "can't react in time" tag) must not apply it against such a
// form. Base damage, hitstun, blocking and being hit are untouched: only the positional extra is removed. Every positional
// bonus asks `benPositionalBehind(attacker, target)` (the shared facing test) or `benNoPositionalBonus(target)`. false for
// everyone else (not Ben / Albedo, not transformed, no tag) → byte-identical.
export function benNoPositionalBonus(f) { const d = benReadyForm(f); return !!(d && Array.isArray(d.tags) && d.tags.includes("noPositionalBonus")) }
export function benPositionalBehind(attacker, target) {
  if (!attacker || !target || benNoPositionalBonus(target)) return false
  return (target.facing || 1) * ((attacker.x + (attacker.w || 60) / 2) - (target.x + (target.w || 60) / 2)) < 0
}
export function benAlienDamageMods(target, raw, opts) {
  const dt = benReadyForm(target); if (dt && dt.damageTaken) raw = dt.damageTaken(target, raw, opts || {})
  const src = opts && (opts.attacker || opts.boostFrom)
  const da = src && src !== target ? benReadyForm(src) : null; if (da && da.damageDealt) raw = da.damageDealt(src, target, raw, opts || {})
  if (target && target._benWater) raw = benFloodDamage(target, raw, opts || {})   // STORM TIDE: electric on a SUBMERGED target +15 % (benFlood.js; stamp-gated)
  { const _sf = target && target._benShortFuse; if (_sf && _sf.left > 0 && isElectricHit(opts || {})) raw *= _sf.mult }   // SHORT FUSE (Water Hazard): electric-tagged hits ×1.2 while it runs (an independent tag / condition: multiplies with the flood rule); stamp-gated
  return raw
}
export const isSwampfire = f => isBenDevice(f) && f.transformed && f.activeAlien === "swampfire"
export function invalidateBenAction(f) {
  if (!isBenDevice(f)) return
  f._benActionEpoch = (f._benActionEpoch || 0) + 1
  f._spriteCastMove = null; f._spriteCastTimer = 0
  if (f.omnitrix) { f.omnitrix.startup = 0; f.omnitrix.pendingSlot = 0 }
  f._benRoll = 0
  delete f._benLunge; delete f._benVineHold
  f._omxVulnerable = false; f._axUltWindup = false; f._benPowerCommit = 0
}
export function clearBenFormState(f) {
  if (!f) return
  f._benActionEpoch = (f._benActionEpoch || 0) + 1
  for (const k of ["_fbAbsorbWindow", "_fbAbsorbPending", "_fbRedirectDmg", "_axUltWindup", "_benOverloadFx", "_benShockwaveFx", "_benLunge", "_benVineHold", "_benPowerCommit"]) delete f[k]
  f._spriteCastMove = null; f._spriteCastTimer = 0; f._benEnergyGuard = 0
  if (f.omnitrix) f.omnitrix.regrowth = null
  // generic per-form GAME_STATE slot (Heatblast's Heat / Scorch / flight / ult) + its glide — gone on swap / revert / KO
  { const _fs = f.omnitrix && f.omnitrix.formState, _cd = _fs && _fs.kind ? getAlienDefinition(_fs.kind) : null; if (_cd && typeof _cd.onClear === "function") _cd.onClear(f) }   // optional per-form cleanup of effects it put on OTHER fighters (Alien X's Rewrite Being shrink); no-op for every form without it
  if (f.omnitrix && f.omnitrix.formState) f.omnitrix.formState = null
  if (f._benGlide) delete f._benGlide
  if (f._alienFlightProfile) { delete f._alienFlightProfile; f._flightCtl = null }   // per-alien flight profile (Megawhatt) + its flight controller
  if (f._benFlood) recedeFlood(f, undefined, "swap")   // Ripjaws' STORM TIDE outlives the form: swap / revert starts the 90f recede (benFlood.js)
}
export function resetBenDefense(f) {
  for (const k of Object.keys(f)) if (k.startsWith("_omx")) delete f[k]
  for (const k of ["_benRoll", "_benRollCd", "_benEnergyGuard", "_benGuardCd", "_benDR", "_benLastResortUsed", "_benBackLast", "_benBackArm", "_benVowHold", "_benVowChecked", "_benKOHandled"]) delete f[k]
  if (f._benFlood) clearFloodInstant(f)   // KO / round end / rematch: the STORM TIDE flood is gone instantly (benFlood.js)
  delete f._benWater; delete f._benStandH
  f.invulnTimer = 0
}
export function consumeBenGuard(f) {
  if (!isBenDevice(f) || !(f._benEnergyGuard > 0)) return false
  f._benEnergyGuard = 0; f.colorFlash = Math.max(f.colorFlash || 0, 10)
  return true
}
export function beginRegrowth(f) {
  if (f.omnitrix) f.omnitrix.regrowth = { pool: 0, restored: 0, wait: 120, cadence: 0, fxFrames: 0 }
}
export function recordRegrowthDamage(f, actual, opts = {}) {
  const r = f?.omnitrix?.regrowth
  if (!isSwampfire(f) || !r || !(actual > 0)) return
  // Every damaging contact restarts the wait, including ineligible self/cost damage.
  r.wait = 120; r.cadence = 0
  if (opts.regrowthEligible === false || opts.attacker === f) return
  r.pool = Math.min(Math.max(0, 80 - r.restored), r.pool + actual * 0.35)
}
export function tickRegrowth(f) {
  const r = f?.omnitrix?.regrowth
  if (!isSwampfire(f) || !r || !(f.health > 0)) return
  if (r.fxFrames > 0) r.fxFrames--
  if (r.wait > 0) { r.wait--; return }
  if (!(r.pool > 0) || r.restored >= 80 || f.health >= f.maxHealth) return
  if (++r.cadence < 10) return
  r.cadence = 0
  const amount = Math.min(2, r.pool, 80 - r.restored, f.maxHealth - f.health)
  f.health += amount; r.pool = Math.max(0, r.pool - amount); r.restored += amount; r.fxFrames = 10
  if (!f._benSfx) f._benSfx = "sf_regrow"   // render-only cue, drained by game.js ben10Sfx the same frame
}
export const benKnockbackScale = f => { const d = benReadyForm(f); return d ? 1 / d.mods.weight : 1 }   // Swampfire 1/1.15 (unchanged)

// Identity-replacement systems own the new kit. Remove only old Ben-owned transient fields/art.
export function clearBenIdentityState(f) {
  if (!f?.omnitrix || isBenDevice(f)) return
  clearBenFormState(f); resetBenDefense(f)
  if (f._skinAnim?.idle?.sheet?.includes("ben10_swampfire")) f._skinAnim = null
  for (const k of ["omnitrix", "_benHumanStats", "_benHumanStatBlock", "_benWalkSpeed", "_benFormDamage", "_benWeight", "_benPlaceholderForm", "_omxVulnerable"]) delete f[k]
}

// Keep the defeated form's art for the KO pose, but remove all executable transient state.
export function handleBenKO(f) {
  if (!isBenDevice(f) || f._benKOHandled) return
  clearBenFormState(f); resetBenDefense(f); invalidateBenAction(f)
  if (f.omnitrix) { f.omnitrix.vowActive = false; f.omnitrix.regrowth = null }
  f._benKOHandled = true
}
