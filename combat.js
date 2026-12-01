import { isLuffy, luffyHit, absorbLuffyStrike, prepareLuffyAttack, clearLuffy, luffyInterrupted, luffyLimbHurtbox } from './luffyState.js'
import { MZ_HOOK } from './megazordHook.js'   // MSV1-MEGAZORD (leaf, no imports)
import { benAlienDefenseMult } from "./benAlienBalance.js"   // global READY-alien toughness buff (the registry-mods divide below)
import { zoroHit, zoroKnockback } from './zoroState.js'   // Roronoa Zoro hooks (zoro-gated no-ops for everyone else)
import { zoroBlockstun, zoroCounter, zoroProjectileHit, zoroComboScale } from './zoroState.js'   // Roronoa Zoro hooks (zoro-gated)
import { zoroHitbox } from './zoroState.js'
import { krybotHitbox, krybotBlockstun, krybotHit, krybotProjectileHit, krybotProjectileChip } from './krybotState.js'
import { spdBlueHitbox, spdBlueBlock, spdBlueHit, absorbSpdBlue } from './spdBlueState.js'
import { spdGreenHitbox, spdGreenBlock, spdGreenHit } from './spdGreenState.js'   // S.P.D. Green hooks (spd_green-gated)
import { dashParrHitbox, dashParrBlock, dashParrHit, dashParrComboScale, dashParrDamageMods, dashParrHurtbox } from './dashParrState.js'   // Dash Parr hooks (dash_parr-gated)
import { mmprBlackHitbox, mmprBlackBlock, mmprBlackHit, mmprBlackProjectileHit } from './mmprBlackState.js'   // Black Ranger hooks (mmpr_black-gated)
import { greenHitbox, greenBlock, greenHit } from './greenRangerState.js'   // Green Ranger hooks (green_ranger-gated)
import { mmprWhiteHitbox, mmprWhiteBlock, mmprWhiteHit } from './mmprWhiteState.js'   // White Ranger hooks (mmpr_white-gated)
import { spdYellowHitbox, spdYellowBlock, spdYellowHit, spdYellowProjectileHit } from './spdYellowState.js'   // S.P.D. Yellow hooks (spd_yellow-gated)
import { cyborgHitbox, cyborgBlock, cyborgHit, cyborgKnockback, cyborgProjectileHit } from './cyborgState.js'   // Cyborg hooks (cyborg-gated)
import { beastBoyHitbox, beastBoyHurtbox, beastBoyBlock, beastBoyHit } from './beastBoyState.js'   // Beast Boy hooks (beast_boy-gated)
import { ravenHitbox, ravenBlock, ravenHit, ravenProjectileHit, absorbRaven } from './ravenState.js'   // Raven hooks (raven-gated)
import { starfireHitbox, starfireBlock, starfireHit, starfireProjectileHit } from './starfireState.js'   // Starfire hooks (starfire-gated)
import { robinHitbox, robinBlock, robinHit, robinProjectileHit } from './robinState.js'   // Robin hooks (robin-gated)
import { megumiHitbox, megumiBlock, megumiHit, megumiProjectileHit } from './megumiState.js'   // Megumi hooks (megumi-gated)
import { gsHitbox, gsBlock, gsHit, gsMeleeGate, gsGrabGate, gsProjectileGate, gsDamageMods } from './gojoShinjukuState.js'   // Satoru Gojo (Shinjuku) hooks: Infinity / Falling Blossom gates + his move boxes (gojo_shinjuku-gated)
import { sksHitbox, sksBlock, sksHit } from './sukunaShinjukuState.js'   // Ryomen Sukuna (Shinjuku) hooks: his move boxes + contact flags (sukuna_shinjuku-gated)
import { omvHitbox, omvBlock, omvHit, omvKnockback } from './omnimanViltrumState.js'   // Omni-Man (Viltrumite) hooks: his move boxes + speed-scaled contact + heavy weight (omniman_viltrum-gated)
import { omvMeleeGate, omvProjectileGate } from './omnimanViltrumState.js'   // Omni-Man (Viltrumite) UNIMPRESSED counter window: the hit is not felt (omniman_viltrum-gated)
import { invHitbox, invBlock, invHit, invKnockback, invDamageMods, invKoFloor } from './invincibleState.js'   // Invincible hooks: move boxes, contact flags, light weight, Resolve / Can't Stay Down (invincible-gated)
import { dinoDamageMods } from './dinoState.js'   // MSV1-DINO (leaf module; no-op unless a Dino Thunder fighter is involved)
import { higurumaHitbox, higurumaBlock, higurumaHit, absorbHiguruma } from './higurumaState.js'   // Higuruma hooks (higuruma-gated)
import { syndromeHitbox, syndromeBlock, syndromeHit, syndromeProjectileHit } from './syndromeState.js'   // Syndrome hooks (syndrome-gated)
import { dseylHitbox, dseylBlock, dseylHit, dseylProjectileHit } from './dseylState.js'   // Dseyl hooks (dseyl-gated copy of Syndrome's)
import { frozoneHitbox, frozoneBlock, frozoneHit, frozoneProjectileHit } from './frozoneState.js'   // Frozone hooks (frozone-gated)
import { enochHitbox, enochBlock, enochHit, enochProjectileHit } from './enochState.js'   // Enoch hooks (enoch-gated)
import { kevinBox, kevinBlock, kevinHit, kevinCapture, kevinGuardChip, kevinArmor, kevinCounter, kevinDebris } from './kevinState.js'
import { mrHitbox, mrHit } from './mrIncredibleState.js'
import { batmanHitbox, batmanBlock, batmanHit, absorbBatman } from './batmanState.js'   // Batman (rebuilt) hooks (batman-gated)
import { violetHit, violetBlock, violetKnockback, violetComboScale, absorbViolet, violetProjectile, violetNoBox } from './violetState.js'   // Violet Parr hooks (violet-gated)
import { elastigirlHitbox, elastigirlHurtbox, elastigirlBlock, elastigirlHit, absorbElastigirl, elastigirlDamageMods } from './elastigirlState.js'   // Elastigirl hooks (elastigirl-gated)
import { mmprPinkHitbox, mmprPinkBlock, mmprPinkHit, mmprPinkProjectileHit } from './mmprPinkState.js'   // Pink Ranger hooks (mmpr_pink-gated)
import { spdPinkHitbox, spdPinkBlock, spdPinkHit, spdPinkCounter } from './spdPinkState.js'   // S.P.D. Pink hooks (spd_pink-gated)
import { buggyNullifyMelee, buggyNullifyProjectile, buggyNullifyDamage } from './buggyState.js'   // Buggy: Bara Bara no Mi slash immunity (buggy-gated)
import { buggyHit, buggyKnockback } from './buggyState.js'   // Buggy the Clown hooks (buggy-gated no-ops for everyone else)   // Roronoa Zoro hitbox geometry (zoro-gated)
import { buggyHitbox, buggyBlockstun, buggyComboScale, buggyNoGrab, buggyCape, buggyProjectileHit } from './buggyState.js'   // Buggy the Clown moveset hooks (buggy-gated)
import { sanjiHitbox, sanjiBlockstun, sanjiComboScale, sanjiHit, sanjiKnockback } from './sanjiState.js'   // Sanji hooks (sanji-gated no-ops for everyone else)
import { sanjiProjectileHit } from './sanjiState.js'   // Sanji: Plate Kick hit bookkeeping (sanji-gated)
import { spdRedHitbox } from './spdRedState.js'   // S.P.D. Red: his own attack box descriptor (spd_red-gated)
import { spdRedBlockstun, spdRedHit, spdRedKnockback, spdRedComboScale, spdRedDamageMods } from './spdRedState.js'   // S.P.D. Red hooks (spd_red-gated no-ops for everyone else)
import { ninjaHitbox, ninjaEvades, ninjaKnockback, ninjaComboScale, isNinja } from './ninja.js'   // MSV1 Ninja Storm hooks (ninja-gated no-ops for everyone else)
import { ninjaStormHitbox, ninjaStormBlock, ninjaStormHit, ninjaStormKnockback, nsComboScale, ninjaStormDamageMods, isNinjaStorm } from './ninjaStormState.js'   // MSv2 Ninja Storm Rangers hooks (no-ops for everyone else)
import { arlongHitbox, arlongBlockstun, arlongComboScale, arlongHit, arlongKnockback, arlongHurtbox, arlongDamageMods } from './arlongState.js'   // Arlong hooks (arlong-gated no-ops for everyone else)
import { forceGround as _gaForceGround } from "./flight.js"   // GREEN ARROW Net Arrow grounds flyers (flight.js is a leaf → no cycle; no-op for non-flyers)
import { isBenDevice, isSwampfire, invalidateBenAction, consumeBenGuard, recordRegrowthDamage, handleBenKO, benKnockbackScale, benReadyForm, benAlienAbsorb, benAlienContact, benAlienHurtbox, benAlienIncoming, benAlienWeakHit, benAlienDamageMods, benAlienEvades, benAlienGuardBreak, benAlienStruck, benAlienArmor } from "./ben10State.js"
import { benWaterKnockback } from "./benFlood.js"   // Ripjaws STORM TIDE: submerged knockback ×0.8 / launch ×0.75 (gated on the _benWater stamp)
/**
 * COMBAT ENGINE — merged clean version
 * Features:
 * - hitstop scaling
 * - parry
 * - clash
 * - grab / throw
 * - super armor flashes
 * - chip damage
 * - wall bounce flag
 * - damage number emission
 * - projectile hit resolution
 */

import { physics } from "./physics.js"
import { poolAcquire } from "./pool.js"   // Stage 22C: recycle hit-spark objects (spawned in bursts during ultimates)
import { hitstopOverrideFor } from "./hitstop_overrides.js"   // FEEL PASS (Phase 1): sparse per-move hitstop overrides (Scaled-only, deterministic)
import { sound, SFX } from "./sound.js"
import { pickRickVoice } from "./rickVoice.js"
import { pickOmololuVoice } from "./omololuVoice.js"   // Omololu hit-react + low-health voice pools (audio-only)
import { pickKilluaVoice } from "./killuaVoice.js"
import { pickGonVoice } from "./gonVoice.js"
import { pickHisokaVoice } from "./hisokaVoice.js"
import { pickMinatoVoice } from "./minatoVoice.js"
import { pickTobiramaVoice } from "./tobiramaVoice.js"
import { pickFlashVoice } from "./flashVoice.js"
import { pickBatmanVoice } from "./batmanVoice.js"
import { pickOmniManVoice } from "./omnimanVoice.js"
import { pickSupermanVoice } from "./supermanVoice.js"
import { pickOnokiVoice } from "./onokiVoice.js"   // Onoki taunt (Jinton callout) / low-HP defiance voice pools (audio-only, JA)
import { pickGenosVoice } from "./genosVoice.js"   // Genos taunt-connect voice pool (audio-only, EN)
import { playIncrediblesVo } from "./incrediblesVoiceMap.js"   // Incredibles cast VO (dash_parr / elastigirl / frozone / mr_incredible / syndrome / violet): deterministic hash pools (audio-only)
import { playBen10Vo } from "./ben10VoiceMap.js"   // Ben 10 cast VO (ben10 / albedo humans, READY aliens, Vilgax): deterministic hash pools (audio-only)
import { pickBardockVoice } from "./bardockVoice.js"   // Bardock hit-react / taunt-connect voice pools (audio-only, EN)
import { pickIppoVoice } from "./ippoVoice.js"   // Ippo hit-react / taunt-connect / low-HP voice pools (audio-only, JA)
import { pickItachiVoice } from "./itachiVoice.js"
import { pickOrochimaruVoice } from "./orochimaruVoice.js"   // Orochimaru hit/knockdown voice (audio-only, JA)
// Sukuna voice pack REBUILT 2026-08-04 (sukunaVoice.js/pickSukunaVoice restored; EN+JA dual pools, JA default).
// The preserved offense-connect trigger point (applySukunaOffenseVoice below) is filled back in; hitReact +
// lowHealth hooks added alongside the Maki/Miwa cluster. See imported pickSukunaVoice (line below).
import { pickSaikiVoice } from "./saikiVoice.js"
import { pickSkinVoice } from "./gojoVoice.js"   // per-skin voice override (Gojo "Limitless" young pack)
import { pickZenitsuVoice } from "./zenitsuVoice.js"   // Zenitsu hit-react / offense-bark / low-health voice pools (audio-only)
import { pickRengokuVoice } from "./rengokuVoice.js"   // Rengoku hit-react / offense-bark / low-health voice pools (audio-only)
import { pickShinobuVoice } from "./shinobuVoice.js"   // Shinobu hit-react / offense-bark / low-health voice pools (audio-only)
import { pickInosukeVoice } from "./inosukeVoice.js"   // Inosuke hit-react / offense-bark / low-health voice pools (audio-only)
import { pickNezukoVoice } from "./nezukoVoice.js"   // Nezuko grunt pools (audio-only; muffled — no dialogue, sorted by acoustic characteristics)
import { pickJasonVoice } from "./jasonVoice.js"     // Jason non-verbal combat SFX pools (audio-only; effort/pain/roar by trigger point)
import { pickSamuraiVoice } from "./samuraiRedVoice.js"   // Samurai Red Ranger hit-react / offense-bark / low-health voice pools (audio-only)
import { pickGoldSamuraiVoice } from "./goldSamuraiRangerVoice.js"   // Gold Samurai Ranger hit-react / offense-bark voice pools (audio-only)
import { pickVegetaVoice } from "./vegetaVoice.js"   // Vegeta hit-react / offense-bark / low-health voice pools (audio-only; shared across base/SSJ/Blue)
import { pickMakiVoice } from "./makiVoice.js"   // Maki hit-react / offense-bark / low-health voice pools (audio-only, JP dub)
import { pickTojiVoice } from "./tojiVoice.js"   // Toji hit-react / offense-bark / low-health voice pools (audio-only, EN+JA)
import { pickYujiVoice } from "./yujiVoice.js"   // Yuji hit-react / offense-bark / low-health voice pools (audio-only; EN+JA, JA active)
import { pickMiwaVoice } from "./miwaVoice.js"   // Miwa hit-react / offense-bark / low-health voice pools (audio-only, JP dub)
import { pickMadaraVoice } from "./madaraVoice.js"   // Madara hit-react / offense-bark / low-health voice pools (audio-only, JA)
import { pickHashiramaVoice } from "./hashiramaVoice.js"   // Hashirama hit-react / offense-bark / low-health voice pools (audio-only, JA)
import { pickLightVoice } from "./lightVoice.js"   // Light Yagami hit-react / offense-bark / low-health voice pools (audio-only, JA; duration-sorted unidentified pack)
import { pickPainVoice } from "./painVoice.js"   // Pain hit-react / offense-bark / low-health voice pools (audio-only, JA)
import { pickObitoVoice } from "./obitoVoice.js"     // Obito hit-react / offense-bark / low-health voice pools (audio-only, JA)
import { pickTobiVoice } from "./tobiVoice.js"       // Tobi (masked Obito alias) general combat-bark pool (audio-only, JA — separate from Obito's)
import { pickZarakiVoice } from "./zarakiVoice.js"   // Zaraki hit / offense-bark / low-health voice pools (audio-only, JA)
import { pickIchigoVoice } from "./ichigoVoice.js"   // Ichigo hit-react / offense-bark / low-health voice pools (audio-only, JA)
import { pickIsshikiVoice } from "./isshikiVoice.js" // Isshiki hit-react (light/heavy) + knockdown voice pools (audio-only, JA)
import { pickHiruzenVoice } from "./hiruzenVoice.js" // Hiruzen effort + hit-react (light/heavy) + knockdown voice pools (audio-only, JA)
import { pickSaitamaVoice } from "./saitamaVoice.js" // Saitama LIGHT hit-reaction bark pool (audio-only)
import { pickKibaVoice } from "./kibaVoice.js" // Kiba effort / hit-reaction / knockdown voice pools (audio-only, JA)
import { pickNaoyaVoice } from "./naoyaVoice.js" // Naoya effort / hit-reaction / knockdown voice pools (audio-only, JA)
import { pickMayuriVoice } from "./mayuriVoice.js"   // Mayuri effort + hit-react (light/heavy) + knockdown voice pools (audio-only, JA)
import { pickYamamotoVoice } from "./yamamotoVoice.js"   // Yamamoto effort + hit-react (light/heavy) + knockdown voice pools (audio-only, JA)
import { pickBorutoVoice, pickBorutoKarmaVoice } from "./borutoVoice.js"   // Boruto base + Momoshiki Karma voice pools (audio-only, JA; separate pools)
import { pickSukunaVoice } from "./sukunaVoice.js"   // Sukuna hit-react / offense-bark / low-health voice pools (audio-only; JA default, EN switchable)
import { pickAltSukunaVoice } from "./alt_sukunaVoice.js"   // Alternate Sukuna — TONE-FILTERED reuse of the same bank (less-malicious: measured/neutral only, cruel excluded; EN default)
import { pickChrolloVoice } from "./chrolloVoice.js"   // Chrollo hit-react / grunt / offense-bark / taunt / low-health voice pools (audio-only)
import { pickGhostfaceVoice } from "./ghostfaceVoice.js"   // Ghostface hit-react / offense-bark / taunt / low-health voice pools (audio-only)
import { playGhostfaceSfx } from "./ghostface_sfx_map.js"   // NEW Scream×MK1 SFX pack (exact "ghostface" only; Billy/.exe keep the old pools)
import { playHomelanderSfx } from "./homelander_sfx_map.js"   // Homelander MK1 voice/SFX pools (audio-only; gated on rosterKey)
import { rickPowerOnHit } from "./rickPower.js"   // Rick / Rick Prime: every landed hit steals the foe's energy (rick-gated; 0 for everyone else)
import { rosterDamageBoost } from "./rosterParity.js"   // roster-parity outgoing-damage boost (listed recent fighters only; 1 for everyone else)
import { pickSpidermanVoice } from "./spidermanVoice.js"   // Spider-Man effort / hit-react (light/heavy) / knockdown / offense-quip voice pools (audio-only, EN Marvel-Rivals pack)

// ========================
// HITSTOP TABLE — SINGLE SHARED TUNABLE SOURCE
// ========================
// Hit-stop (a.k.a. hit-pause / freeze) is the brief impact-freeze applied to BOTH
// fighters the instant a hit connects, before hitstun/knockback resolve — it's what
// gives a blow its "weight". This table is the ONE place hit-stop is tuned for the
// whole roster: every attack (melee AND projectile) routes its freeze through
// getHitstopFrames()/getProjectileHitstopFrames() → applyHitstop() below, so there is
// no per-character hit-stop code anywhere. Values scale with hit weight (light < heavy
// < special < ultimate). Exported so tools/tests can read the canonical numbers.
// TUNE HERE — changing a number here changes that tier's feel game-wide.
export const HITSTOP = {
  light: 4,        // snappy — jabs/pokes stay fast, deliberately UNCHANGED in the game-feel pass
  air: 4,
  grab: 6,
  heavy: 10,       // game-feel pass: 8→10, big normals land with more weight
  launcher: 12,    // game-feel pass: 8→12, a launch reads noticeably heavier than a plain heavy
  spike: 12,       // game-feel pass: 8→12, kept equal to launcher (same finisher-weight family)
  special: 16,     // game-feel pass: 12→16, specials feel expensive
  ultimate: 28,    // game-feel pass: 20→28, ultimates get a proper cinematic freeze
  projectile: 8,   // default freeze for a projectile connect (zoner-friendly: lighter than melee `special`) — UNCHANGED
  parry: 14,
  clash: 14,
  default: 4
}

// ========================
// FEEL PASS (Phase 1) — HITSTOP STYLE: Classic vs Scaled-by-power
// ========================
// `HITSTOP` above is the CLASSIC profile = the exact pre-FeelPass values; the "Classic" setting
// restores it byte-for-byte (and harness/hitstop.test.mjs — which imports combat.js directly and
// never flips the style — keeps exercising it, so Classic is a proven byte-identical snapshot).
// `HITSTOP_SCALED` is the Phase-1 power-scaled PROFILE (the in-game default; game.js opts in at boot).
// Both tables are LAN-safe: the EFFECTIVE style is replicated host-authoritatively in MATCH_SETUP
// (same pattern as Slow-Mo), so every peer reads identical values → the sim stays in lockstep.
// Frame advantage is invariant to the chosen style: both fighters freeze the SAME frames and
// hitstun/blockstun never tick during hitstop (updateCombat early-returns), so the value only
// changes how long the shared impact-freeze holds — never who recovers first.
export const HITSTOP_SCALED = {
  light: 3,        // snappy pokes
  air: 3,
  grab: 5,         // MEDIUM-weight
  heavy: 8,
  launcher: 8,     // HEAVY family
  spike: 8,
  special: 10,
  ultimate: 14,    // connect value; a full-ult cinematic (when enabled) owns the dramatic hold on top
  projectile: 8,   // unchanged (zoner-friendly)
  parry: 14,       // defensive clash feedback — not an attack-power tier, kept equal to Classic
  clash: 14,
  medium: 5,       // a light-category normal that hits >= HITSTOP_MEDIUM_DMG reads as MEDIUM
  roundEnd: 20,    // DATA only: a round-ending blow; NOT applied separately — the KO freeze owns that moment
  default: 3
}
// Blocked-hit hitstop (Scaled only). Classic blocks apply ZERO hitstop (the historical "freeze is a
// clean-hit reward" rule, still asserted by hitstop.test.mjs §5). Scaled gives a block a light shared
// tick so a guard reads with weight; both fighters still freeze equally → block advantage unchanged.
export const HITSTOP_BLOCK_SCALED = { light: 2, medium: 3, heavy: 5, special: 6, ultimate: 8, default: 2 }
export const HITSTOP_MULTIHIT_NONFINAL = 3   // non-final hit of a multi-hit move (Scaled): a brief tick, no stutter-freeze
export const HITSTOP_MOVE_CAP          = 24  // Scaled: cap CUMULATIVE hitstop a single move instance can impose
export const HITSTOP_MEDIUM_DMG        = 45  // Scaled: light-category normal at/above this damage = MEDIUM tier (mirrors HIT_FEEL mediumDamage)

// Active style. DEFAULT "classic" so a direct combat.js import (unit tests) sees the exact old
// behaviour; game.js pushes the effective style ("scaled" by default, or the host's choice in LAN).
let _hitstopStyle = "classic"
export function setHitstopStyle(style) { _hitstopStyle = (style === "scaled") ? "scaled" : "classic" }
export function getHitstopStyle() { return _hitstopStyle }
function _hsTable() { return _hitstopStyle === "scaled" ? HITSTOP_SCALED : HITSTOP }
// The active-style ULTIMATE hitstop value — exported so the ultimate-connect detector never has to
// hard-code a magnitude (it keys off a deterministic flag instead; this is a fallback/telemetry read).
export function getUltimateHitstopFrames() { return _hsTable().ultimate }

// Single shared entry point for applying hit-stop. BOTH the melee path
// (resolveAttackHit) and the projectile path (resolveProjectileHitsMulti) call this,
// so freezing is one system, not two divergent copies. Uses max() so a heavier
// overlapping freeze is never shortened by a lighter one landing the same frame.
export function applyHitstop(attacker, defender, frames) {
  const f = frames | 0
  if (f <= 0) return
  if (attacker) attacker.hitstop = Math.max(attacker.hitstop || 0, f)
  if (defender) defender.hitstop = Math.max(defender.hitstop || 0, f)
}

// FEEL PASS (Phase 1): apply melee hit-stop for a CLEAN connect, with Scaled-mode refinements —
// multi-hit discipline (non-final hits get a brief tick; the committing/finisher hit gets the full
// tier value) and a per-move CUMULATIVE cap so a long multi-hit can't stack into an endless freeze.
// Also raises a deterministic ultimate-connect pulse (read + cleared by game.js's ultimate zoom-crop,
// which no longer sniffs the hitstop magnitude). In CLASSIC mode this is byte-identical to the old
// single `applyHitstop(attacker, defender, getHitstopFrames(atk))` call — none of the refinements run.
export function applyHitstopForHit(attacker, defender, atk) {
  let want = getHitstopFrames(atk, attacker)
  if (_hitstopStyle === "scaled") {
    const a = attacker && attacker.currentAttack
    if (a) {
      a._hsHits = (a._hsHits || 0) + 1
      const finisher  = !!(atk.launcher || atk.spike || atk.isSpecial || atk.isUltimate)
      const moreActive = (a.timer || 0) > 1 && getAttackPhase(attacker) === "active"
      // non-final repeat hit of a multi-hit move → a brief tick, no stutter-freeze
      if (a._hsHits > 1 && !finisher && moreActive) want = Math.min(want, HITSTOP_MULTIHIT_NONFINAL)
      // cumulative cap: the FIRST hit is uncapped (one big blow keeps its full tier value); each later
      // hit may only consume the remaining budget, so the move's TOTAL imposed freeze stays ≤ the cap
      if (a._hsHits > 1) want = Math.min(want, Math.max(0, HITSTOP_MOVE_CAP - (a._hsUsed || 0)))
      a._hsUsed = (a._hsUsed || 0) + Math.max(0, want)
    }
  }
  applyHitstop(attacker, defender, want)
  if (atk.isUltimate) { if (attacker) attacker._ultLanded = true; if (defender) defender._ultLanded = true }
}

// Blocked-hit hit-stop (Scaled only). Returns 0 in Classic (historical "block = no freeze" rule,
// asserted by hitstop.test.mjs §5). Keyed by the same tier the clean hit would use.
export function getBlockHitstopFrames(atk) {
  if (_hitstopStyle !== "scaled" || !atk) return 0
  if (atk.saitamaFlurry) return 2
  const B = HITSTOP_BLOCK_SCALED
  if (atk.isUltimate) return B.ultimate
  if (atk.isSpecial)  return B.special
  if (atk.launcher || atk.spike) return B.heavy
  const c = atk.category || _catFromName(atk.name)
  if (c === "heavy") return B.heavy
  if ((c === "light" || c === "air" || !c) && (atk.damage || 0) >= HITSTOP_MEDIUM_DMG) return B.medium
  return B[c] ?? B.default
}

// Projectile hit-stop frames. Weight-scaled like melee, with two escape hatches so
// rapid multi-hit / DOT projectiles don't stutter-freeze: a per-projectile numeric
// `hitstop` override, and a `noHitstop` opt-out. visualOnly projectiles never freeze.
export function getProjectileHitstopFrames(proj) {
  if (!proj || proj.visualOnly || proj.noHitstop) return 0
  if (typeof proj.hitstop === "number") return proj.hitstop
  const T = _hsTable()
  if (proj.isUltimate) return T.ultimate
  if (proj.isSpecial)  return T.special
  return T.projectile
}

// ========================
// HITSTUN / COMBO TUNING
// ========================
// Hitstun is the action-lock the DEFENDER suffers after being hit, letting the
// attacker link follow-ups into a combo. Per-move base durations live in each
// fighter's basic_attacks/specials data (heavier moves = longer stun, so it's
// already tied to attack strength). HITSTUN_SCALE is a single global knob to
// tune combo-ability across the whole game without editing every move.
// (Combo damage falloff is handled by getComboScale; blockstun + the
// charging-can't-defend rule are handled in resolveAttackHit / game.js.)
const HITSTUN_SCALE = 1.15   // MK12-style flow: links connect without frame-perfect timing (falloff via getComboScale keeps it safe)

// WALL SPLAT / CORNER CARRY (MK-feel Stage 2e): a genuinely HEAVY knockback that drives the defender INTO
// the stage wall pins them there — an extended-hitstun splat (+ camera shake + a small bounce-off). Gated
// so it fires ONLY on real wall-bound knockback, never a light poke or a gentle wall touch.
const WALL_SPLAT_MIN_KB   = 6    // knockback |vx| must exceed this (heavy/special ≈ 6-12; light ≈ 3-4 never splats)
const WALL_SPLAT_HITSTUN  = 34   // the extended hitstun the splat pins the defender in (vs ~18-22 for a normal heavy)
const WALL_SPLAT_FRAMES   = 24   // splat-state duration (the pinned window; ticked down in game.js)
const WALL_SPLAT_BOUNCE   = 0.35 // fraction of the inbound speed bounced back OFF the wall (so they don't stick/clip)

// COUNTER-HIT (MK-feel Stage 2f): hitting the opponent during their attack STARTUP is a counter-hit. It
// already deals +25% damage + the COUNTER_HIT sfx; the REWARDS this stage attaches are +8 hitstun, a skipped
// tier of combo scaling (see _comboScale + `_counterScaleTier`), and the clashFlash visual.
const COUNTER_HIT_BONUS_HITSTUN = 8

// GLOBAL PACING (Task 1): single lever to slow matches down. Matches were ending
// in 2-3 hits; every point of dealt damage (melee, projectile, throw) is scaled
// by this one constant so RELATIVE balance between characters is untouched —
// it's mathematically identical to raising everyone's health by 1/scale, but in
// one place instead of 45 maxHealth edits. 0.60 ≈ +66% time-to-kill. Tune here.
export const GLOBAL_DAMAGE_SCALE = 0.60

// ── THE ONE DAMAGE CHOKE-POINT (MK-feel Stage 1a) ─────────────────────────────
// Every point of HP removed by an offensive source MUST pass through here so the
// global pacing scale can never be bypassed. Historically summon hits, DOT ticks,
// and the manual-subtract cinematic ultimates (Rick/Kurama/Vegeta/…) subtracted
// `.health` directly and so skipped GLOBAL_DAMAGE_SCALE — creating the balance
// outliers the design review flagged. This function is now the sole writer.
//   applyScaledDamage(target, rawDamage, opts) -> HP actually removed (int)
//     rawDamage : PRE-scale damage. Callers whose value was already scaled
//                 upstream (the combo-scaled melee/projectile path) pass
//                 { scale: 1 } so scale is applied exactly once, never twice.
//     opts.scale : scalar to apply (default GLOBAL_DAMAGE_SCALE).
//     opts.floor : HP clamp floor (default 0; non-lethal costs/chip pass 1).
//     opts.source: label for the __DMG_LOG trace (Stage 1a before/after diff).
// Debug: set globalThis.__DMG_LOG = true to log every application as
//   [DMG] <source> raw=<r> scale=<s> dealt=<d> <before>-><after>
export function applyScaledDamage(target, rawDamage, opts = {}) {
  if (!target) return 0
  if (buggyNullifyDamage(target, opts)) return 0   // BUGGY — a SLASH damage call passes through him (buggy-gated no-op for everyone else)
  rawDamage = dashParrDamageMods(target, rawDamage, opts)   // DASH PARR — Super Speed / Momentum on hit + Can't Catch Me (dash_parr-gated; raw untouched for everyone else)
  rawDamage = spdRedDamageMods(target, rawDamage, opts)   // S.P.D. Red — containment card absorb / post-dodge buff (returns rawDamage untouched unless a Ranger is involved)
  rawDamage = ninjaStormDamageMods(target, rawDamage, opts)   // MSv2 Lightning +15% / Quake −10% taken / post-dodge +15%
  rawDamage = (rawDamage || 0) * rosterDamageBoost(opts.attacker || opts.boostFrom)   // ROSTER PARITY: listed recent fighters hit harder (1 for everyone else)
  rawDamage = arlongDamageMods(target, rawDamage, opts)   // ARLONG — in-water +15% / Fishman durability (arlong-gated; returns rawDamage untouched for everyone else)
  rawDamage = elastigirlDamageMods(target, rawDamage, opts)   // ELASTIGIRL — Rubber Body (−15% melee normals) + Elasticity +4 landed / +3 taken (returns rawDamage untouched unless she is involved)
  rawDamage = invDamageMods(target, rawDamage, opts)   // INVINCIBLE — RESOLVE: +25 % taken (invincible-gated)
  rawDamage = gsDamageMods(target, rawDamage, opts)   // SATORU GOJO (Shinjuku) — Infinity on every other damage path (beams, cinematics, patches, scripted strikes): stopped / L2 supers ×0.5 (raw untouched for everyone else)
  rawDamage = dinoDamageMods(target, rawDamage, opts)   // MSV1-DINO: Super Dino Mode / Evil / Camouflage / High Score / Tricera Skin
  // SUPE DURABILITY (Homelander passive): chip damage taken (damage while blocking) reduced by 40%.
  // Gated on rosterKey → a strict no-op for every other character (their damage is byte-identical).
  if (target.isBlocking && (target.rosterKey || "").toLowerCase() === "homelander") rawDamage = (rawDamage || 0) * 0.6
  // SOLDIER BOY — GOLD BRACE absorbs the next damaging hit outright (one hit, 6s cooldown): zero damage,
  // consume the brace. Checked before any scaling. Gated on rosterKey -> byte-identical for everyone else.
  if ((target._sbBraceActive || 0) > 0 && (rawDamage || 0) > 0 && (target.rosterKey || "").toLowerCase() === "soldier_boy") {
    target._sbBraceActive = 0
    return 0
  }
  // SOLDIER BOY — SECOND WIND: while the 3s comeback window holds, incoming damage is reduced 25%.
  if ((target._sbSecondWind || 0) > 0 && (target.rosterKey || "").toLowerCase() === "soldier_boy") rawDamage = (rawDamage || 0) * 0.75
  // BEN 10 — LAST RESORT: while the 2s comeback window holds, incoming damage is reduced 20%. ben10/albedo-gated.
  if ((target._benDR || 0) > 0) { const _bk = (target.rosterKey || "").toLowerCase(); if (_bk === "ben10" || _bk === "albedo") rawDamage = (rawDamage || 0) * 0.80 }
  //   opts.bypassScale : DELIBERATE escape hatch — apply the raw amount with no global scale
  //                      (equivalent to scale:1). Must be passed on purpose; each use is justified
  //                      in the Stage 1 report. Distinct in intent from callers who pre-scaled
  //                      upstream and pass scale:1 to avoid double-scaling (melee/projectile).
  { const _rd = benReadyForm(target); if (_rd && !opts.defenseApplied) { rawDamage = (rawDamage ?? 0) / benAlienDefenseMult(_rd.mods, target.activeAlien); if (_rd.incomingScale) rawDamage *= benAlienIncoming(target) } }   // READY Omnitrix forms (Swampfire 1.10 unchanged, Heatblast 0.92); null for everyone else
  if (isBenDevice(opts.attacker) && !opts.offenseApplied) rawDamage = (rawDamage ?? 0) * Math.max(opts.attacker.damageMultiplier ?? 1, opts.attacker.attackMultiplier ?? 1)
  if (isBenDevice(target) || isBenDevice(opts.attacker || opts.boostFrom) || target?._benShortFuse) rawDamage = benAlienDamageMods(target, rawDamage, opts)   // READY Omnitrix form damage hooks (Goop goo body / projector / Corrode); untouched for everyone else
  const scale = opts.bypassScale ? 1
              : opts.scale != null ? opts.scale
              : GLOBAL_DAMAGE_SCALE
  const floor = opts.floor != null ? opts.floor : 0
  const raw   = Math.max(0, rawDamage || 0)
  let dealt = Math.floor(raw * scale)
  if (target._mzOn && MZ_HOOK.absorb) { const _mz = MZ_HOOK.absorb(target, dealt, opts); if (_mz != null) dealt = _mz }   // MSV1-MEGAZORD: the Thunder Megazord's ARMOR takes the hit (gated: _mzOn)
  const before = target.health || 0
  target.health = Math.max(invKoFloor(target, floor, before, dealt), before - dealt)   // invKoFloor: INVINCIBLE Can't Stay Down (once per round a KO leaves 1 HP; floor unchanged for everyone else)
  if (target.health <= 0) clearLuffy(target)
  recordRegrowthDamage(target, Math.max(0, before - target.health), opts)
  if (target.health <= 0) handleBenKO(target)
  // KILLING-BLOW-MOVE STAMP (Brutality engine): when THIS application is the one that crosses the
  // defender to <=0, record on the ATTACKER which move landed the fatal blow so _tryStartBrutality can
  // key a per-MOVE finisher instead of only "who won". Purely post-KO bookkeeping — never read by the
  // sim; lives on the fighter object, so it is naturally clear on the next round (fresh fighters).
  // opts.attacker/opts.move are passed by the melee, projectile, and cinematic-ult damage sites; a source
  // that supplies neither simply doesn't stamp (the finisher then falls through to the generic default).
  if (before > 0 && target.health <= 0 && opts.attacker) {
    opts.attacker._killingBlowMove = opts.move || opts.attacker.currentMove || null
  }
  // RENDER-ONLY hit-tier hint for the MK-feel HUD (ui.js damage-trail + flash/shake). Does NOT
  // affect combat: the HUD reads `_hudDmgTier` to decide a big vs light bar reaction. Prefer the
  // caller's explicit tier (reuses the attack's heavy/special/ultimate classification); else infer
  // "big" from the chunk removed (>= ~5.5% of max HP in one application).
  if (dealt > 0) {
    target._hudDmgTier = opts.tier
      || (dealt / Math.max(1, target.maxHealth || 100) >= 0.055 ? "big" : "light")
  }
  // SOLDIER BOY — Nuclear Charge builds IN COMBAT: +6 when he lands a damaging hit, +4 when he takes one
  // (spec Phase 2). Gated on rosterKey → a strict no-op for every other character (their damage + meter
  // stay byte-identical). Meter lives in fighter.energy (GAME_STATE), capped at maxEnergy; self-hits can't feed.
  if (dealt > 0) {
    const _sbAtk = opts.attacker
    if (_sbAtk && _sbAtk !== target && (_sbAtk.rosterKey || "").toLowerCase() === "soldier_boy")
      _sbAtk.energy = Math.min(_sbAtk.maxEnergy || 100, (_sbAtk.energy || 0) + 6)
    if ((target.rosterKey || "").toLowerCase() === "soldier_boy")
      target.energy = Math.min(target.maxEnergy || 100, (target.energy || 0) + 4)
  }
  if (typeof globalThis !== "undefined" && globalThis.__DMG_LOG) {
    try {
      console.log(`[DMG] ${opts.source || "?"} raw=${raw} scale=${scale} dealt=${dealt} ${before}->${target.health}`)
    } catch (_) {}
  }
  if (opts.attacker || opts.boostFrom) rickPowerOnHit(opts.attacker || opts.boostFrom, target, before - target.health, opts)   // RICK / RICK PRIME energy steal (rickPower.js; no-op for everyone else)
  return before - target.health
}

// Canonical MK-feel name for the single damage choke-point (Stage 1). `applyScaledDamage`
// remains the established name its ~12 call sites use; `applyDamage` is the same function so new
// code + the design spec's contract share one implementation — never a second competing path.
export const applyDamage = applyScaledDamage

// ── THE HANDLER / MAHORAGA ADAPTATION (Stage 5, NEW engine) ─────────────────────────────────────
// Per-move damage-reduction LADDER against the transformed Handler: each time a SPECIFIC incoming move
// CONNECTS on Mahoraga, that move deals progressively less on its next repeat (he "adapts" to it —
// move-specific, not a flat buff, and it visibly RAMPS rather than flipping on at once). A move that
// connects for the FIRST time also bumps `_mahoragaDistinct`, which drives Mahoraga's growth (rising
// damage/defense + HP regen) in abilities.updateHandlerMahoraga. A BLOCKED hit did not land on him, so it
// does not adapt. ★BALANCE: these numbers are PROVISIONAL and flagged for playtest (BALANCE_AUDIT.md) — a
// too-steep ladder forces degenerate "don't use your best move"; too-shallow makes the form a non-threat.
const MAHORAGA_LADDER = [1.0, 0.6, 0.35, 0.18, 0.08, 0.03]   // damage × by the move's PRIOR-connect count
export function tickMahoragaAdapt(defender, atk, cat, dmg) {
  if (!defender?._mahoragaActive) return dmg
  const key = (atk && atk.name) ? String(atk.name) : (cat || "unknown")   // per-move (name) → falls back to category
  const adapt = defender._mahoragaAdapt || (defender._mahoragaAdapt = {})
  const n = adapt[key] || 0
  const reduced = Math.floor(dmg * MAHORAGA_LADDER[Math.min(n, MAHORAGA_LADDER.length - 1)])
  const connecting = !(defender.isBlocking && !(atk && atk.unblockable))   // a blocked hit does not land → does not adapt
  if (connecting) {
    adapt[key] = n + 1
    if (n === 0) { defender._mahoragaDistinct = (defender._mahoragaDistinct || 0) + 1; defender._mahoragaLastMove = key }
  }
  return reduced
}

// ========================
// HELPERS
// ========================

function _catFromName(n) {
  n = (n || "").toLowerCase()
  if (n === "light" || n === "air") return "light"
  if (n === "heavy") return "heavy"
  if (n === "up" || n.includes("launch")) return "launcher"
  if (n === "down_air" || n.includes("spike")) return "spike"
  if (n === "grab") return "grab"
  return "light"
}

// HIT LEVEL / OVERHEAD (Up Block #4 PREREQUISITE — the attribute + classifier ONLY; the Up Block reward
// that READS this is intentionally deferred and NOT built here, and this touches neither the block branch
// nor the uncommitted Flawless Block code). A move's guard level:
//   "overhead" — a JUMP-IN (airborne attacker) or a downward ground overhead; Up Block will beat it.
//   "low"      — schema-reserved but INERT today (this game removed crouch-block, so "low" has no
//                defensive meaning yet); kept so tagging can generalize if crouch-block ever returns.
//   "mid"      — DEFAULT; blockable normally.
// Jump-ins need NO tag: an airborne attacker is an overhead by definition (matches the engine's airborne
// test, combat.js — !onGround && !grounded). Ground overheads OPT IN via `hitLevel:"overhead"` on the move
// def (propagated onto currentAttack in startMove). PURE CLASSIFIER — changes no blocking/damage/combat.
export function getHitLevel(attacker, atk) {
  if (attacker && !attacker.onGround && !attacker.grounded) return "overhead"   // jump-in
  return (atk && atk.hitLevel) || "mid"
}
export function isOverheadAttack(attacker, atk) { return getHitLevel(attacker, atk) === "overhead" }

// Clockwork Time Ray debuff strength (shared): attacks/movement scaled by this while _timeSlowTimer>0.
export const TIME_SLOW_FACTOR = 0.6
function _dur(base, fighter) {
  // Clockwork TIME SLOW: while slowed, attacks come out sluggish (durations stretched). Inert otherwise.
  const slow = (fighter?._timeSlowTimer > 0) ? TIME_SLOW_FACTOR : 1
  return Math.max(8, Math.floor(base / ((fighter?.attackSpeedMultiplier || 1) * slow)))
}

function _getMD(fighter, key) {
  const b = fighter?.basic_attacks || {}
  // Accepts both the canonical schema (characters.js: light/heavy/upAttack/…)
  // and the legacy `*_attack` naming used by data-driven roster entries, so no
  // data source can silently whiff an attack by using the wrong key spelling.
  switch (key) {
    case "light": return b.light || b.light_attack || null
    case "heavy": return b.heavy || b.heavy_attack || null
    case "up": return b.upAttack || b.up || b.up_attack || null
    case "air": return b.airAttack || b.air || b.air_attack || null
    case "down_air": return b.downAir || b.down_air || b.downAir_attack || null
    // AERIAL HARD — an optional heavy-while-airborne normal. Returns null when a fighter doesn't
    // define one (must NOT fall through to the generic `default` fallback, or every character would
    // sprout a phantom aerial-heavy). Currently: Madara's Susanoo-hand grab.
    case "air_heavy": return b.airHeavy || b.air_heavy || null
    case "grab": return b.grab || { damage: 30, hitstun: 18, throwForceX: 5, throwForceY: -4 }
    default: return b[key] || fighter?.specials?.[key] || { damage: 40, hitstun: 20 }
  }
}

function _hitSound(atk, blocking) {
  if (blocking) return SFX?.BLOCK || "block"
  if (!atk) return SFX?.HIT_LIGHT || "hit_light"
  if (atk.isUltimate) return SFX?.HIT_ULTIMATE || "hit_ultimate"
  if (atk.isSpecial) return SFX?.HIT_SPECIAL || "hit_special"

  const c = atk.category || _catFromName(atk.name)
  if (c === "heavy" || c === "launcher" || c === "spike") {
    return SFX?.HIT_HEAVY || "hit_heavy"
  }
  return SFX?.HIT_LIGHT || "hit_light"
}

// ========================
// STATE INIT
// ========================

export function ensureCombatState(fighter) {
  if (!fighter) return

  const D = {
    attacking: false,
    currentMove: null,
    currentMoveData: null,
    currentAttack: null,
    moveTimer: 0,
    movePhase: "idle",
    hasHitThisMove: false,
    attackCooldown: 0,
    hitstun: 0,
    blockstun: 0,
    hitstop: 0,
    isGrabbed: false,
    invulnTimer: 0,
    comboCounter: 0,
    comboTimer: 0,
    comboBreakStocks: COMBO_BREAKER.stocksPerRound,   // universal break resource — refilled per round (createFighter) / on setup here

    airHits: 0,
    maxAirHits: 3,
    colorFlash: 0,
    attackMultiplier: 1,
    damageMultiplier: 1,
    defenseMultiplier: 1,
    energy: 0,
    maxEnergy: 100,
    wasInStartup: false,
    grabTimer: 0,
    grabInputBuffer: 0,
    knockdownState: false,
    knockdownTimer: 0,
    techRoll: null,
    wallBounce: false,
    parryFlash: 0,
    armorFlash: 0,
    clashFlash: 0,
    _parryInputBuffer: 0
  }

  for (const k in D) {
    if (fighter[k] == null) fighter[k] = D[k]
  }
}

// ========================
// COMBO SCALE
// ========================

// COMBO DECAY (combo-flow Stage 3) — successive hits in one uninterrupted combo do progressively less
// DAMAGE and slightly less HITSTUN, so long strings feel earned (neither infinite nor weak). Applied ON
// TOP OF GLOBAL_DAMAGE_SCALE, for melee AND projectiles alike. Per-combo-STRING: the scale resets the
// moment the combo drops — the opponent blocks or escapes (comboCounter → 0 in resolveAttackHit /
// resolveProjectileHitsMulti) or enough time passes (comboTimer → 0 in updateCombat). Both curves index
// by (comboCounter-1) and FLOOR at their last entry so late hits never round to near-zero. TUNE HERE —
// one place, whole roster. The damage curve is the long-standing tuned set (unchanged); the hitstun curve
// is deliberately gentle and stays well above 0 so cancel-on-hit rekkas and juggles still link.
export const COMBO_DAMAGE_CURVE  = [1, 0.92, 0.84, 0.76, 0.70, 0.65]
export const COMBO_HITSTUN_CURVE = [1, 1, 0.95, 0.90, 0.87, 0.85]
// STARTER SCALING (MK1-style move-type/starter weighting): the combo OPENER's move type adds extra
// DAMAGE-scaling tiers to the WHOLE string — a launcher/uppercut opener (which buys a full juggle) decays
// hardest, a heavy opener a little, lights/specials none. Applied to DAMAGE ONLY (never hitstun, so links
// still connect) and NEVER to the opener's own hit (a lone launcher poke keeps full damage). Tune here.
export const COMBO_STARTER_SCALE = { launcher: 2, heavy: 1, default: 0 }
function comboStarterTier(atk, cat) {
  if (atk?.launcher) return COMBO_STARTER_SCALE.launcher   // up-attack / rekka-launcher opener → hardest
  if (cat === "heavy")  return COMBO_STARTER_SCALE.heavy    // heavy opener → a small extra tier
  return COMBO_STARTER_SCALE.default                        // light / special / etc → none
}
function _comboScale(fighter, curve, useStarter = false) {
  // COUNTER-HIT reward (MK-feel Stage 2f): a combo opened/extended by a counter-hit SKIPS ONE TIER of
  // scaling — its damage + hitstun decay one hit slower — via `_counterScaleTier`. This shifts only the
  // SCALE lookup, leaving the raw comboCounter untouched (so burst / combo-breaker thresholds are unaffected).
  if (fighter?.rosterKey === 'zoro' && curve === COMBO_DAMAGE_CURVE) return zoroComboScale(fighter)   // Roronoa Zoro: 85% per hit (zoro-gated)
  if (fighter?.rosterKey === 'buggy' && curve === COMBO_DAMAGE_CURVE) return buggyComboScale(fighter)   // Buggy the Clown: 85% per hit (buggy-gated)
  if (fighter?.rosterKey === 'sanji' && curve === COMBO_DAMAGE_CURVE) return sanjiComboScale(fighter)   // Sanji: 85% per hit (sanji-gated)
  if (fighter?.rosterKey === 'arlong' && curve === COMBO_DAMAGE_CURVE) return arlongComboScale(fighter)   // Arlong: 85% per hit (arlong-gated)
  if (fighter?.rosterKey === 'spd_red' && curve === COMBO_DAMAGE_CURVE) return spdRedComboScale(fighter)   // S.P.D. Red: 85% per hit (spd_red-gated)
  if (curve === COMBO_DAMAGE_CURVE && isNinja(fighter)) return ninjaComboScale(fighter)   // MSV1 85% per hit
  if (curve === COMBO_DAMAGE_CURVE && isNinjaStorm(fighter)) return nsComboScale(fighter)   // MSv2 85% per hit
  if (fighter?.rosterKey === 'violet' && curve === COMBO_DAMAGE_CURVE) return violetComboScale(fighter)   // Violet Parr: 85% per hit (violet-gated)
  if (fighter?.rosterKey === 'dash_parr' && curve === COMBO_DAMAGE_CURVE) return dashParrComboScale(fighter)   // Dash Parr: 85% per combo step (dash_parr-gated)
  const base = (fighter?.comboCounter || 0)
  // Starter penalty (damage lookup only): shift DEEPER into the curve when the opener was a launcher/heavy.
  // Gated on base>=1 so the opener's OWN hit is full — the penalty falls on the follow-ups it enables.
  const starter = (useStarter && base >= 1) ? (fighter?._comboStarterTier || 0) : 0
  const cc = base - (fighter?._counterScaleTier || 0) + starter
  if (!fighter || cc <= 1) return 1
  return curve[Math.min(cc - 1, curve.length - 1)]
}
export function getComboScale(fighter)        { return _comboScale(fighter, COMBO_DAMAGE_CURVE, true) }
export function getComboHitstunScale(fighter) { return _comboScale(fighter, COMBO_HITSTUN_CURVE, false) }

// ========================
// ATTACK PHASE
// ========================

export function getHitstopFrames(atk, owner) {
  const T = _hsTable()
  if (!atk) return T.default
  if (atk.saitamaFlurry) return 2
  if (atk.dp && atk.dp.hitstop != null) return atk.dp.hitstop   // Dash Parr multi-hit specials: light freeze between punches (dp exists only on dash_parr attacks)
  // FEEL PASS (Phase 1): a sparse per-move override wins over the tier (Scaled only; Classic is the
  // byte-exact snapshot and ignores overrides). "skip" → 0 (a cinematic owns this move's impact).
  if (_hitstopStyle === "scaled") {
    const ov = hitstopOverrideFor(owner?.rosterKey || atk.rosterKey, atk.name)
    if (ov === "skip") return 0
    if (typeof ov === "number") return Math.max(0, Math.min(HITSTOP_MOVE_CAP, ov | 0))
  }
  if (atk.isUltimate) return T.ultimate
  if (atk.isSpecial) return T.special
  // COMBO-FLOW: honor the launcher/spike FLAGS, not just the name. Rekka finishers are named
  // per-stage (barrage4, batCombo3, …) so _catFromName can't see they're launchers — without this
  // they froze at jab weight (HITSTOP.light) despite launching. Fire fns set attack.launcher on the
  // finisher (and md.launcher/spike propagate via createAttackFromMove.category), so this is the ONE
  // place the whole roster's chain finishers get their proper heavy/launcher impact-freeze.
  if (atk.launcher) return T.launcher
  if (atk.spike)    return T.spike

  const c = atk.category || _catFromName(atk.name)
  // MEDIUM tier (Scaled): a light-category normal that hits hard enough reads as a mid-weight blow.
  if (_hitstopStyle === "scaled" && (c === "light" || c === "air" || !c) && (atk.damage || 0) >= HITSTOP_MEDIUM_DMG) return T.medium
  return T[c] ?? T.default
}

export function getSparkCategory(atk) {
  if (!atk) return "light"
  if (atk.isUltimate) return "ultimate"
  if (atk.isSpecial) return "special"
  if (atk.launcher || atk.spike) return "heavy"   // finisher weight: heavy hit-spark, matching getHitstopFrames

  const c = atk.category || _catFromName(atk.name)
  if (c === "heavy" || c === "launcher" || c === "spike") return "heavy"
  return "light"
}

export function attackIsActive(attack) {
  if (!attack) return false
  const e = attack.total - attack.timer
  return e >= attack.activeStart && e <= attack.activeEnd
}

export function getAttackPhase(fighter) {
  if (!fighter?.currentAttack) return "idle"
  const a = fighter.currentAttack
  const e = a.total - a.timer
  if (e < a.activeStart) return "startup"
  if (e <= a.activeEnd) return "active"
  return "recovery"
}

// ========================
// CANCEL WINDOWS (combo-flow Stage 2)
// ========================
// The roster's command-normal (rekka) chains all share ONE cancel rule — a fresh chain-button tap
// during the current move's RECOVERY phase, gated on a clean connect — but each move's exact frame
// ranges live on its currentAttack (startup/active/recovery, set at move start). getCancelWindow is
// the single READ-ONLY, inspectable view of that timing: every character's cancel window reads through
// this one API in the same {startup, active, recovery, phase, open} shape, so windows are precisely
// frame-defined and can be tuned/inspected consistently. Purely derived — it changes no behavior.
// PER-CHARACTER CANCEL-WINDOW WIDTH OVERRIDE (combo-flow). By DEFAULT the rekka cancel is open for
// the ENTIRE recovery phase — that shared rule is unchanged for the whole roster. A fighter may set
// `_cancelWindowFrames = W` to NARROW its own acceptance to only the FIRST W frames of recovery: a
// tighter link demanding more precise timing. This is a genuine per-character exception, NOT a change
// to the default — unset (the roster norm) → the full-recovery window exactly as before. It does not
// touch move recovery/punishability; only WHEN inside recovery a cancel is accepted. (Maki uses it:
// her superhuman speed/power is traded against a demanding combo-execution window.)
export function cancelWindowOpen(fighter) {
  if (getAttackPhase(fighter) !== "recovery") return false     // only ever open in recovery
  const W = fighter?._cancelWindowFrames
  if (!(W > 0)) return true                                    // default (unset): the whole recovery phase
  const a = fighter.currentAttack
  const intoRecovery = (a.total - a.timer) - a.activeEnd       // frame # within recovery (1-based: recovery's first frame is 1)
  return intoRecovery <= W                                      // tightened: only the first W frames of recovery link
}

export function getCancelWindow(fighter) {
  const a = fighter?.currentAttack
  if (!a) {
    return { move: fighter?.currentMove || null, phase: "idle", startup: 0, active: 0, recovery: 0,
             elapsed: 0, open: false, windowFrames: 0, cancelInto: fighter?._rekkaNext || null, connected: !!fighter?._cmdHitLanded }
  }
  const phase = getAttackPhase(fighter)
  const recovery = a.total - a.activeEnd
  const W = fighter._cancelWindowFrames
  return {
    move:      fighter.currentMove || a.name || null,
    phase,
    startup:   a.activeStart,                 // frames 0..startup      → startup
    active:    a.activeEnd - a.activeStart,   // frames startup..active → active (hittable)
    recovery,                                 // frames active..end     → recovery (the full recovery span)
    windowFrames: W > 0 ? Math.min(W, recovery) : recovery,  // EFFECTIVE cancel window (narrowed if overridden)
    elapsed:   a.total - a.timer,             // frames into the move so far
    open:      cancelWindowOpen(fighter),     // honours the per-character narrowed window
    cancelInto: fighter._rekkaNext || null,   // the queued next chain step, if any
    connected: !!fighter._cmdHitLanded         // did the current stage land a clean hit (gates the cancel)
  }
}

// Shared command-normal CONTINUE gate. Historically each rekka character (Killua/Netero/Vegeta/Omega/
// Saiki/Toji) inlined this identical logic; routing them all through this ONE function is what makes the
// cancel timing a genuinely shared system rather than six ad-hoc copies. The caller passes the fresh
// chain-button edge it already computes (edge) + the current phase; this owns the three shared rules:
//   1. LATCH a clean connect — a hit (opponent in hitstun), NOT a block — onto _cmdHitLanded. (Runs
//      before resolveAttackHit in updateCombat, so hasHit/hitstun reflect the previous frame's hit.)
//   2. CLOSE the window when the move fully ends (clears _rekkaNext + _cmdHitLanded).
//   3. CANCEL: on a fresh edge during recovery (and, unless requireHit=false, only if it connected),
//      tear down the current attack and RETURN the next stage key for the caller to fire. Else null.
// requireHit defaults true (whiff/block ends the string = the mid-chain interrupt); Toji's stance
// chain passes false (its blade rekka links on timing alone, unchanged from before).
export function rekkaContinue(fighter, { edge, phase, opponent, requireHit = true } = {}) {
  if (!fighter) return null
  if (fighter.attacking && fighter.currentAttack?.hasHit && (opponent?.hitstun || 0) > 0) fighter._cmdHitLanded = true
  if (!fighter.attacking) { fighter._rekkaNext = null; fighter._cmdHitLanded = false }
  if (fighter.attacking && fighter._rekkaNext && edge && cancelWindowOpen(fighter) && (!requireHit || fighter._cmdHitLanded)) {
    const next = fighter._rekkaNext
    fighter.attacking = false; fighter.currentAttack = null; fighter.currentMove = null
    fighter.attackCooldown = 0   // clear the just-set cooldown so the chain fires now
    return next
  }
  return null
}

// ── COMBO BREAKER (MK-feel Stage 2d) ──────────────────────────────────────────
// A universal defensive escape: while a fighter is IN HITSTUN and genuinely being COMBO'd (the attacker's
// comboCounter has reached the threshold), BLOCK + SPECIAL breaks them out — it spends HALF the meter,
// grants an i-frame window, and BLASTS THE ATTACKER AWAY (ending their combo). Called from game.js AHEAD of
// the hitstun early-return so it acts as a true reversal. Anti-spam is threefold: it does NOTHING below the
// comboCounter >= 3 threshold (no light-hit mash-out), it costs 50% of the bar, and firing itself clears the
// hitstun + grants invuln so it can't immediately re-break. No meter (maxEnergy 0) → can't break.
// UNIVERSAL BREAK RESOURCE (combo-string standardization, combo-break rework): the breaker no longer
// costs energy — it spends a per-ROUND "break stock". Every fighter starts each round with `stocksPerRound`
// stocks (set in createFighter, so fresh fighters each round refill automatically); each break spends one.
// This makes the breaker AVAILABLE TO THE WHOLE ROSTER identically — the 7 meterless characters
// (toji/maki/zenitsu/rengoku/shinobu/inosuke/nezuko) were previously locked out by the old `maxEnergy>0`
// / 50%-meter gate. Energy is now free for offense (specials/ults). `meterFrac` is retired.
// meterlessThreshold (4 vs the roster-wide 3): the 7 meterless chars (zenitsu/rengoku/shinobu/inosuke/nezuko/
// maki/toji — + baki, also traits.hasEnergy:false) get their break stocks free (no meter), so they pay a real
// cooldown instead. To keep that free defensive tool from being won a hit EARLIER than meter chars who spend
// resources, meterless breaks require ONE more combo hit (4 not 3). A modest correction only — the i-frame
// window (iframes) and the mechanic itself are untouched. (No specific bumped value was recorded in the repo
// audits; 4 is the smallest meaningful increment.)
export const COMBO_BREAKER = { threshold: 3, meterlessThreshold: 4, stocksPerRound: 2, iframes: 24, atkKbX: 15, atkKbY: -8, atkHitstun: 18, energyCost: 40, meterlessCd: 360 }
export function tryComboBreaker(fighter, inputState, opponent) {
  if (!fighter || !inputState || !opponent) return false
  if ((fighter.hitstun || 0) <= 0) return false                                 // only while stunned
  // Meterless detection: createFighter clamps runtime maxEnergy to Math.max(1, …) (divide-by-zero guard),
  // so maxEnergy is NEVER 0 at runtime — the true signal is traits.hasEnergy===false (meterless chars).
  // The `>1` fallback also classifies the trait-less unit-test mocks (maxEnergy 0) correctly. Computed here
  // (ahead of the threshold gate) so meterless fighters can use the slightly-higher trigger threshold.
  const hasEnergy = fighter.traits?.hasEnergy !== false && (fighter.maxEnergy || 0) > 1
  const breakThreshold = hasEnergy ? COMBO_BREAKER.threshold : COMBO_BREAKER.meterlessThreshold
  if ((opponent.comboCounter || 0) < breakThreshold) return false                // only vs a REAL combo (>= 3, or >= 4 for the free-stock meterless chars) — no spam
  if (!inputState.block || !inputState.special) return false                     // the input: guard + Special
  if ((fighter.comboBreakStocks || 0) <= 0) return false                         // needs a break STOCK (universal per-round cap, kept)

  // ── HYBRID COST (Stage 2 — ROSTER-WIDE) ── a break always costs a STOCK; every fighter ALSO pays a
  // second currency by kit type: energy fighters spend meter (energyCost), meterless fighters pay a
  // real-time COOLDOWN (meterlessCd — the Zenitsu/Rengoku currency model). Checked BEFORE firing so an
  // unpayable break stays stunned.
  if (hasEnergy && (fighter.energy || 0) < COMBO_BREAKER.energyCost) return false      // meter-cost gate
  if (!hasEnergy && (fighter.comboBreakerCd || 0) > 0) return false                    // cooldown-cost gate

  // ── FIRE ── spend one break stock + the second currency, break out with i-frames, blast the attacker away.
  fighter.comboBreakStocks = Math.max(0, (fighter.comboBreakStocks || 0) - 1)
  if (hasEnergy) fighter.energy = Math.max(0, (fighter.energy || 0) - COMBO_BREAKER.energyCost)
  else fighter.comboBreakerCd = COMBO_BREAKER.meterlessCd
  fighter.hitstun     = 0; fighter.blockstun = 0; fighter.hitstop = 0; fighter.isLaunched = false
  fighter.invulnTimer = Math.max(fighter.invulnTimer || 0, COMBO_BREAKER.iframes)
  fighter.colorFlash  = 14; fighter.parryFlash = Math.max(fighter.parryFlash || 0, 14)
  fighter.vx = 0; if ((fighter.vy || 0) > 0) fighter.vy = 0
  const away = (opponent.x + (opponent.w || 0) / 2) >= (fighter.x + (fighter.w || 0) / 2) ? 1 : -1
  opponent.vx = away * COMBO_BREAKER.atkKbX
  opponent.vy = COMBO_BREAKER.atkKbY
  opponent.onGround = false; opponent.grounded = false
  opponent.hitstun = Math.max(opponent.hitstun || 0, COMBO_BREAKER.atkHitstun)
  opponent.attacking = false; opponent.currentAttack = null; opponent.currentMove = null
  opponent.comboCounter = 0; opponent.comboTimer = 0; opponent._counterScaleTier = 0; opponent._comboStarterTier = 0   // end the attacker's combo (+ clear counter-hit & starter tiers)
  try { sound?.play?.(SFX?.COUNTER_HIT || SFX?.PARRY || SFX?.BLOCK) } catch (_) {}
  return true
}

// ══ COMEBACK FINISHER (Fatal-Blow-style — Stage 1 pilot) ══════════════════════════════════════════
// A once-per-MATCH desperation strike, available ONLY below 30% max HP, on a dedicated 2-button combo
// (BLOCK + GRAB — mirrors the breaker's block+special read; no motion, no meter, separate from the
// special/ultimate economy). It is a COMMITTED lunge (i-frame armour through startup, whiffing wastes
// the one use). Damage is FIXED at ~32% of the USER's OWN max HP, CAPPED so a high-HP fighter doesn't
// get an outlier flat number — the cap keeps everyone inside the existing top-end cinematic-ult band
// (~340-380 EFF; see BALANCE_AUDIT). Characters with a bespoke below-threshold comeback keep THEIRS and
// are excluded: Toji (2-stage save), Maki (HP-gated ult), Gon (adult-form sudden-death).
// The once-per-MATCH gate is owned by the CALLER (game.js, keyed by side) because fighters are recreated
// each round — these functions are stateless w.r.t. match economy.
// dmgPct is now a % of the TARGET's max HP (was the USER's), so the finisher chunks a consistent slice of the
// opponent's bar instead of a flat cap that shrank to a weak % against tanky characters. dmgFloor/dmgCap are
// guardrails: across the roster (target maxHP 950→1450) 32% maps to 304→464, so both barely engage — they
// only prevent absurdity vs a hypothetical extreme-HP target. (Old flat 360 = just 24.8% of Superman's 1450.)
export const COMEBACK_FINISHER = { hpGate: 0.30, dmgPct: 0.32, dmgFloor: 300, dmgCap: 470, iframes: 16, startup: 6, active: 6, recovery: 24, reach: 152, height: 132, hitstun: 26, kbX: 9, kbY: -5 }
// EXCLUSIONS (Stage 0 audit): characters with a bespoke below-threshold comeback keep THEIRS instead —
// Toji (2-stage save), Maki (HP-gated ult), Gon (adult-form sudden-death), Naruto (Kurama shroud's
// heal-on-hit kicks in at ≤40% HP — see applyKuramaReaction ~combat.js:927; without this exclusion he'd
// STACK the shroud heal AND the universal Fatal Blow, a double-dip the other three are already carved out
// of for the same reason). Everyone else is eligible.
export const COMEBACK_FINISHER_EXCLUDE = new Set(["toji", "maki", "gon", "naruto", "naruto3d"])
// Damage = a % of the TARGET's max HP, clamped to [dmgFloor, dmgCap]. Falls back to the fighter's own maxHP
// only if no target is supplied (e.g. the display probe), preserving a sensible number there.
export function comebackFinisherDamage(fighter, target) {
  const maxHp = (target?.maxHealth) || (fighter?.maxHealth) || 1000
  const raw = maxHp * COMEBACK_FINISHER.dmgPct
  return Math.round(Math.max(COMEBACK_FINISHER.dmgFloor, Math.min(raw, COMEBACK_FINISHER.dmgCap)))
}
// Eligibility EXCLUDING the once-per-match token (caller owns that): not on the exclusion list, at/below
// the HP gate. Stage 3: available ROSTER-WIDE (the Stage-1 pilot gate is removed).
export function comebackFinisherReady(fighter) {
  if (!fighter) return false
  if (COMEBACK_FINISHER_EXCLUDE.has((fighter.rosterKey || "").toLowerCase())) return false
  return ((fighter.health || 0) / (fighter.maxHealth || 1)) <= COMEBACK_FINISHER.hpGate
}
export function tryComebackFinisher(fighter, inputState, opponent) {
  if (!comebackFinisherReady(fighter)) return false
  if (!inputState || !inputState.block || !inputState.grab) return false          // dedicated input: guard + Grab
  if (fighter.attacking || fighter.currentMove || (fighter.hitstun || 0) > 0) return false

  // COMMIT — start a committed lunge (armoured through startup via i-frames). The move is a normal "heavy"
  // for animation/timing; its damage is OVERRIDDEN to the fixed comeback number in resolveAttackHit via the
  // `_comebackFinisher` flag (single damage path — no double-dip, defense-independent, block still chips).
  const F = COMEBACK_FINISHER
  const started = startMove(fighter, "heavy", { startup: F.startup, active: F.active, recovery: F.recovery, rangeX: F.reach, rangeY: F.height, hitstun: F.hitstun, knockbackX: F.kbX, knockbackY: F.kbY, category: "heavy" })
  if (!started) return false
  fighter.currentAttack._comebackFinisher = true
  fighter.currentAttack.damage = comebackFinisherDamage(fighter, opponent)        // fixed EFFECTIVE number, scaled to the TARGET's max HP (locked at commit)
  fighter.invulnTimer = Math.max(fighter.invulnTimer || 0, F.iframes)             // startup armour
  fighter._comebackFlash = 45                                                     // sprite pop (reuses Toji's comeback-flash field)
  fighter.vx = fighter.facing * 7                                                 // lunge in
  try { sound?.play?.(SFX?.COUNTER_HIT || SFX?.HIT_HEAVY || SFX?.HIT_LIGHT) } catch (_) {}
  return true
}

// ========================
// HITBOX / HURTBOX
// ========================

export function getAttackHitbox(fighter) {
  const a = fighter?.currentAttack
  if (!fighter || !a || a.lf?.noHit) return null
  if (a?.zr && fighter.rosterKey === 'zoro') return zoroHitbox(fighter)   // Roronoa Zoro: his own box descriptor (zoro-gated)
  if (a?.bg && fighter.rosterKey === 'buggy') return buggyHitbox(fighter)   // Buggy the Clown: his own box descriptor (buggy-gated)
  if (a?.sj && fighter.rosterKey === 'sanji') return sanjiHitbox(fighter)   // Sanji: his own box descriptor (sanji-gated)
  if (a?.al && fighter.rosterKey === 'arlong') return arlongHitbox(fighter)   // Arlong: his own box descriptor (arlong-gated)
  if (a?.sr && fighter.rosterKey === 'spd_red') return spdRedHitbox(fighter)   // S.P.D. Red: his own box descriptor (spd_red-gated)
  if (a?.nj && isNinja(fighter)) return ninjaHitbox(fighter)   // MSV1
  if (a?.nsr && isNinjaStorm(fighter)) return ninjaStormHitbox(fighter)   // MSv2

  if (a?.krybot && fighter.rosterKey === 'krybot') return krybotHitbox(fighter)
  if (a?.blue && fighter.rosterKey === 'spd_blue') return spdBlueHitbox(fighter)
  if (a?.green && fighter.rosterKey === 'spd_green') return spdGreenHitbox(fighter)
  if (a?.dp && fighter.rosterKey === 'dash_parr') return dashParrHitbox(fighter)   // Dash Parr: own box (sweep / Laps target box; dash_parr-gated)
  if (a?.pink && fighter.rosterKey === 'spd_pink') return spdPinkHitbox(fighter)
  if (a?.mb && fighter.rosterKey === 'mmpr_pink') return mmprPinkHitbox(fighter)   // Pink Ranger: per-move box; body-less bow / call / Crane Escape have none
  if (a?.mb && fighter.rosterKey === 'mmpr_black') return mmprBlackHitbox(fighter)   // Black Ranger: per-move box + Crescent Break contact windows
  if (a?.gm && fighter.rosterKey === 'green_ranger') return greenHitbox(fighter)   // Green Ranger: per-move box + Rising Talon contact windows; body-less calls have none
  if (a?.mw && fighter.rosterKey === 'mmpr_white') return mmprWhiteHitbox(fighter)   // White Ranger: per-move box; body-less order / signal / feint have none
  if (a?.my && fighter.rosterKey === 'spd_yellow') return spdYellowHitbox(fighter)   // S.P.D. Yellow: per-move box; body-less gun / clone / swap / call / stance have none
  if (a?.cy && fighter.rosterKey === 'cyborg') return cyborgHitbox(fighter)   // Cyborg: per-move box; Mega shockwave = grounded band; weapons / vent / slam hang have none
  if (a?.bb && fighter.rosterKey === 'beast_boy') return beastBoyHitbox(fighter)   // Beast Boy: per-move box; animal forms use deliberate geometry (never the art bounds); feint has none
  if (a?.rv && fighter.rosterKey === 'raven') return ravenHitbox(fighter)   // Raven: per-move palm box; spells (orb / piles / bricks / shell) have no body box
  if (a?.sf && fighter.rosterKey === 'starfire') return starfireHitbox(fighter)   // Starfire: per-move fist box; Star Sight = the eye-beam entry point (both beams one contract); projectiles have no body box
  if (a?.rb && fighter.rosterKey === 'robin') return robinHitbox(fighter)   // Robin: per-move fist / staff box; gadgets (bombs / smoke / hack / step) have no body box
  if (a?.mg && fighter.rosterKey === 'megumi_fushiguro') return megumiHitbox(fighter)   // Megumi: per-move body box; summon gestures have none (the shikigami's projectile volume hits)
  if (a?.gs && fighter.rosterKey === 'gojo_shinjuku') return gsHitbox(fighter)   // Satoru Gojo (Shinjuku): per-move body box; technique casts have none (their fields strike through gojoShinjukuState)
  if (a?.sks && fighter.rosterKey === 'sukuna_shinjuku') return sksHitbox(fighter)   // Ryomen Sukuna (Shinjuku): per-move body box; technique casts have none (they strike through sukunaShinjukuState)
  if (a?.omv && fighter.rosterKey === 'omniman_viltrum') return omvHitbox(fighter)   // Omni-Man (Viltrumite): per-move body box; techniques have none (they strike through omnimanViltrumState)
  if (a?.inv && fighter.rosterKey === 'invincible') return invHitbox(fighter)   // Invincible: per-move body box; techniques have none (they strike through invincibleState)
  if (a?.hg && fighter.rosterKey === 'higuruma') return higurumaHitbox(fighter)   // Higuruma: per-move gavel / extension / giant-gavel box from the drawn weapon (body hurtbox unchanged)
  if (a?.sy && fighter.rosterKey === 'syndrome') return syndromeHitbox(fighter)   // Syndrome: the commanded machine's box (Spinner / Drone / claw / leg); body-less gestures have none (machine volumes are projectiles)
  if (a?.sy && fighter.rosterKey === 'dseyl') return dseylHitbox(fighter)   // Dseyl: the commanded machine's box (Spinner / Drone / claw / leg); body-less gestures have none (machine volumes are projectiles)
  if (a?.fz && fighter.rosterKey === 'frozone') return frozoneHitbox(fighter)   // Frozone: the ice strike's box at the casting hand (body-less casts have none — Lance / Black Ice are projectiles)
  if (a?.kevin && fighter.rosterKey === 'kevin_levin') return kevinBox(fighter)
  if (a?.en && fighter.rosterKey === 'enoch') return enochHitbox(fighter)   // Enoch: the strike's box (body-less casts have none — blasts / orbs are projectiles, the beam is hitscan)
  if (a?.fz && fighter.rosterKey === 'enoch') return frozoneHitbox(fighter)   // Enoch: his ICE STANCE moves (Frozone's kit via frozoneState's host table)
  if (a?.mr && fighter.rosterKey === 'mr_incredible') return mrHitbox(fighter)
  if (a?.bm && fighter.rosterKey === 'batman') return batmanHitbox(fighter)   // Batman: per-move box from the drawn limb (body hurtbox unchanged)
  if (a?.vi && fighter.rosterKey === 'violet' && violetNoBox(fighter, a)) return null   // Violet: body-less specials / Phase Step have no strike box (no clash); violet-gated
  if (a?.eg && fighter.rosterKey === 'elastigirl') return elastigirlHitbox(fighter)   // Elastigirl: per-move limb box + multi-contact windows
  if (fighter._mzOn && MZ_HOOK.hitbox) { const _mzb = MZ_HOOK.hitbox(fighter, a); if (_mzb !== undefined) return _mzb }   // MSV1-MEGAZORD: boxes from the drawn art (gated: _mzOn)

  // Generic REACH multiplier: any fighter can set `_reachMult` (>1) to extend the horizontal reach of its
  // attacks for a duration (Hiruzen's Enma / Monkey-King-Staff buff — the bo staff's long reach). Defaults
  // to 1 (no-op) for everyone else. Applied to the forward reach only, not the vertical box.
  const reachMult = fighter._reachMult || 1
  let w = (a.rangeX || 50) * reachMult
  let h = a.rangeY || 40
  let x = fighter.facing === 1 ? fighter.x + fighter.w : fighter.x - w
  let y = fighter.y + (a.lf?.boxY ?? 20)

  if (a.lf?.centered) return { x: fighter.x + fighter.w / 2 - w / 2, y, w, h }

  // AOE moves (e.g. Sasuke's Chidori Koiten lightning discharge): a STATIONARY box
  // CENTERED on the caster instead of the normal in-front reach, so the burst catches
  // anyone within range on either side during its active window. Generic — any attack
  // that sets `aoe:true` uses it; every existing (non-aoe) move is unchanged.
  if (a.aoe) {
    return {
      x: fighter.x + (fighter.w || 0) / 2 - w / 2,
      y: fighter.y + (fighter.h || 100) / 2 - h / 2,
      w, h
    }
  }

  if (a.name === "up") {
    y = fighter.y + (a.lf?.boxY ?? -30)
  } else if (a.name === "down_air") {
    y = fighter.y + 30
  } else if (a.name === "air") {
    // Air normals use a forgiving bubble: a behind-margin + the attacker's body +
    // full forward reach, and extended ABOVE — so air combos connect whether the
    // juggled enemy is in front of or stacked above the attacker.
    const behind = 16
    const reach  = (a.rangeX || 60) * reachMult
    w = behind + fighter.w + reach
    h = (a.rangeY || 40) + 45
    x = fighter.facing === 1 ? fighter.x - behind : fighter.x + fighter.w + behind - w
    y = fighter.y - 25
  }

  return { x, y, w, h }
}

// GIANT hurtbox (Susanoo): the physics box (fighter.x/y/w/h) stays small & ground-anchored
// for correct movement/collision, so a hurtbox built from it would sit at the giant's FEET —
// hits on the towering upper body wouldn't register. When _canvasHeightFrac is set, sprite.js
// has recorded the giant's RENDERED box (_lastDrawY top + _lastDrawW/_lastDrawH from the same
// canvasHeight×frac/refH sizing math). Build a hurtbox spanning the visible body, VERTICALLY
// CENTERED on the giant (not the feet), and roughly torso-wide (trims the wide cell + arm reach).
const GIANT_BODY_W_FRAC = 0.5    // hittable core width as a fraction of the rendered cell width
const GIANT_BODY_H_FRAC = 0.92   // trims the small top/bottom transparent cell padding
function _giantHurtbox(fighter) {
  const top = fighter._lastDrawY, gh = fighter._lastDrawH, gw = fighter._lastDrawW
  if (top == null || !gh || !gw) return null   // not rendered yet (e.g. activation frame) → caller falls back
  const centerX = fighter.x + (fighter.w || 0) / 2   // giant is drawn centered over the physics box
  const centerY = top + gh / 2                        // vertical center of the visible giant
  const w = gw * GIANT_BODY_W_FRAC
  const h = gh * GIANT_BODY_H_FRAC
  return { x: centerX - w / 2, y: centerY - h / 2, w: Math.max(1, w), h: Math.max(1, h) }
}

export function getHurtbox(fighter) {
  if (!fighter) return null
  if (fighter._canvasHeightFrac) {
    const giant = _giantHurtbox(fighter)
    if (giant) return giant   // else fall through to the normal box for the pre-first-draw frame
  }
  // SUPERMAN — his spriteScale (2.0) draws him taller than the standard 60×100 physics box, so ~64px of
  // his head/torso sat ABOVE the hurtbox and couldn't be hit. Raise the hurtbox TOP to cover the visible
  // body (just below the head), keeping x/width centred on the physics box (so the trailing cape isn't
  // hittable) and the bottom at the feet. Gated on superman → every other character is byte-identical.
  if ((fighter.rosterKey || "").toLowerCase() === "superman" && fighter._lastDrawH != null && fighter._lastDrawY != null) {
    const top = Math.min(fighter.y + 6, fighter._lastDrawY + fighter._lastDrawH * 0.12)
    const bottom = fighter.y + fighter.h
    return { x: fighter.x + 4, y: top, w: Math.max(1, fighter.w - 8), h: Math.max(1, bottom - top) }
  }
  if (fighter.rosterKey === 'arlong') return arlongHurtbox(fighter)   // ARLONG — the big sawshark body: a larger hurtbox (designed weakness; arlong-gated)
  { const _bh = benAlienHurtbox(fighter); if (_bh) return _bh }   // READY Omnitrix form hurtbox override (Megawhatt Live Wire low profile); null for everyone else
  if (fighter.rosterKey === 'dash_parr' && fighter._dashParr?.lowProfile) return dashParrHurtbox(fighter)   // Dash Parr: Hydroplane low profile (dash_parr-gated)
  if (fighter.rosterKey === 'beast_boy') { const hb = beastBoyHurtbox(fighter); if (hb) return hb }   // BEAST BOY — animal-form hurtbox while a transient animal action is live (null → ordinary box); beast_boy-gated
  if (fighter.rosterKey === 'elastigirl') return elastigirlHurtbox(fighter)   // ELASTIGIRL — stretched-limb hurtbox while a long normal is active; Whirl Kick upper-body invulnerability (elastigirl-gated)
  return {
    x: fighter.x + 6,
    y: fighter.y + 6,
    w: Math.max(1, fighter.w - 12),
    h: Math.max(1, fighter.h - 6)
  }
}

export function rectsOverlap(a, b) {
  return !!a && !!b &&
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
}

// ========================
// SPECIAL TRAITS
// ========================

export function shouldGojoAutoDodge(defender) {
  // Auto-dodge when the active FORM grants it (Ultra Instinct / Unlimited Void)
  // OR when Gojo's player-toggled Infinity is ON. Either way it costs ki per
  // dodge; if too low to pay, the hit lands (and the passive drain will drop
  // Infinity at 0 energy — see applyGojoPassiveSystems).
  const infinityOn = (defender?.rosterKey || "").toLowerCase() === "gojo" && !!defender?.infinityActive
  if (!defender?.currentFormData?.autoDodge && !infinityOn) return false
  const c = defender.currentFormData?.autoDodgeKiCost || 5
  if ((defender.energy || 0) < c) return false
  defender.energy -= c
  defender.teleportFlash = 8
  return true
}

// SASUKE — ABSOLUTE DEFENSE. Charge-button TOGGLE (see game.handleChargeRelease), mirrors the
// shape of shouldGojoAutoDodge above but is STRONGER: while toggled on it is an UNCONDITIONAL
// full negate — every incoming hit is nullified outright (no per-hit dodge-roll that can fail),
// as long as the energy check passes. COST MODEL is per-block, NOT a continuous drain: energy is
// deducted only on a hit it actually negates (same per-event shape as Gojo's autoDodgeKiCost).
// Priced NOTICEABLY HIGHER than Gojo's per-dodge cost — Gojo's Infinity autoDodgeKiCost falls
// back to 5 (combat.shouldGojoAutoDodge); Absolute Defense costs 12 per block.
// ADDITIVE to Sasuke's normal Down/S block — both coexist (this is checked before the block/damage
// path, so it negates whether or not he is also holding block; when it's off, normal block applies).
// DEFERRED / OUT OF SCOPE (do NOT fix this pass): holding the charge button while also feeding a
// motion-gated special can create input conflicts. Intentionally left unhandled — noted only.
export const SASUKE_ABSOLUTE_DEFENSE_COST = 12   // per negated hit (Gojo's per-dodge autoDodgeKiCost = 5)
// GOKU BLACK — "Ki Slash" heavy: the one normal that costs energy. 10 = 5% of his 200 pool → still
// spammable as a poke, but well under his cheapest special (Kamehameha 30) so it stays a normal.
export const KI_SLASH_COST = 10
// GOKU BLACK — knockdown reaction length on a strong grounded hit: ~28f FALL (black_goku_hit) then
// ~24f RISE (black_goku_get_up) = 52. Kept in sync with sprite.js GETUP_WINDOW (24).
export const GOKU_BLACK_KNOCKDOWN = 52
// Neutral wake-up i-frames (no tech input) — guarantees an escape window off a hard knockdown so a
// mashed meaty can't loop the fighter back down. A touch shorter than the 18f tech-roll reward.
export const WAKEUP_INVULN = 14
export function shouldSasukeAbsoluteDefenseNegate(defender) {
  if ((defender?.rosterKey || "").toLowerCase() !== "sasuke") return false
  if (!defender?.absoluteDefenseActive) return false
  if ((defender.energy || 0) < SASUKE_ABSOLUTE_DEFENSE_COST) return false
  defender.energy -= SASUKE_ABSOLUTE_DEFENSE_COST   // per-block cost, deducted ONLY on an actual negate
  defender.teleportFlash = Math.max(defender.teleportFlash || 0, 8)
  return true
}

// ─────────────────────────────────────────────────────────────────────────────
// VEGITO — ULTRA INSTINCT -SIGN- evasion RESOURCE (Stage 5). A bespoke defensive meter (`_uiMeter`,
// separate from ki `energy`) modelling the instinctive dodge of the silver-haired UI state:
//   • PASSIVE DRAIN — the meter bleeds every frame (applyVegitoUISystem). Full → empty in ~VEGITO_UI.drainSeconds.
//   • REAL EVASION while meter > 0 — shouldVegitoUIEvade negates an incoming hit (melee AND projectile),
//     costing `dodgeCost` meter per dodge + a brief i-frame/flash so a single blow isn't re-dodged every frame.
//   • HEALTH CONVERSION at 0 — the drain does NOT stop at empty; it converts to a small HP bleed (the state
//     cannibalises the body), so lingering in UI without recharging is punished. No evasion while empty.
//   • EVASION DISABLED WHILE CHARGING — holding Charge (P) REFILLS the meter but drops the dodge (the classic
//     "you can't power up and evade at once" tradeoff); it's the intended recharge window.
// The meter LEVEL also drives the idle-pose "tell" in sprite.js (_uiTier: relaxed=full → arms-spread=mid →
// braced=low). Mirrors the shape of shouldGojoAutoDodge (per-dodge cost) + the apply*System passive drains.
// ─────────────────────────────────────────────────────────────────────────────
export const VEGITO_UI = {
  max: 100,
  drainPerFrame: 100 / (12 * 60),   // ~12s full→empty at 60fps
  dodgeCost: 7,                     // meter spent per evaded hit
  dodgeIframes: 4,                  // brief i-frames so one blow isn't re-dodged every overlap frame
  chargeRefillPerFrame: 100 / (3 * 60),  // ~3s empty→full while holding Charge
  hpBleedPerFrame: 0.11,            // HP lost per frame once the meter is empty ("drain → health loss")
}
export function shouldVegitoUIEvade(defender) {
  if ((defender?.rosterKey || "").toLowerCase() !== "vegito") return false
  if (defender._uiCharging) return false             // evasion DISABLED while charging (recharge window)
  if ((defender._uiMeter || 0) <= 0) return false    // needs meter > 0 — empty = no dodge (health bleeds instead)
  defender._uiMeter = Math.max(0, defender._uiMeter - VEGITO_UI.dodgeCost)
  defender.teleportFlash = Math.max(defender.teleportFlash || 0, 8)
  defender.invulnTimer   = Math.max(defender.invulnTimer || 0, VEGITO_UI.dodgeIframes)
  return true
}
// MILES — CAMOUFLAGE evasion (Stage 4, Down special). While the stealth window (`_milesStealthTimer`,
// set in abilities.fireMilesStealth) holds, an incoming hit (melee AND projectile) phases through, with a
// brief per-hit i-frame so one blow isn't re-dodged every overlap frame. Unlike Vegito's meter this is a
// simple TIMED window (no resource); the timer ticks down in game.js. Mirrors shouldVegitoUIEvade.
export function shouldMilesStealthEvade(defender) {
  if ((defender?.rosterKey || "").toLowerCase() !== "miles") return false
  if ((defender._milesStealthTimer || 0) <= 0) return false
  defender.teleportFlash = Math.max(defender.teleportFlash || 0, 8)
  defender.invulnTimer   = Math.max(defender.invulnTimer || 0, 5)
  return true
}
// GOKU — ULTRA INSTINCT auto-dodge (form 6 only). In neutral (NOT attacking / NOT in recovery) an incoming
// strike OR projectile is dodged for 8 Ki: the body slips a short distance away (silver shimmer + brief
// i-frames so one blow isn't re-dodged every overlap frame), the outline ghost stays (_gokuGhost), and the
// next attack within 20 frames is a guaranteed counter-hit (_gokuCounter). NOT dodged: grabs, unblockables,
// full-screen ultimates, or hits while Goku is attacking/in recovery — so he can be beaten by baiting him.
// Deterministic (no RNG). `src` = the attacker (melee) or the projectile. Mirrors shouldVegitoUIEvade.
export function shouldGokuUIEvade(defender, src) {
  if ((defender?.rosterKey || "").toLowerCase() !== "goku") return false
  if ((defender.transformIndex || 0) !== 6) return false         // Ultra Instinct only
  if ((defender.energy || 0) < 8) return false                   // 8 Ki per dodge
  if (defender.attacking || (defender.attackCooldown || 0) > 0) return false   // not while attacking / in recovery
  const atk = src?.currentAttack || src                          // melee: attacker.currentAttack · proj: the projectile
  if (atk?.isUltimate || atk?.unblockable || atk?.isGrab || src?.isGrabbing) return false   // undodgeable classes
  defender.energy = Math.max(0, (defender.energy || 0) - 8)
  defender._gokuGhost = 10                                       // outline ghost left where he was
  defender._gokuCounter = 20                                     // next attack within 20f = counter-hit
  const away = (src && (src.x ?? 0) > (defender.x ?? 0)) ? -1 : 1
  defender.x += away * 20                                        // slip a short distance away
  defender.teleportFlash = Math.max(defender.teleportFlash || 0, 9)   // silver shimmer
  defender.invulnTimer   = Math.max(defender.invulnTimer || 0, 5)
  return true
}
export function applyVegitoUISystem(fighter) {
  if (!fighter || (fighter.rosterKey || "").toLowerCase() !== "vegito") return
  if ((fighter.health || 0) <= 0) return
  if (fighter._uiMax == null) { fighter._uiMax = VEGITO_UI.max; fighter._uiMeter = VEGITO_UI.max }   // lazy init (fresh each round — createFighter makes a new object)
  const charging = !!fighter.isCharging
  fighter._uiCharging = charging
  if (charging) {
    fighter._uiMeter = Math.min(fighter._uiMax, (fighter._uiMeter || 0) + VEGITO_UI.chargeRefillPerFrame)   // recharge
    fighter._uiBleeding = false
  } else {
    fighter._uiMeter = (fighter._uiMeter || 0) - VEGITO_UI.drainPerFrame                                    // passive drain
    if (fighter._uiMeter <= 0) {
      fighter._uiMeter = 0
      fighter.health = Math.max(1, (fighter.health || 0) - VEGITO_UI.hpBleedPerFrame)                       // health conversion (won't self-KO)
      fighter._uiBleeding = true
    } else {
      fighter._uiBleeding = false
    }
  }
  const r = (fighter._uiMeter || 0) / (fighter._uiMax || VEGITO_UI.max)
  fighter._uiTier = r > 0.66 ? 0 : r > 0.20 ? 1 : 2   // 0 full / 1 mid / 2 low → idle-pose tell (sprite.js)
}

// FEEDBACK (Ben 10 Conductoid) — ENERGY ABSORPTION reactive counter. Unlike Sasuke's toggle, this is a
// TIMED counter WINDOW opened by the neutral Special (abilities.fireFbEnergyAbsorb sets _fbAbsorbWindow).
// If an incoming hit (melee OR projectile) lands DURING the window, it is ABSORBED — full negate, no
// damage — and Feedback gains energy from the absorbed blow, then a discharge is STAMPED (_fbAbsorbPending)
// for the ability layer to fire back amplified next frame (updateBen10CommandCombat). Whiff (no hit in the
// window) = nothing absorbed, normal recovery. The window is ticked/expired in updateBen10CommandCombat.
// Guarded to the feedback form so a stale flag on another alien can't absorb. incomingDmg scales the redirect.
export const FB_ABSORB_REFUND = 20   // energy gained from absorbing a hit (the "absorption" payoff)
export function shouldFeedbackAbsorb(defender, incomingDmg = 40) {
  if (!defender || (defender._fbAbsorbWindow || 0) <= 0) return false
  // Feedback (Conductoid) AND Chromastone (Crystalsapien) both absorb incoming energy and redirect it.
  // They share the same absorb window/pending flags (only one alien is active at a time); the ability
  // layer branches the REDIRECT visual (electric orb vs UV beam) by activeAlien.
  const _absAlien = (defender.activeAlien || "").toLowerCase()
  if (_absAlien !== "feedback" && _absAlien !== "chromastone") return false
  defender._fbAbsorbWindow = 0                       // one absorb per window — consume it
  defender._fbAbsorbPending = { dmg: Math.max(20, incomingDmg | 0) }   // ability layer fires the redirect
  defender.energy = Math.min(defender.maxEnergy || 100, (defender.energy || 0) + FB_ABSORB_REFUND)
  defender.teleportFlash = Math.max(defender.teleportFlash || 0, 10)
  defender.colorFlash = Math.max(defender.colorFlash || 0, 10)
  return true
}

// BORUTO — MOMOSHIKI KARMA "Chakra Absorption": a Karma-ONLY, PROJECTILE/ENERGY-ONLY reactive absorb.
// borutoAbsorbAttempt (abilities.js) pays a FIXED HP chunk up front and opens _absorbWindow. If an incoming
// PROJECTILE lands during the window it is fully NEGATED and refunds energy proportional to the absorbed
// attack. This is called ONLY from the projectile path (resolveProjectileHitsMulti) — NEVER the melee path —
// so melee normals/physical specials are NOT absorbable (the deliberate restriction). Because the HP cost was
// already paid on the attempt, a whiff (window expires) or a melee hit (never reaches here) simply gets no
// negate + no refund — the built-in trap-for-misuse. Guarded to boruto + _karmaActive so a stale flag can't fire.
export const KARMA_ABSORB_REFUND_MIN = 20
export function shouldBorutoAbsorb(defender, incomingDmg = 40) {
  if (!defender || (defender._absorbWindow || 0) <= 0) return false
  if ((defender.rosterKey || "").toLowerCase() !== "boruto" || !defender._karmaActive) return false
  defender._absorbWindow = 0                                   // one absorb per window — consume it
  defender._absorbPending = false                             // resolved as SUCCESS → suppress the failure-voice branch
  defender._absorbJustSucceeded = true                        // edge for the Karma absorbSuccess voice (abilities.updateBorutoKarma)
  const refund = Math.max(KARMA_ABSORB_REFUND_MIN, Math.round((incomingDmg || 40) * 0.6))
  defender.energy = Math.min(defender.maxEnergy || 180, (defender.energy || 0) + refund)   // resource payoff (feeds Karma uptime)
  defender._absorbLastRefund = refund                          // exposed for HUD/harness
  defender.teleportFlash = Math.max(defender.teleportFlash || 0, 10)
  defender.colorFlash = Math.max(defender.colorFlash || 0, 10)
  return true
}

// RENGOKU — COUNTER reactive parry/riposte. A TIMED window opened by the neutral Special
// (abilities.executeRengokuSpecial sets _rengokuCountering, ticked down in game.updateMiscTimers).
// If an incoming MELEE hit lands DURING the window it is NEGATED (no damage) and Rengoku RIPOSTES: the
// attacker is stunned + shoved + its swing cancelled + takes flat flame damage, while Rengoku gets brief
// i-frames + a parry flash + his flame-release pose. Mirrors shouldFeedbackAbsorb (same negate-in-
// resolveAttackHit shape) + checkParry's attacker-stun. One riposte per window (flag consumed). Guarded
// to rengoku so a stale flag on anyone else can't counter.
export const RENGOKU_RIPOSTE_DMG = 70
export function shouldRengokuCounter(defender, attacker) {
  if (!defender || !attacker || (defender._rengokuCountering || 0) <= 0) return false
  if ((defender.rosterKey || "").toLowerCase() !== "rengoku") return false
  defender._rengokuCountering = 0                                  // one riposte per window — consume it
  attacker.hitstun = Math.max(attacker.hitstun || 0, 30)           // stun + shove the attacker, cancel its swing
  attacker.vx = -(attacker.facing || 1) * 7
  attacker.attacking = false; attacker.currentAttack = null
  applyScaledDamage(attacker, RENGOKU_RIPOSTE_DMG, { source: "rengoku-riposte" })   // flat flaming riposte (now scaled like every other damage source)
  defender.invulnTimer = Math.max(defender.invulnTimer || 0, 10)   // Rengoku: brief i-frames + flash + flame pose
  defender.parryFlash  = Math.max(defender.parryFlash || 0, 12)
  defender.attackCooldown = 0
  defender._spriteCastMove = "rengokuCharge1"; defender._spriteCastTimer = 16
  return true
}

// NEZUKO — Counter Stance riposte (Down+Special). Same architecture as shouldRengokuCounter: an incoming
// melee hit during the _nzCountering window is NEGATED and riposted (attacker stunned + shoved + swing
// cancelled + flat damage), Nezuko gets brief i-frames + a parry flash. One riposte per window. Guarded to
// nezuko so a stale flag elsewhere can't counter.
export const NEZUKO_RIPOSTE_DMG = 78
export function shouldNezukoCounter(defender, attacker) {
  if (!defender || !attacker || (defender._nzCountering || 0) <= 0) return false
  if ((defender.rosterKey || "").toLowerCase() !== "nezuko") return false
  defender._nzCountering = 0                                       // one riposte per window — consume it
  attacker.hitstun = Math.max(attacker.hitstun || 0, 30)          // stun + shove the attacker, cancel its swing
  attacker.vx = -(attacker.facing || 1) * 7
  attacker.attacking = false; attacker.currentAttack = null
  applyScaledDamage(attacker, NEZUKO_RIPOSTE_DMG, { source: "nezuko-riposte" })   // flat riposte (now scaled like every other damage source)
  defender.invulnTimer = Math.max(defender.invulnTimer || 0, 10)  // brief i-frames + flash
  defender.parryFlash  = Math.max(defender.parryFlash || 0, 12)
  defender.attackCooldown = 0
  defender._spriteCastMove = "nezukoCounter"; defender._spriteCastTimer = 16
  return true
}

// KURAPIKA — Steal Chain riposte (Back+Special). Same architecture as shouldNezukoCounter: an incoming melee
// hit during the _kurapikaCountering window is NEGATED and riposted (attacker stunned + shoved + swing
// cancelled + flat damage), Kurapika gets brief i-frames + a parry flash. Plus the "STEAL": on a successful
// counter he REFUNDS Nen (energy) — a partial nod to the canon copy-mechanic. One riposte per window.
export const KURAPIKA_RIPOSTE_DMG   = 72
export const KURAPIKA_STEAL_ENERGY  = 30
export function shouldKurapikaCounter(defender, attacker) {
  if (!defender || !attacker || (defender._kurapikaCountering || 0) <= 0) return false
  if ((defender.rosterKey || "").toLowerCase() !== "kurapika") return false
  defender._kurapikaCountering = 0                                // one riposte per window — consume it
  attacker.hitstun = Math.max(attacker.hitstun || 0, 30)          // stun + shove the attacker, cancel its swing
  attacker.vx = -(attacker.facing || 1) * 7
  attacker.attacking = false; attacker.currentAttack = null
  applyScaledDamage(attacker, KURAPIKA_RIPOSTE_DMG, { source: "kurapika-riposte" })   // flat riposte (scaled like every other source)
  defender.invulnTimer = Math.max(defender.invulnTimer || 0, 10)  // brief i-frames + flash
  defender.parryFlash  = Math.max(defender.parryFlash || 0, 12)
  defender.attackCooldown = 0
  // STEAL: refund Nen (capped at max) — the "copy"/absorb nod, scoped to an energy steal this pass.
  defender.energy = Math.min(defender.maxEnergy || 0, (defender.energy || 0) + KURAPIKA_STEAL_ENERGY)
  defender._spriteCastMove = "kurapikaSteal"; defender._spriteCastTimer = 16
  return true
}

// BAKI — "Defensive Read" riposte (Back+Special). Same architecture as shouldRengokuCounter: an incoming
// melee hit during the _bakiCountering window is NEGATED and riposted (attacker stunned + shoved + swing
// cancelled + flat damage), Baki gets brief i-frames + a parry flash + a return-punch pose. One riposte per
// window. Guarded to baki so a stale flag elsewhere can't counter.
export const BAKI_RIPOSTE_DMG = 90
export function shouldBakiCounter(defender, attacker) {
  if (!defender || !attacker || (defender._bakiCountering || 0) <= 0) return false
  if ((defender.rosterKey || "").toLowerCase() !== "baki") return false
  defender._bakiCountering = 0                                    // one riposte per window — consume it
  attacker.hitstun = Math.max(attacker.hitstun || 0, 30)         // stun + shove the attacker, cancel its swing
  attacker.vx = -(attacker.facing || 1) * 7
  attacker.attacking = false; attacker.currentAttack = null
  applyScaledDamage(attacker, BAKI_RIPOSTE_DMG, { source: "baki-riposte" })   // flat riposte (scaled like every other source)
  defender.invulnTimer = Math.max(defender.invulnTimer || 0, 10)  // brief i-frames + flash
  defender.parryFlash  = Math.max(defender.parryFlash || 0, 12)
  defender.attackCooldown = 0
  defender._spriteCastMove = "heavy"; defender._spriteCastTimer = 16   // snap a return-punch pose
  return true
}

// GHOSTFACE — JILL identity bait-counter. Reliable reactive counter (fires when a hit LANDS, like
// shouldRengokuCounter — NOT the unreachable checkParry path). While Jill stands in her neutral IDLE
// stance (not attacking / blocking / hurt / airborne / already knocked down) an incoming melee attack is
// negated and the attacker is stunned + shoved. Cooldown-gated (_jillCounterCd, ticked in updateCombat)
// so it's a BAIT — she can be pressured after a counter, not a permanent auto-block. No-op for every
// other fighter / identity (gated on the Jill skin modifier). Faster/more-forgiving than the other four
// identities by construction (only Jill has it, and it needs no input).
const JILL_COUNTER_CD = 72   // ~1.2s between free counters — the exploitable gap the opponent baits out
function shouldGhostfaceJillCounter(defender, attacker, hitSparks) {
  if (!defender || !attacker || !defender._gfSkinMod?.jillCounter) return false
  if ((defender._jillCounterCd || 0) > 0) return false
  // must be standing in her open "bait" stance (true neutral idle), grounded
  if (defender.attacking || defender.isBlocking || (defender.hitstun || 0) > 0 ||
      defender.knockdownState || !(defender.onGround ?? defender.grounded ?? true)) return false
  defender._jillCounterCd = JILL_COUNTER_CD
  attacker.hitstun = Math.max(attacker.hitstun || 0, 28)          // stun + shove the attacker, cancel its swing
  attacker.vx = -(attacker.facing || 1) * 7
  attacker.attacking = false; attacker.currentAttack = null
  defender.invulnTimer = Math.max(defender.invulnTimer || 0, 10)  // brief i-frames + parry flash
  defender.parryFlash  = Math.max(defender.parryFlash || 0, 12)
  defender.attackCooldown = 0
  const mx = ((attacker.x + attacker.w / 2) + (defender.x + defender.w / 2)) / 2
  const my = ((attacker.y + attacker.h / 2) + (defender.y + defender.h / 2)) / 2
  if (Array.isArray(hitSparks)) hitSparks.push(Object.assign(poolAcquire("spark"), { x: mx, y: my, timer: 20, maxTimer: 20, category: "parry", color: "#e0457b", lines: 12, radius: 30 }))
  return true
}

export function applyUltraEgoReaction(defender) {
  if (!defender?.currentFormData?.rageHealOnHit) return
  const c = defender.currentFormData.healCostPerHitKi || 4
  if ((defender.energy || 0) < c) return
  defender.energy -= c
  defender.health = Math.min(
    defender.maxHealth || 1000,
    defender.health + defender.currentFormData.rageHealOnHit
  )
}

// Kurama Shroud Intensify comeback (combo #23) — SAME SHAPE as applyUltraEgoReaction's
// rage-heal, reskinned: at deep shroud stages Naruto draws Kurama's chakra to knit his
// wounds, healing a little WHEN HIT (deeper stage = more). Health-gated via the passive
// fighter.shroudStage (set in game.applyKuramaShroudSystem) and FREE — the shroud costs
// no ki/chakra. Guarded so a KO blow is never undone. Stages 1-2 give no heal (visual only).
export function applyKuramaShroudReaction(defender) {
  const stage = defender?.shroudStage || 0
  if (stage < 3) return                      // buff unlocks at stage 3
  if ((defender.health || 0) <= 0) return    // don't resurrect from a killing blow
  const heal = (stage - 2) * 6               // stage 3→+6, 4→+12, 5→+18 HP per hit taken
  defender.health = Math.min(defender.maxHealth || 1000, (defender.health || 0) + heal)
}

// NARUTO-ONLY escalated combo-finisher recoil. When a real combo string against Naruto is
// capped by a heavy / launcher / special hit, show his naruto_kcm_knocked_out_a burst pose
// (routed through sprite.js's "knockdown" action) for the recoil instead of the standard
// naruto_kcm_taking_damage flinch — selling "that combo really landed". PURELY VISUAL: it
// only sets a self-timer (_comboFinisherReactTimer) read by sprite.js; it does NOT touch
// knockdownState / tech / hitstun / combo counters / damage. No-op for every other character.
// Called from resolveAttackHit AFTER attacker.comboCounter has been incremented for this hit,
// so `comboCounter >= NARUTO_COMBO_FINISHER_MIN` means this is the Nth+ hit of an active string.
const NARUTO_COMBO_FINISHER_MIN    = 3    // this hit must be the 3rd+ link (a real combo, not a poke)
const NARUTO_COMBO_FINISHER_FRAMES = 26   // recoil-pose window (~5 of the 6 burst frames)
export function applyNarutoComboFinisherReaction(defender, attacker) {
  if (!defender || (defender.rosterKey !== "naruto" && defender.rosterKey !== "naruto3d")) return
  if ((attacker?.comboCounter || 0) < NARUTO_COMBO_FINISHER_MIN) return   // not (yet) a combo
  const a = attacker.currentAttack
  if (!a) return
  // "Combo-ending" class of hit: a heavy, an up-launcher, a special/ultimate, or any strong
  // blow-away (the hits that actually cap a string) — NOT the light jabs that link into it.
  const finisher = a.name === "heavy" || a.launcher || a.isSpecial || a.isUltimate ||
    Math.abs(a.pushX || 0) >= 8
  if (!finisher) return
  defender._comboFinisherReactTimer = NARUTO_COMBO_FINISHER_FRAMES
}

// ── NARUTO VOICE LINES (audio-only; no gameplay effect) ─────────────────────────
// All fire via sound.playSfxFile(<file>, null) — a fresh Audio per call so a voice line
// overlaps cleanly with the technique SFX and never cuts another off (mirrors Beerus /
// Goku Black). Cooldowns (_hitVoiceCd for reactions, _atkVoiceCd for offense) are ticked
// in game.js updateMiscTimers so a rapid string fires ONE line per window, not a spam.

// DEFENDER reaction pool — LIGHT flinch vs HEAVY/knockdown-tier, split like Goku Black's
// but WITHOUT knockdownState (that flag is goku_black-only), so the tier is read straight
// off the hit `cat`/`dmg` — same heavy test Beerus uses. Heavy picks a genuine random take
// of the two "Why?!" recordings; a light poke gets the single short flinch. One line per
// _hitVoiceCd window. Called only on an UNBLOCKED hit (see resolveAttackHit).
function applyNarutoHitVoice(defender, cat, dmg) {
  if ((defender.rosterKey !== "naruto" && defender.rosterKey !== "naruto3d") || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  const heavy = cat === "heavy" || cat === "launcher" || cat === "spike" ||
    cat === "special" || cat === "ultimate" || dmg >= 55
  const clip = heavy
    ? (Math.random() < 0.5 ? "naruto_hit_heavy_1.mp3" : "naruto_hit_heavy_2.mp3")   // "Why?!" — two takes
    : "naruto_hit_light.mp3"                                                        // short frustrated flinch
  try { sound?.playSfxFile?.(clip, null) } catch (_) {}
}

// ATTACKER offense pool — pride / signature lines when NARUTO connects. A STRONG connect
// (heavy / special / ultimate melee hit) fires the Hokage line (two takes, random); a long
// BASIC light string (5th+ link) fires the packed combo-burst hype. Shared _atkVoiceCd so
// only ONE offense line plays per window and the two never stack; STRONG takes priority.
// blocked=false suppresses it on a guarded hit. NOTE (flagged): projectile-only specials
// (Rasenshuriken, clone barrages) resolve in resolveProjectileHits, not here, so they don't
// trigger the Hokage line — they carry their own dedicated barks instead.
const NARUTO_COMBO_BURST_MIN = 5   // this hit is the 5th+ link → "a long combo string landing"
function applyNarutoOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || (attacker.rosterKey !== "naruto" && attacker.rosterKey !== "naruto3d") || (attacker._atkVoiceCd > 0)) return
  const strong    = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  if (strong) {
    sound?.playSfxFile?.(Math.random() < 0.5 ? "naruto_hokage_line_1.mp3" : "naruto_hokage_line_2.mp3", null)
  } else {
    sound?.playSfxFile?.("naruto_combo_burst.mp3", null)   // 6 packed hype lines → one combo-finisher cluster
  }
}

// LOW-HEALTH bark — "Not yet — I can still fight" — fires ONCE the first time Naruto drops
// to/below the threshold. _lowHealthVoiceDone resets naturally each round (resetRound rebuilds
// fighters). Driven from the damage path (defender == naruto), gated to a real, non-fatal drop.
const NARUTO_LOW_HEALTH_RATIO = 0.25
function applyNarutoLowHealthVoice(defender) {
  if ((defender.rosterKey !== "naruto" && defender.rosterKey !== "naruto3d") || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * NARUTO_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.("naruto_low_health.mp3", null) } catch (_) {}
  }
}

// ── SASUKE VOICE LINES (audio-only; mirrors the Naruto pattern above) ────────────
// DEFENDER reaction pool — split by hit tier off `cat`/`dmg` (no knockdownState, same test
// Naruto/Beerus use). A light flinch gets the short reaction-bark cluster ("Sakura! Get out of
// the way! Hmph!" — the incidental Sakura callout is baked flavor, not a mechanic); a heavy/
// knockdown-tier hit gets the separate heavy reaction. One line per _hitVoiceCd window; only on
// an UNBLOCKED hit (see resolveAttackHit). Japanese VO kept intentionally.
function applySasukeHitVoice(defender, cat, dmg) {
  if (defender.rosterKey !== "sasuke" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  const heavy = cat === "heavy" || cat === "launcher" || cat === "spike" ||
    cat === "special" || cat === "ultimate" || dmg >= 55
  const clip = heavy ? "sasuke_hit_reaction2.mp3"          // heavy/knockdown-tier reaction
    : "sasuke_hit_bark_cluster.mp3"                        // light flinch cluster
  try { sound?.playSfxFile?.(clip, null) } catch (_) {}
}

// ATTACKER offense pool — three-way, priority-ordered, shared _atkVoiceCd (one line per window):
//   (1) IN SUSANOO → "Burn to ashes!" hit-confirm on any Susanoo MELEE (sword/grab) landing. The
//       Susanoo arrow is a projectile (resolveProjectileHits) so it isn't covered here — same
//       projectile-excluded scope the Naruto offense pool notes above.
//   (2) LONG BASIC STRING (5th+ link) → combo-finisher pool, random of the two combo barks
//       ("Pathetic. But this is reality." / "That's why you end up taking a decisive hit").
//   (3) STRONG single connect (heavy/special/ultimate, not a light poke) → "…this is reality"
//       general attack-lands bark (sasuke_attack_connect). blocked=false suppresses on guard.
function applySasukeOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || attacker.rosterKey !== "sasuke" || (attacker._atkVoiceCd > 0)) return
  if ((attacker._susanooStage || 0) > 0) {
    attacker._atkVoiceCd = 150
    sound?.playSfxFile?.("sasuke_burn_to_ashes.mp3", null)   // Susanoo hit-confirm bark
    return
  }
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  if (longString) {
    sound?.playSfxFile?.(Math.random() < 0.5 ? "sasuke_hit_connect_taunt.mp3" : "sasuke_combo_finisher.mp3", null)
  } else {
    sound?.playSfxFile?.("sasuke_attack_connect.mp3", null)   // strong single connect
  }
}

// ── ITACHI VOICE LINES (audio-only; mirrors the Naruto/Sasuke pattern) ──────────
// Hit-taken: a calm-observation reaction pool ("Naruhodo… I see" / "Quick, aren't you"),
// one line per _hitVoiceCd window. Only on an unblocked hit (called from resolveAttackHit).
function applyItachiHitVoice(defender) {
  if (!defender || defender.rosterKey !== "itachi" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  const clip = pickItachiVoice("reaction")
  if (clip) { try { sound?.playSfxFile?.(clip, null) } catch (_) {} }
}

// Offense: a taunting connect pool ("You are weak" / "Foolish one" / "There's no escape"),
// one line per _atkVoiceCd window. STRONG connect (heavy/special/ultimate) OR a long basic string
// — a light-poke spam is left silent (mirrors Sasuke's strong/longString gate).
function applyItachiOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || attacker.rosterKey !== "itachi" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  const clip = pickItachiVoice("offense")
  if (clip) { attacker._atkVoiceCd = 150; try { sound?.playSfxFile?.(clip, null) } catch (_) {} }
}

// Low-HP: "I haven't fallen yet" — once per round on crossing the low-HP line (defender path).
const ITACHI_LOW_HEALTH_RATIO = 0.25
function applyItachiLowHealthVoice(defender) {
  if (!defender || defender.rosterKey !== "itachi" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000, hp = defender.health || 0
  if (hp > 0 && hp <= max * ITACHI_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    const clip = pickItachiVoice("lowHp")
    if (clip) { try { sound?.playSfxFile?.(clip, null) } catch (_) {} }
  }
}

// ── ALTERNATE-FORM VOICE ALIASES ─────────────────────────────────────────────
// Alternate/skin rosterKeys reuse their base character's already-on-disk voice pack.
// voiceKey() maps a variant rosterKey to the base whose voice guards it should satisfy, so every
// exact-rosterKey VOICE guard below (and the intro/namecall/win/taunt dispatch in game.js) matches
// the variant too. VOICE-ONLY — no gameplay/ability/animation guard uses this.
export const VOICE_ALIAS = {
  dark_knight: "batman",
  superman_classic: "superman", superman_dcuc: "superman",
  superman_fighter: "superman", superman_new52: "superman",
  vegeta_dark: "vegeta", vegito: "vegeta",
  ghostface_billy: "ghostface",
  miles: "spiderman",
  naruto_hokage: "naruto",   // additive Hokage/KCM standalone reuses base Naruto's voice pack (no new audio)
  naruto3d: "naruto",         // NARUTO 3D reuses base Naruto's voice pack
  naruto_seventh: "naruto",   // additive Seventh-Hokage standalone reuses base Naruto's voice pack (no new audio)
  sasuke_sensei: "sasuke",   // additive Sensei Sasuke standalone reuses base Sasuke's voice pack (no new audio)
  sasuke_adult: "sasuke",   // additive Adult Sasuke standalone reuses base Sasuke's voice pack (no new audio)
  rickprime: "rick",   // rosterKey "rickPrime" → lowercased
  iron_man_2: "iron_man", iron_man_3: "iron_man",   // Tony Stark armor variants reuse base Iron Man's voice pack (were SILENT — no own pack, not aliased)
}
export function voiceKey(rk) { const k = (rk || "").toLowerCase(); return VOICE_ALIAS[k] || k }

// ── RICK VOICE LINES (audio-only; same pattern as Naruto/Sasuke above) ───────────
// DEFENDER reaction pool — LIGHT flinch vs HEAVY/knockdown-tier, tier read straight off
// `cat`/`dmg` (same heavy test Naruto/Sasuke/Beerus use; no knockdownState). Random pick
// within the chosen pool via pickRickVoice. One line per _hitVoiceCd window (ticked in
// game.js); only on an UNBLOCKED hit (see resolveAttackHit).
function applyRickHitVoice(defender, cat, dmg) {
  if (voiceKey(defender.rosterKey) !== "rick" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  const heavy = cat === "heavy" || cat === "launcher" || cat === "spike" ||
    cat === "special" || cat === "ultimate" || dmg >= 55
  const clip = pickRickVoice(heavy ? "hitHeavy" : "hitLight")
  try { sound?.playSfxFile?.(clip, null) } catch (_) {}
}

// ATTACKER offense pool — Rick's generic taunt/combat-flavor barks ("Suck it", "Eat it",
// "Oldest Rick trick in the book", …) on a STRONG connect (heavy/special/ultimate) OR a long
// BASIC light string (5th+ link) landing. Shared _atkVoiceCd (one line per window). blocked
// suppresses it. Same scope note as Naruto/Sasuke: projectile-only specials resolve in
// resolveProjectileHits, not here — Rick's specials carry their own cast barks instead.
function applyRickOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || voiceKey(attacker.rosterKey) !== "rick" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickRickVoice("taunt"), null) } catch (_) {}
}

// ── KILLUA ZOLDYCK VOICE LINES (audio-only; Japanese "Nen Impact" pack) ──
// DEFENDER reaction — dismissive pool ("Too soft", "Annoying", "Damn it"…), single pool (no tier
// split; the pool is uniformly dismissive). One line per _hitVoiceCd window; unblocked hits only.
function applyKilluaHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "killua" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickKilluaVoice("hitReact"), null) } catch (_) {}
}

// ATTACKER connect — combat barks ("Bark now!", "Got it", "Blow you away"…) on a STRONG connect
// (heavy/special/ultimate) OR a long BASIC light string. Killua has NO taunt action (enrolling him in
// the universal heal-taunt would change gameplay — excluded here), so his confident TAUNT one-liners
// ride this same connect trigger at ~30% (Rick/Sukuna precedent: a connect can pull from a taunt pool).
// Shared _atkVoiceCd → one line per window; blocked suppresses it.
function applyKilluaOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "killua" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickKilluaVoice(Math.random() < 0.30 ? "taunt" : "combatBark"), null) } catch (_) {}
}

// ── GON FREECSS VOICE LINES (audio-only; Japanese "Nen Impact" pack) ──
// DEFENDER reaction — dismissive/pained pool ("No way", "This is bad", "Damn it"…). One line per
// _hitVoiceCd window; unblocked hits only. Gon has a SEPARATE low-health pool (below).
function applyGonHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "gon" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickGonVoice("hitReact"), null) } catch (_) {}
}

// ATTACKER connect — combat barks ("Got you!", "My turn", "More!"…) on a HEAVY connect OR a long BASIC
// light string. Gon's SPECIALS (Jajanken Rock/Scissors/Paper, Rush rekka, Final Blow) fire their OWN
// dedicated cast lines and set _atkVoiceCd on cast, so they're excluded here (no cast+connect double).
// Shared _atkVoiceCd → one line per window; blocked suppresses it.
function applyGonOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "gon" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickGonVoice("combatBark"), null) } catch (_) {}
}

// LOW-HEALTH bark — "Not yet, I can still fight" / "I'm going to die" — fires ONCE the first time Gon
// drops to/below the threshold (same pattern as Naruto/Itachi/Omega). Random pick from the comeback pool.
const GON_LOW_HEALTH_RATIO = 0.25
function applyGonLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "gon" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * GON_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickGonVoice("lowHealth"), null) } catch (_) {}
  }
}

// ── CHROLLO LUCILFER VOICE LINES (audio-only; Japanese pack) ──
// DEFENDER reaction, split by tier (Shinobu precedent): a LIGHT hit → exertion grunt; a HEAVY hit →
// surprise/pain pool ("Misjudged" / "More than expected" / "Tough"). One line per _hitVoiceCd window;
// unblocked hits only. Chrollo has a SEPARATE low-health pool (below).
function applyChrolloHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "chrollo" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  const pool = cat === "light" ? "grunt" : "hitReact"
  try { sound?.playSfxFile?.(pickChrolloVoice(pool), null) } catch (_) {}
}

// ATTACKER connect — combat barks ("Above" / "Can you dodge?" / "Curtain fall") on a HEAVY connect OR a
// long BASIC light string, with a ~30% chance to swap in a dismissive TAUNT one-liner ("Too bad" /
// "Useless" / "Is this all?") instead (Killua/Hisoka "taunt rides offense-connect" precedent). Chrollo's
// specials/ultimate fire their OWN cast lines and set _atkVoiceCd, so they're excluded here. Shared
// _atkVoiceCd → one line per window; blocked suppresses it.
function applyChrolloOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "chrollo" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  const pool = Math.random() < 0.3 ? "tauntCombat" : "combatBark"
  try { sound?.playSfxFile?.(pickChrolloVoice(pool), null) } catch (_) {}
}

// LOW-HEALTH bark — "The spider doesn't die" — fires ONCE the first time Chrollo drops to/below the
// threshold (same pattern as Gon/Naruto/Itachi). A thematic comeback line.
const CHROLLO_LOW_HEALTH_RATIO = 0.25
function applyChrolloLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "chrollo" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * CHROLLO_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickChrolloVoice("lowHealth"), null) } catch (_) {}
  }
}

// ── HOMELANDER combat voice (audio-only; MK1 pack) — HIT_REACT on taking a hit, ATTACK_EFFORT on a
// heavy/long-string connect, a defiant LOSE line at low HP. Rate-limited by per-fighter frame timers
// (_hlHitCd 30f / _hlAtkCd 45f, decremented generically in game.js) so he doesn't chatter. Deterministic
// clip pick (hash) via the map — no Math.random. Gated on rosterKey → no effect on anyone else.
function applyHomelanderCombatVoice(f, cat) {
  if (!f || (f.rosterKey || "").toLowerCase() !== "homelander") return
  if (cat === "HIT_REACT")      { if (f._hlHitCd > 0) return; f._hlHitCd = 30 }
  else if (cat === "ATTACK_EFFORT") { if (f._hlAtkCd > 0) return; f._hlAtkCd = 45 }
  try { playHomelanderSfx(cat, f) } catch (_) {}
}

// ── GHOSTFACE VOICE LINES (audio-only; English MK1 pack) — mirrors the Chrollo shape ──
// DEFENDER reaction: any unblocked hit → a "hitReact" one-liner ("Where'd you learn to punch like
// that?" / "Now that's scary" / "Feeling woozy"). One line per _hitVoiceCd window. Ghostface's
// discarded grunts stay SFX (not a pool), so there's no light/heavy split — a single hitReact pool.
// STAGE 4 (ghostface_exe): Billy REUSES the existing Ghostface voice pools (no new audio). This matches
// while in the BASE "Billy" identity (rosterKey "ghostface_exe"); while SWAPPED the borrowed identity's OWN
// voice plays (rosterKey is sasuke/deathstroke), which is thematically fine — flagged in updates.TXT.
function _isGhostfaceVoiced(f) { const k = voiceKey(f?.rosterKey); return k === "ghostface" || k === "ghostface_exe" }
function applyGhostfaceHitVoice(defender, cat, dmg) {
  if (!defender || !_isGhostfaceVoiced(defender) || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { if ((defender.rosterKey || "") === "ghostface") playGhostfaceSfx(sound, "HIT_REACT", defender); else sound?.playSfxFile?.(pickGhostfaceVoice("hitReact"), null) } catch (_) {}
}

// ATTACKER connect — combat barks on a HEAVY connect OR a long BASIC light string, with ~30% chance
// to swap in a taunt one-liner instead (Killua/Hisoka/Chrollo "taunt rides offense-connect" precedent).
// Knife specials + the ultimate fire their OWN specialCast lines and set _atkVoiceCd → excluded here.
function applyGhostfaceOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || !_isGhostfaceVoiced(attacker) || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  const pool = Math.random() < 0.3 ? "taunt" : "combatBark"
  try { if ((attacker.rosterKey || "") === "ghostface") playGhostfaceSfx(sound, pool === "taunt" ? "TAUNT" : "ATTACK_GRUNT", attacker); else sound?.playSfxFile?.(pickGhostfaceVoice(pool), null) } catch (_) {}
}

// LOW-HEALTH bark — "I'll survive. I always do." / "We're only in the first reel." — fires ONCE the
// first time Ghostface drops to/below the threshold (same pattern as Chrollo/Gon/Naruto).
const GHOSTFACE_LOW_HEALTH_RATIO = 0.25
function applyGhostfaceLowHealthVoice(defender) {
  if (!defender || !_isGhostfaceVoiced(defender) || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * GHOSTFACE_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { if ((defender.rosterKey || "") === "ghostface") playGhostfaceSfx(sound, "LOSE_LINES", defender); else sound?.playSfxFile?.(pickGhostfaceVoice("lowHealth"), null) } catch (_) {}
  }
}

// ── ZENITSU AGATSUMA VOICE LINES (audio-only; Japanese Demon Slayer pack) ──
// DEFENDER reaction — panicked pool ("No way!", "Damn it!", "I got hit!"). One line per _hitVoiceCd
// window; unblocked hits only. Zenitsu has a SEPARATE low-health pool (below).
function applyZenitsuHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "zenitsu" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickZenitsuVoice("hitReact"), null) } catch (_) {}
}

// ATTACKER connect — combat/determination barks ("This is it, here I go!", "Counterattack!", "I won't
// give up!") on a HEAVY connect OR a long BASIC light string. Zenitsu has NO taunt action (enrolling him
// in the universal heal-taunt would change gameplay — excluded here), so his DETERMINATION one-liners
// fold into this same offense-connect pool (Gon/Killua precedent). His SPECIALS (Thunderclap, Double
// Attack, Godspeed ult) fire their OWN cast lines and set _atkVoiceCd on cast, so they're excluded here
// (no cast+connect double). Shared _atkVoiceCd → one line per window; blocked suppresses it.
function applyZenitsuOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "zenitsu" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickZenitsuVoice("combatBark"), null) } catch (_) {}
}

// LOW-HEALTH bark — "This can't be done yet!" — fires ONCE the first time Zenitsu drops to/below the
// threshold (same pattern as Gon/Naruto/Itachi). Random pick (single-entry pool).
const ZENITSU_LOW_HEALTH_RATIO = 0.25
function applyZenitsuLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "zenitsu" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * ZENITSU_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickZenitsuVoice("lowHealth"), null) } catch (_) {}
  }
}

// ── KYOJURO RENGOKU VOICE LINES (audio-only; Japanese Demon Slayer pack) ──
// DEFENDER reaction — effort-grunt cluster (grunt_1 … grunt_15). One line per _hitVoiceCd window;
// unblocked hits only. Rengoku has a SEPARATE low-health pool (below).
function applyRengokuHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "rengoku" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickRengokuVoice("hitReact"), null) } catch (_) {}
}

// ATTACKER connect — flame/determination barks ("Burn it all away!", "Perish!", "Take the fall properly!",
// + the taunt-less char's TAUNT-COMBAT lines "Come at me" / "Feel free to strike") on a HEAVY connect OR a
// long BASIC light string. Rengoku has NO taunt action (enrolling him in the universal heal-taunt would
// change gameplay — excluded here), so the taunt-combat one-liners fold into this offense pool (Zenitsu/
// Gon precedent). His FLAME specials (super-finishers, Charged Flame Strike, Counter, Ultimate) fire their
// OWN cast lines and set _atkVoiceCd on cast, so they're excluded here (no cast+connect double). Shared
// _atkVoiceCd → one line per window; blocked suppresses it.
function applyRengokuOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "rengoku" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickRengokuVoice("combatBark"), null) } catch (_) {}
}

// LOW-HEALTH bark — "I'm feeling energized!" / "Unbelievable!" / "That's enough!" — fires ONCE the first
// time Rengoku drops to/below the threshold (same pattern as Gon/Zenitsu/Naruto). Random pick.
const RENGOKU_LOW_HEALTH_RATIO = 0.25
function applyRengokuLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "rengoku" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * RENGOKU_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickRengokuVoice("lowHealth"), null) } catch (_) {}
  }
}

// ── OMOLOLU VOICE (audio-only; EN pack, ./clips/, transcription-matched — omololuVoice.js) ──
// DEFENDER hit-react ("Agh!" / "Not bad." / "That actually hurt." / "Ugh."). One line per _hitVoiceCd
// window; unblocked hits only. Same pattern as Rengoku (own low-health pool below).
function applyOmololuHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "omololu" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickOmololuVoice("hit"), null) } catch (_) {}
}
// LOW-HEALTH bark ("Okay — okay, I'm still here.") — fires ONCE on first crossing the threshold.
const OMOLOLU_LOW_HEALTH_RATIO = 0.25
function applyOmololuLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "omololu" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * OMOLOLU_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickOmololuVoice("lowHealth"), null) } catch (_) {}
  }
}

// ── VEGETA VOICE LINES (audio-only; FighterZ pack, shared across base/SSJ/Blue) ──
// DEFENDER reaction on an unblocked hit ("Damn you!" / "Ridiculous!"); one line per _hitVoiceCd window.
// Form-agnostic — fires the same pool whatever tier Vegeta is in (see vegetaVoice.js).
const VEGETA_LOW_HEALTH_RATIO = 0.25
function applyVegetaHitVoice(defender, cat, dmg) {
  if (!defender || voiceKey(defender.rosterKey) !== "vegeta" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickVegetaVoice("hitReact"), null) } catch (_) {}
}
// ATTACKER combat bark on a HEAVY / long-string connect (his taunt trash-talk is folded in here — no taunt action).
function applyVegetaOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || voiceKey(attacker.rosterKey) !== "vegeta" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickVegetaVoice("combatBark"), null) } catch (_) {}
}
// LOW-HEALTH once, on crossing the threshold ("Impossible!" / "Where does all that power come from?").
function applyVegetaLowHealthVoice(defender) {
  if (!defender || voiceKey(defender.rosterKey) !== "vegeta" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * VEGETA_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickVegetaVoice("lowHealth"), null) } catch (_) {}
  }
}

// ── MAKI ZENIN VOICE LINES (audio-only; Japanese JJK dub) ──
// DEFENDER reaction on an unblocked hit; ATTACKER combat bark on a heavy/long-string connect (no taunt
// action → taunt lines live in the intro pool, not here); LOW-HEALTH once on crossing the line. The
// low-HP threshold is 0.30 (a touch ABOVE the ≤25% Shibuya-unlock gate) so the "still moving" bark lands
// slightly BEFORE she's transform-eligible — the "turn it around" transform cue is a separate pool fired
// at the Shibuya cast beat (abilities.executeMakiShibuyaUltimate), so the two never collide.
const MAKI_LOW_HEALTH_RATIO = 0.30
function applyMakiHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "maki" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickMakiVoice("hitReact"), null) } catch (_) {}
}
function applyMakiOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "maki" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickMakiVoice("combatBark"), null) } catch (_) {}
}
function applyMakiLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "maki" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * MAKI_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickMakiVoice("lowHealth"), null) } catch (_) {}
  }
}
// TOJI voice (same shape as Maki; audio-only, EN+JA sets with JA active). Reuses MAKI_LOW_HEALTH_RATIO (0.30).
// Cast lines (sword/chain/playful-cloud specials) + the two comeback beats live in abilities.js; here = hit /
// offense / low-health. lowHealth is the GENERIC hurt line — the defiant comeback-save shouts are separate pools.
function applyTojiHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "toji" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickTojiVoice("hitReact"), null) } catch (_) {}
}
function applyTojiOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "toji" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickTojiVoice("combatBark"), null) } catch (_) {}
}
function applyTojiLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "toji" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * MAKI_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickTojiVoice("lowHealth"), null) } catch (_) {}
  }
}
// YUJI voice (same shape as Maki; audio-only, EN+JA sets with JA active). Reuses MAKI_LOW_HEALTH_RATIO (0.30).
// Cast lines (cursed-energy Y specials + Black Flash ult) live in abilities.js; here = hit / offense / low-health.
function applyYujiHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "yuji" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickYujiVoice("hitReact"), null) } catch (_) {}
}
function applyYujiOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "yuji" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"     // Divergent Fist heavy carries the "Divergent!" line inside the offense pool
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickYujiVoice("offense"), null) } catch (_) {}
}
function applyYujiLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "yuji" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * MAKI_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickYujiVoice("lowHealth"), null) } catch (_) {}
  }
}
// MIWA voice (same shape as Maki; JP-dub, audio-only). Reuses MAKI_LOW_HEALTH_RATIO (0.30).
function applyMiwaHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "miwa" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickMiwaVoice("hitReact"), null) } catch (_) {}
}
function applyMiwaOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "miwa" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickMiwaVoice("combatBark"), null) } catch (_) {}
}
function applyMiwaLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "miwa" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * MAKI_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickMiwaVoice("lowHealth"), null) } catch (_) {}
  }
}
// MADARA voice (audio-only, JA) — mirrors the Miwa hit/offense/low-health hooks; cast lines live on his
// specials/ult (abilities.js). No-op for every other fighter.
function applyMadaraHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "madara" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickMadaraVoice("hitReact"), null) } catch (_) {}
}
function applyMadaraOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "madara" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickMadaraVoice("combatBark"), null) } catch (_) {}
}
function applyMadaraLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "madara" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * MAKI_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickMadaraVoice("lowHealth"), null) } catch (_) {}
  }
}
// HASHIRAMA voice (audio-only, JA) — mirrors the Madara hit/offense/low-health hooks; per-technique cast
// lines (Mokuton/TreeSummon/WoodGolem/Gates/Sealing) live on his specials/ult (abilities.js). No-op for
// every other fighter.
function applyHashiramaHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "hashirama" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickHashiramaVoice("hitReact"), null) } catch (_) {}
}
function applyHashiramaOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "hashirama" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickHashiramaVoice("combatBark"), null) } catch (_) {}
}
function applyHashiramaLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "hashirama" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * MAKI_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickHashiramaVoice("lowHealth"), null) } catch (_) {}
  }
}
// LIGHT YAGAMI voice (audio-only, JA) — mirrors the Madara hit/offense/low-health hooks; special/ultimate
// cast lines live on his abilities (abilities.js). Unidentified pack → general (not per-technique) barks.
function applyLightHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "light" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickLightVoice("hitReact"), null) } catch (_) {}
}
function applyLightOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "light" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickLightVoice("combatBark"), null) } catch (_) {}
}
function applyLightLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "light" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * MAKI_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickLightVoice("lowHealth"), null) } catch (_) {}
  }
}
// PAIN voice (audio-only, JA) — mirrors the Madara hit/offense/low-health hooks; per-technique cast lines
// (Shinra Tensei / Bansho Ten'in / Chibaku Tensei) + assist calls live on his specials/ult (abilities.js).
// SHARED with SIX PATHS OF PAIN: the multi-identity char reuses solo Pain's exact audio files (no source
// of its own). Hit-react / offense-bark / low-health are generic effort/reaction sounds → shared verbatim
// across every Path (no "commanding" narrative frame needed for a grunt). No-op for every other fighter.
const _isPainVoiceChar = k => { const r = (k || "").toLowerCase(); return r === "pain" || r === "six_paths_pain" }
function applyPainHitVoice(defender, cat, dmg) {
  if (!defender || !_isPainVoiceChar(defender.rosterKey) || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickPainVoice("hitReact"), null) } catch (_) {}
}
function applyPainOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || !_isPainVoiceChar(attacker.rosterKey) || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickPainVoice("combatBark"), null) } catch (_) {}
}
function applyPainLowHealthVoice(defender) {
  if (!defender || !_isPainVoiceChar(defender.rosterKey) || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * MAKI_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickPainVoice("lowHealth"), null) } catch (_) {}
  }
}
// OBITO voice (audio-only, JA) — mirrors the Madara hit/offense/low-health hooks; cast lines live on his
// specials/ult + the Kamui-intangibility toggle (abilities.js). No-op for every other fighter.
function applyObitoHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "obito" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickObitoVoice("hitReact"), null) } catch (_) {}
}
function applyObitoOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "obito" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickObitoVoice("combatBark"), null) } catch (_) {}
}
// TOBI (masked Obito alias) — general combat bark on a heavy / long-string connect. Own pool, no coupling
// to Obito. Specials + ult use their own cast lines (they set _atkVoiceCd so they don't also bark here).
function applyTobiOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "tobi" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickTobiVoice("combatBark"), null) } catch (_) {}
}
function applyObitoLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "obito" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * MAKI_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickObitoVoice("lowHealth"), null) } catch (_) {}
  }
}
// ICHIGO voice (audio-only, JA) — mirrors the Madara hit/offense/low-health hooks; cast lines live on his
// specials/ult/rekka (abilities.js). No-op for every other fighter.
function applyIchigoHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "ichigo" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickIchigoVoice("hitReact"), null) } catch (_) {}
}
function applyIchigoOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "ichigo" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickIchigoVoice("combatBark"), null) } catch (_) {}
}
function applyIchigoLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "ichigo" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * MAKI_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickIchigoVoice("lowHealth"), null) } catch (_) {}
  }
}
// ZARAKI voice (audio-only, JA) — mirrors the Madara/Ichigo hit/offense/low-health hooks; cast lines (Shikai/
// Bankai/Yachiru) live in abilities.js. Covers BOTH Zaraki entries (base + the dedicated Shikai char). No-op for everyone else.
function isZarakiKey(f) { const k = (f?.rosterKey || "").toLowerCase(); return k === "zaraki" || k === "zaraki_shikai" }
function applyZarakiHitVoice(defender, cat, dmg) {
  if (!isZarakiKey(defender) || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickZarakiVoice("hit"), null) } catch (_) {}
}
function applyZarakiOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !isZarakiKey(attacker) || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickZarakiVoice("offense"), null) } catch (_) {}
}
function applyZarakiLowHealthVoice(defender) {
  if (!isZarakiKey(defender) || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * MAKI_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickZarakiVoice("lowHealth"), null) } catch (_) {}
  }
}
// SUKUNA voice (same shape as Maki/Miwa; JA default, EN switchable — audio-only). Reuses MAKI_LOW_HEALTH_RATIO (0.30).
// Sukuna is ENTERTAINED by a good hit rather than hurt, so `hitReact` reads as approval ("Nice attack." / "More!").
function applySukunaHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "sukuna" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickSukunaVoice("hitReact"), null) } catch (_) {}
}
// ALTERNATE SUKUNA hit-react — same "impressed, not hurt" hook, but drawing the TONE-FILTERED (measured/
// approving) pool: "Good hit." / "Well placed." / "Perhaps you are a worthy opponent." (no cruel deliveries).
function applyAltSukunaHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "alt_sukuna" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickAltSukunaVoice("hitReact"), null) } catch (_) {}
}
// offense-connect bark lives at the PRESERVED trigger point below (applySukunaOffenseVoice, was a no-op stub
// from the pack deletion — now rebuilt in place, reusing its existing dispatch in resolveAttackHit).
function applySukunaLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "sukuna" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * MAKI_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickSukunaVoice("lowHealth"), null) } catch (_) {}
  }
}

// ── SHINOBU KOCHO VOICE LINES (audio-only; Japanese Demon Slayer pack) ──
// DEFENDER reaction — split by hit strength: STRONG hits (heavy/special/ultimate/launcher/spike) draw the
// reaction pool ("Dangerous!" / "Why would you?"); LIGHT hits draw the exertion grunt cluster. One line
// per _hitVoiceCd window; unblocked hits only. Low-health has a SEPARATE pool (below).
function applyShinobuHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "shinobu" || (defender._hitVoiceCd > 0)) return
  const strong = cat === "heavy" || cat === "special" || cat === "ultimate" || cat === "launcher" || cat === "spike" || (dmg || 0) >= 55
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickShinobuVoice(strong ? "hitReact" : "hitGrunt"), null) } catch (_) {}
}

// ATTACKER connect — general combat bark ("Here I go!") on a HEAVY connect OR a long BASIC light string.
// Her poison/dance specials + ultimate fire their OWN cast lines and set _atkVoiceCd on cast, so they're
// excluded here (no cast+connect double). Shared _atkVoiceCd → one line per window; blocked suppresses it.
function applyShinobuOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "shinobu" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickShinobuVoice("combatBark"), null) } catch (_) {}
}

// LOW-HEALTH bark — "This is... oh no." — fires ONCE the first time Shinobu drops to/below the threshold
// (same pattern as Rengoku/Gon/Zenitsu). Random pick (single clip here).
const SHINOBU_LOW_HEALTH_RATIO = 0.25
function applyShinobuLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "shinobu" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 960
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * SHINOBU_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickShinobuVoice("lowHealth"), null) } catch (_) {}
  }
}

// ── INOSUKE HASHIBIRA VOICE LINES (audio-only; Japanese Demon Slayer / Hinokami Chronicles pack) ──
// DEFENDER reaction — split by hit strength: STRONG hits (heavy/special/ultimate/launcher/spike/≥55) draw
// the reaction pool ("What the hell?!" / "Don't screw with me!"); LIGHT hits draw the exertion grunt
// cluster. One line per _hitVoiceCd window; unblocked hits only. Low-health has a SEPARATE pool (below).
function applyInosukeHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "inosuke" || (defender._hitVoiceCd > 0)) return
  const strong = cat === "heavy" || cat === "special" || cat === "ultimate" || cat === "launcher" || cat === "spike" || (dmg || 0) >= 55
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickInosukeVoice(strong ? "hitReact" : "hitGrunt"), null) } catch (_) {}
}

// ATTACKER connect — general combat bark ("I got it!" / "Prepare yourself!") on a HEAVY connect OR a long
// BASIC light string. His Beast-Breathing cinematic specials + Assist fire their OWN cast lines and set
// _atkVoiceCd on cast, so they're excluded here (no cast+connect double). Shared _atkVoiceCd → one line
// per window; blocked suppresses it.
function applyInosukeOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "inosuke" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickInosukeVoice("combatBark"), null) } catch (_) {}
}

// LOW-HEALTH bark — "I won't lose." / "Don't underestimate me!" — fires ONCE the first time Inosuke drops
// to/below the threshold (same pattern as Shinobu/Rengoku/Gon/Zenitsu). Random pick.
const INOSUKE_LOW_HEALTH_RATIO = 0.25
function applyInosukeLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "inosuke" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1040
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * INOSUKE_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickInosukeVoice("lowHealth"), null) } catch (_) {}
  }
}

// ── NEZUKO KAMADO GRUNT LINES (audio-only; muffled grunts — no dialogue, sorted by acoustic characteristics) ──
// DEFENDER reaction — split by hit strength: STRONG hits draw the bright/sharp hitReact grunts; LIGHT hits draw
// the short hitGrunt cluster. One line per _hitVoiceCd window; unblocked hits only. Low-health = separate pool.
// JASON — non-verbal combat SFX (audio-only; ZERO gameplay effect). All four hooks below no-op for any
// fighter that isn't Jason.
// ATTACK EFFORT: a grunt on the active-frame of a light/heavy/up/down_air normal (NOT the air normal, per
// the wiring brief). Light-tier (light + crouch-light) uses the quick jab grunt; heavy-tier (heavy/up/
// down_air + crouch-heavy) uses the committed swing grunt. Gated by _jAtkVoiceCd so a fast jab string
// doesn't machine-gun grunts. Called once per attack at its first active frame (updateCombat active branch).
const JASON_EFFORT_MOVES = new Set(["light", "heavy", "up", "down_air"])
function applyJasonAttackVoice(fighter) {
  if (!fighter || (fighter.rosterKey || "").toLowerCase() !== "jason" || (fighter._jAtkVoiceCd || 0) > 0) return
  const move = fighter.currentMove || fighter.currentAttack?.name || ""
  if (!JASON_EFFORT_MOVES.has(move)) return   // air normal + the special have no effort grunt (special has its own cast voice)
  const lightTier = move === "light" || fighter._crouchAttackVariant === "crouchLight"
  fighter._jAtkVoiceCd = 24
  try { sound?.playSfxFile?.(pickJasonVoice(lightTier ? "effortLight" : "effortHeavy"), null) } catch (_) {}
}
// HIT REACTION: a pained grunt when Jason takes a STRONG (heavy/special-tier) hit — NOT on light pokes.
// Shares the standard _hitVoiceCd window (one line per ~150f), unblocked hits only (caller gates block).
function applyJasonHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "jason" || (defender._hitVoiceCd > 0)) return
  const strong = cat === "heavy" || cat === "special" || cat === "ultimate" || cat === "launcher" || cat === "spike" || (dmg || 0) >= 55
  if (!strong) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickJasonVoice("hitReact"), null) } catch (_) {}
}
// ISSHIKI hit-reaction voice (audio-only, JA) — LIGHT vs HEAVY split (task slots 10 & 11): a weak hit gets a
// short dismissive grunt, a strong (heavy/special/ult/launcher/spike or ≥55 dmg) hit gets an arrogant reaction.
// No-op for every other fighter; unblocked hits only (caller gates block); one line per ~150f (_hitVoiceCd).
function applyIsshikiHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "isshiki" || (defender._hitVoiceCd > 0)) return
  const strong = cat === "heavy" || cat === "special" || cat === "ultimate" || cat === "launcher" || cat === "spike" || (dmg || 0) >= 55
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickIsshikiVoice(strong ? "hitHeavy" : "hitLight"), null) } catch (_) {}
}
// HIRUZEN combo-effort voice (audio-only, JA) — a short strike shout on his punch-combo normals, gated by
// _hzAtkVoiceCd so a fast string doesn't machine-gun lines. Air normal excluded (it's a fallback pose).
const HIRUZEN_EFFORT_MOVES = new Set(["light", "heavy", "up", "down_air"])
function applyHiruzenAttackVoice(fighter) {
  if (!fighter || (fighter.rosterKey || "").toLowerCase() !== "hiruzen" || (fighter._hzAtkVoiceCd || 0) > 0) return
  const move = fighter.currentMove || fighter.currentAttack?.name || ""
  if (!HIRUZEN_EFFORT_MOVES.has(move)) return
  fighter._hzAtkVoiceCd = 30
  try { sound?.playSfxFile?.(pickHiruzenVoice("effort"), null) } catch (_) {}
}
// HIRUZEN hit-reaction voice (audio-only, JA) — LIGHT dismissive vs HEAVY defiant, split by cat/dmg. No-op
// for every other fighter; unblocked hits only (caller gates block); one line per ~150f (_hitVoiceCd).
function applyHiruzenHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "hiruzen" || (defender._hitVoiceCd > 0)) return
  const strong = cat === "heavy" || cat === "special" || cat === "ultimate" || cat === "launcher" || cat === "spike" || (dmg || 0) >= 55
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickHiruzenVoice(strong ? "hitHeavy" : "hitLight"), null) } catch (_) {}
}
// SAITAMA hit-reaction voice (audio-only) — a random battle bark on a LIGHT (non-strong) hit only. STRONG
// hits are left SILENT (heavy hit-react is a flagged open gap — no correct-content clip). No-op for every
// other fighter; unblocked hits only (caller gates block); one bark per ~150f (_hitVoiceCd).
function applySaitamaHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "saitama" || (defender._hitVoiceCd > 0)) return
  // Gated by CATEGORY (not a damage threshold): barks fire on LIGHT-category pokes only. STRONG categories
  // (heavy/special/ultimate/launcher/spike) are left SILENT — heavy hit-react is a flagged open gap.
  const strong = cat === "heavy" || cat === "special" || cat === "ultimate" || cat === "launcher" || cat === "spike"
  if (strong) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickSaitamaVoice("hitLight"), null) } catch (_) {}
}
// MAYURI combo-effort voice (audio-only, JA) — a short strike shout on his command-chain / normal, gated by
// _mayuriAtkVoiceCd so a fast string doesn't machine-gun lines. Air normal excluded (fallback pose).
const MAYURI_EFFORT_MOVES = new Set(["light", "heavy", "up", "down_air", "mayuriCmd1", "mayuriCmd2"])
function applyMayuriAttackVoice(fighter) {
  if (!fighter || (fighter.rosterKey || "").toLowerCase() !== "mayuri" || (fighter._mayuriAtkVoiceCd || 0) > 0) return
  const move = fighter.currentMove || fighter.currentAttack?.name || ""
  if (!MAYURI_EFFORT_MOVES.has(move)) return
  fighter._mayuriAtkVoiceCd = 32
  try { sound?.playSfxFile?.(pickMayuriVoice("effort"), null) } catch (_) {}
}
// MAYURI hit-reaction voice (audio-only, JA) — LIGHT pained grunt vs HEAVY defiant, split by cat/dmg. No-op
// for every other fighter; unblocked hits only (caller gates block); one line per ~150f (_hitVoiceCd).
function applyMayuriHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "mayuri" || (defender._hitVoiceCd > 0)) return
  const strong = cat === "heavy" || cat === "special" || cat === "ultimate" || cat === "launcher" || cat === "spike" || (dmg || 0) >= 55
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickMayuriVoice(strong ? "hitHeavy" : "hitLight"), null) } catch (_) {}
}
// YAMAMOTO attack-effort shout — normals + the multi-slash command chain (yamamotoCombo). CALM/measured pool
// (per the unhurried archetype), gated by _yamamotoAtkVoiceCd so a string doesn't machine-gun. Air normal
// excluded (fallback pose). No-op for every other fighter.
const YAMAMOTO_EFFORT_MOVES = new Set(["light", "heavy", "up", "down_air", "yamamotoCombo"])
function applyYamamotoAttackVoice(fighter) {
  if (!fighter || (fighter.rosterKey || "").toLowerCase() !== "yamamoto" || (fighter._yamamotoAtkVoiceCd || 0) > 0) return
  const move = fighter.currentMove || fighter.currentAttack?.name || ""
  if (!YAMAMOTO_EFFORT_MOVES.has(move)) return
  fighter._yamamotoAtkVoiceCd = 40
  try { sound?.playSfxFile?.(pickYamamotoVoice("effort"), null) } catch (_) {}
}
// YAMAMOTO hit-reaction voice (audio-only, JA) — LIGHT pained grunt vs the INTENSE heavy bark, split by
// cat/dmg. Unblocked hits only (caller gates block); one line per ~150f (_hitVoiceCd). No-op otherwise.
function applyYamamotoHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "yamamoto" || (defender._hitVoiceCd > 0)) return
  const strong = cat === "heavy" || cat === "special" || cat === "ultimate" || cat === "launcher" || cat === "spike" || (dmg || 0) >= 55
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickYamamotoVoice(strong ? "hitHeavy" : "hitLight"), null) } catch (_) {}
}
// OROCHIMARU hit-reaction voice (audio-only, JA) — LIGHT pain grunt vs HEAVY/strong yelp, split by cat/dmg.
// No-op for every other fighter; unblocked hits only (caller gates block); one line per ~150f (_hitVoiceCd).
function applyOrochimaruHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "orochimaru" || (defender._hitVoiceCd > 0)) return
  const strong = cat === "heavy" || cat === "special" || cat === "ultimate" || cat === "launcher" || cat === "spike" || (dmg || 0) >= 55
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickOrochimaruVoice(strong ? "hitHeavy" : "hitLight"), null) } catch (_) {}
}
// KIBA hit-reaction voice (audio-only, JA) — LIGHT pained grunt vs HEAVY/strong defiant yelp, split by cat/dmg.
// No-op for every other fighter; unblocked hits only (caller gates block); one line per ~150f (_hitVoiceCd).
function applyKibaHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "kiba" || (defender._hitVoiceCd > 0)) return
  const strong = cat === "heavy" || cat === "special" || cat === "ultimate" || cat === "launcher" || cat === "spike" || (dmg || 0) >= 55
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickKibaVoice(strong ? "hitHeavy" : "hitLight"), null) } catch (_) {}
}
// KIBA attack-effort shout (audio-only, JA) — a short strike shout on his LIGHT fang-claw flurry, gated by
// _kibaAtkVoiceCd so the long stitched combo doesn't machine-gun. Only the light normal (his signature flurry).
function applyKibaAttackVoice(fighter) {
  if (!fighter || (fighter.rosterKey || "").toLowerCase() !== "kiba" || (fighter._kibaAtkVoiceCd || 0) > 0) return
  if ((fighter.currentMove || fighter.currentAttack?.name || "") !== "light") return
  fighter._kibaAtkVoiceCd = 40
  try { sound?.playSfxFile?.(pickKibaVoice("effort"), null) } catch (_) {}
}
// NAOYA hit-reaction voice (audio-only, JA) — LIGHT soft pained grunt vs HEAVY/strong defiant grunt/curse.
function applyNaoyaHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "naoya" || (defender._hitVoiceCd > 0)) return
  const strong = cat === "heavy" || cat === "special" || cat === "ultimate" || cat === "launcher" || cat === "spike" || (dmg || 0) >= 55
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickNaoyaVoice(strong ? "hitHeavy" : "hitLight"), null) } catch (_) {}
}
// NAOYA attack-effort shout (audio-only, JA) — a short strike grunt on his LIGHT jab, gated by _naoyaAtkVoiceCd
// so a fast poke string doesn't machine-gun. Only the light normal.
function applyNaoyaAttackVoice(fighter) {
  if (!fighter || (fighter.rosterKey || "").toLowerCase() !== "naoya" || (fighter._naoyaAtkVoiceCd || 0) > 0) return
  if ((fighter.currentMove || fighter.currentAttack?.name || "") !== "light") return
  fighter._naoyaAtkVoiceCd = 44
  try { sound?.playSfxFile?.(pickNaoyaVoice("effort"), null) } catch (_) {}
}
// BORUTO hit-reaction voice (audio-only, JA) — KARMA-AWARE: while transformed uses the SEPARATE Karma hit
// pool, else the base light/heavy split. No-op for others; unblocked hits only; one line per ~150f (_hitVoiceCd).
function applyBorutoHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "boruto" || (defender._hitVoiceCd > 0)) return
  const strong = cat === "heavy" || cat === "special" || cat === "ultimate" || cat === "launcher" || cat === "spike" || (dmg || 0) >= 55
  defender._hitVoiceCd = 150
  try {
    if (defender._karmaActive) sound?.playSfxFile?.(pickBorutoKarmaVoice("hit"), null)         // transformed → Momoshiki Karma hit pool (separate)
    else sound?.playSfxFile?.(pickBorutoVoice(strong ? "hitHeavy" : "hitLight"), null)
  } catch (_) {}
}
// BORUTO attack-effort/cast shout (audio-only, JA) — light flurry effort + heavy cast, gated by _borutoAtkVoiceCd.
function applyBorutoAttackVoice(fighter) {
  if (!fighter || (fighter.rosterKey || "").toLowerCase() !== "boruto" || (fighter._borutoAtkVoiceCd || 0) > 0) return
  const move = fighter.currentMove || fighter.currentAttack?.name || ""
  if (move !== "light" && move !== "heavy") return
  fighter._borutoAtkVoiceCd = 40
  try { sound?.playSfxFile?.(pickBorutoVoice(move === "heavy" ? "heavy" : "lightEffort"), null) } catch (_) {}
}
function applyNezukoHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "nezuko" || (defender._hitVoiceCd > 0)) return
  const strong = cat === "heavy" || cat === "special" || cat === "ultimate" || cat === "launcher" || cat === "spike" || (dmg || 0) >= 55
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickNezukoVoice(strong ? "hitReact" : "hitGrunt"), null) } catch (_) {}
}
// ATTACKER connect — combat/taunt bark on a HEAVY connect OR a long BASIC light string. Shared _atkVoiceCd →
// one line per window; blocked suppresses it. (Nezuko's specials/ults have no separate cast lines — she's muffled.)
function applyNezukoOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "nezuko" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickNezukoVoice("combatBark"), null) } catch (_) {}
}
// LOW-HEALTH grunt — fires ONCE the first time Nezuko drops to/below the threshold (same pattern as siblings).
const NEZUKO_LOW_HEALTH_RATIO = 0.25
function applyNezukoLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "nezuko" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1020
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * NEZUKO_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickNezukoVoice("lowHealth"), null) } catch (_) {}
  }
}

// ── SAMURAI RED RANGER VOICE LINES (audio-only; English Power Rangers Samurai pack) ──
// DEFENDER reaction — general hit-react line ("What in the world?!"). One line per _hitVoiceCd window;
// unblocked hits only. Low-health has a SEPARATE pool (below).
function applySamuraiHitVoice(defender, cat, dmg) {
  if (!defender || (defender._hitVoiceCd > 0)) return
  const rk = (defender.rosterKey || "").toLowerCase()
  let clip = null
  if (rk === "samurai_red_ranger") clip = pickSamuraiVoice("hitReact")
  else if (rk === "gold_samurai_ranger") clip = pickGoldSamuraiVoice("hitReact")
  else return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(clip, null) } catch (_) {}
}

// ATTACKER connect — combat bark ("I'll take that." / "Finish this!") on a HEAVY connect OR a long BASIC
// light string. His Flame Slash special, Flame-Chain finisher, Mega activation + ultimate fire their OWN
// cast lines and set _atkVoiceCd on cast, so they're excluded here (no cast+connect double). Shared
// _atkVoiceCd → one line per window; blocked suppresses it.
function applySamuraiOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker._atkVoiceCd > 0)) return
  const rk = (attacker.rosterKey || "").toLowerCase()
  if (rk !== "samurai_red_ranger" && rk !== "gold_samurai_ranger") return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  const clip = rk === "gold_samurai_ranger" ? pickGoldSamuraiVoice("combatBark") : pickSamuraiVoice("combatBark")
  try { sound?.playSfxFile?.(clip, null) } catch (_) {}
}

// LOW-HEALTH bark — "Better backpedal." — fires ONCE the first time the Samurai drops to/below the
// threshold (same pattern as Rengoku/Shinobu/Gon). Random pick (single clip here).
const SAMURAI_LOW_HEALTH_RATIO = 0.25
function applySamuraiLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "samurai_red_ranger" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1090
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * SAMURAI_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickSamuraiVoice("lowHealth"), null) } catch (_) {}
  }
}

// ── HISOKA MORROW VOICE LINES (audio-only; Japanese "Nen Impact" pack) ──
// DEFENDER reaction — delighted/dismissive pool ("No no~", "Impressive~", "Irresistible~"). One line
// per _hitVoiceCd window; unblocked hits only. Hisoka has a SEPARATE low-health pool (below).
function applyHisokaHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "hisoka" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickHisokaVoice("hitReact"), null) } catch (_) {}
}

// ATTACKER connect — combat barks ("You won't get away", "You're in the way~") on a HEAVY connect OR a
// long BASIC light string, with a ~30% chance to pull a flirty taunt one-liner instead (Hisoka has no
// `taunt` action → the taunt pool rides this trigger; Killua/Rick precedent). His SPECIALS (Bungee Gum,
// Texture Surprise, Overdrive, Card Flourish rekka) fire their OWN cast lines and set _atkVoiceCd on
// cast, so they're excluded here (no cast+connect double). Shared _atkVoiceCd → one line per window.
function applyHisokaOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "hisoka" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickHisokaVoice(Math.random() < 0.30 ? "taunt" : "combatBark"), null) } catch (_) {}
}

// LOW-HEALTH bark — Hisoka is THRILLED by danger: "I can't stand it — irresistible~" / "How tantalizing~".
// Fires ONCE the first time he drops to/below the threshold (same pattern as Gon/Naruto/Itachi).
const HISOKA_LOW_HEALTH_RATIO = 0.25
function applyHisokaLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "hisoka" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * HISOKA_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickHisokaVoice("lowHealth"), null) } catch (_) {}
  }
}

// ── MINATO NAMIKAZE VOICE LINES (audio-only; Japanese Storm-Connections pack) ──
// DEFENDER reaction — "oh nice / I won't lose / I'm serious now" on an unblocked hit. One line per
// _hitVoiceCd window. Minato has a SEPARATE low-health pool (below).
function applyMinatoHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "minato" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickMinatoVoice("hitReact"), null) } catch (_) {}
}

// ATTACKER connect — offense barks on a HEAVY connect OR a long BASIC light string. Since Minato has
// no taunt ACTION, the taunt pool rides this too (30% taunt / 70% hitConnect — Killua precedent). His
// SPECIALS fire their own cast lines and set _atkVoiceCd on cast, so they're excluded here.
function applyMinatoOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "minato" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickMinatoVoice(Math.random() < 0.30 ? "taunt" : "hitConnect"), null) } catch (_) {}
}

// LOW-HEALTH bark — "I'll fight to the end" / "no matter what happens to this body" — fires ONCE the
// first time Minato drops to/below the threshold (same pattern as Naruto/Gon/Itachi).
const MINATO_LOW_HEALTH_RATIO = 0.25
function applyMinatoLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "minato" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * MINATO_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickMinatoVoice("lowHealth"), null) } catch (_) {}
  }
}

// ── TOBIRAMA SENJU VOICE LINES (audio-only; Japanese pack) ──
// ATTACKER connect — his overconfident taunt one-liners ("No resistance", "A shinobi of your caliber
// has fallen"…) on a STRONG connect (heavy/special/ultimate) OR a long BASIC light string. Tobirama has
// NO taunt action (enrolling him in the heal-taunt would change gameplay — excluded), so the taunt pool
// rides this connect trigger (Rick precedent). Shared _atkVoiceCd → one line per window; blocked suppresses.
function applyTobiramaOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "tobirama" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickTobiramaVoice("taunt"), null) } catch (_) {}
}

// ── THE FLASH VOICE LINES (audio-only; Injustice 2 pack, transcribed → FLASH_VOICE_LOG.md) ──
// DEFENDER reaction — one spoken line ("Not again.") + the verified effort-grunt set. One line per
// _hitVoiceCd window; unblocked hits only.
function applyFlashHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "flash" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  // SKIN OVERRIDE: the Reverse Flash skin REPLACES base Flash's reaction line (skinClip || base), same
  // priority the intro site uses. Under any other skin pickSkinVoice returns null → base Flash unchanged.
  const skinClip = pickSkinVoice("flash", defender.skinId, "hitReact")
  try { sound?.playSfxFile?.(skinClip || pickFlashVoice("hitReact"), null) } catch (_) {}
}

// ATTACKER connect — Flash's quippy speed trash-talk on a STRONG connect (heavy/special/ultimate) OR a
// long BASIC light string. No taunt action (heal-taunt would change gameplay — excluded), so the taunt
// pool rides this connect trigger (Rick precedent). Shared _atkVoiceCd → one line per window; blocked suppresses.
function applyFlashOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "flash" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  // SKIN OVERRIDE: the Reverse Flash skin REPLACES base Flash's connect line — ~30% taunt / 70% hit-connect
  // (Killua precedent). Under any other skin pickSkinVoice returns null → base Flash taunt pool, unchanged.
  const skinClip = pickSkinVoice("flash", attacker.skinId, Math.random() < 0.30 ? "taunt" : "hitConnect")
  try { sound?.playSfxFile?.(skinClip || pickFlashVoice("taunt"), null) } catch (_) {}
}

// ── BATMAN VOICE LINES (audio-only; Injustice 2 pack, transcribed → BATMAN_VOICE_LOG.md) ──
// DEFENDER reaction — the verified effort-grunt set (clips 60-66). One line per _hitVoiceCd window;
// unblocked hits only.
function applyBatmanHitVoice(defender, cat, dmg) {
  if (!defender || voiceKey(defender.rosterKey) !== "batman" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickBatmanVoice("hitReact"), null) } catch (_) {}
}

// ATTACKER connect — Batman's cold trash-talk on a STRONG connect (heavy/special/ultimate) OR a long
// BASIC light string. No taunt action (heal-taunt would change gameplay — excluded), so the taunt pool
// rides this connect trigger (Flash/Gon precedent). Shared _atkVoiceCd → one line per window; blocked suppresses.
function applyBatmanOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || voiceKey(attacker.rosterKey) !== "batman" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickBatmanVoice("taunt"), null) } catch (_) {}
}

// ── SPIDER-MAN VOICE (Marvel Rivals pack; audio-only, no gameplay effect) — three combat hooks (Batman/Gon
// precedent). (1) DEFENDER hit-reaction: LIGHT pain grunt vs STRONG louder pained line (split by cat/dmg).
// (2) ATTACKER quip: his chatty banter pool on a STRONG / long-string connect (occasional flavor, gated by
// _atkVoiceCd so it never machine-guns). (3) ATTACKER effort: a short wordless strike grunt on the LIGHT
// normal only, on its own fast _spideyAtkVoiceCd. No-op for every non-Spider-Man fighter.
function applySpidermanHitVoice(defender, cat, dmg) {
  if (!defender || voiceKey(defender.rosterKey) !== "spiderman" || (defender._hitVoiceCd > 0)) return
  const strong = cat === "heavy" || cat === "special" || cat === "ultimate" || cat === "launcher" || cat === "spike" || (dmg || 0) >= 55
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickSpidermanVoice(strong ? "hitHeavy" : "hitLight"), null) } catch (_) {}
}
function applySpidermanOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || voiceKey(attacker.rosterKey) !== "spiderman" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 210   // longer than Batman's — quips are flavor, not a per-hit stream
  try { sound?.playSfxFile?.(pickSpidermanVoice("quip"), null) } catch (_) {}
}
function applySpidermanAttackVoice(fighter) {
  if (!fighter || voiceKey(fighter.rosterKey) !== "spiderman" || (fighter._spideyAtkVoiceCd || 0) > 0) return
  if ((fighter.currentMove || fighter.currentAttack?.name || "") !== "light") return
  fighter._spideyAtkVoiceCd = 45
  try { sound?.playSfxFile?.(pickSpidermanVoice("effort"), null) } catch (_) {}
}

// ── OMNI-MAN VOICE LINES ── (MK1 pack; audio-only, no gameplay effect). Same three combat hooks as
// Gon/Batman: DEFENDER hit-reaction, ATTACKER cold trash-talk on a strong/long connect (the taunt pool
// rides the connect trigger — Omni-Man has no taunt action), and a once-only low-HP line. See omnimanVoice.js.
function applyOmniManHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "omniman" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickOmniManVoice("hitReact"), null) } catch (_) {}
}
function applyOmniManOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "omniman" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickOmniManVoice("taunt"), null) } catch (_) {}
}
function applyOmniManLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "omniman" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * 0.30) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickOmniManVoice("lowHealth"), null) } catch (_) {}
  }
}

// ── SUPERMAN VOICE LINES ── (Injustice 2 pack; audio-only, no gameplay effect). Same three combat hooks
// as Omni-Man/Batman: DEFENDER hit-reaction (effort-grunt set), ATTACKER confident trash-talk on a
// strong/long connect (the taunt pool rides the connect trigger), and a once-only low-HP defiance line.
// See supermanVoice.js.
function applySupermanHitVoice(defender, cat, dmg) {
  if (!defender || voiceKey(defender.rosterKey) !== "superman" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickSupermanVoice("hitReact", defender.rosterKey), null) } catch (_) {}
}
function applySupermanOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || voiceKey(attacker.rosterKey) !== "superman" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickSupermanVoice("taunt", attacker.rosterKey), null) } catch (_) {}
}
function applySupermanLowHealthVoice(defender) {
  if (!defender || voiceKey(defender.rosterKey) !== "superman" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * 0.30) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickSupermanVoice("lowHealth", defender.rosterKey), null) } catch (_) {}
  }
}

// ── ONOKI VOICE (Naruto Storm JA pack; audio-only) — taunt-connect + low-HP defiance. No clean
// isolated pain-grunt in the rip, so hitReact is omitted (intro/win live in game.js). See onokiVoice.js.
function applyOnokiOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || voiceKey(attacker.rosterKey) !== "onoki" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickOnokiVoice("taunt"), null) } catch (_) {}
}
function applyOnokiLowHealthVoice(defender) {
  if (!defender || voiceKey(defender.rosterKey) !== "onoki" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000, hp = defender.health || 0
  if (hp > 0 && hp <= max * 0.30) { defender._lowHealthVoiceDone = true; try { sound?.playSfxFile?.(pickOnokiVoice("lowHealth"), null) } catch (_) {} }
}

// ── GENOS VOICE (OPM EN pack; audio-only) — taunt-connect only (pack is 8/10 long compilation
// stitches; only 2 clean single lines survived, intro is the other — game.js). See genosVoice.js.
function applyGenosOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || voiceKey(attacker.rosterKey) !== "genos" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickGenosVoice("taunt"), null) } catch (_) {}
}

// ── BEN 10 CAST VOICE (ben10 / albedo humans + READY aliens + Vilgax; audio-only). ben10VoiceMap.js picks the clip by
// hash(match seed, frame, player) with per-pool cooldowns and the one-voice-per-character 40 ms fade (Homelander pattern).
// A clean connect = effort grunt; a special / ultimate = callout; a long string = taunt. Taking a hit = hit-react.
function applyBen10CastOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker) return
  if (cat === "special" || cat === "ultimate") playBen10Vo("special", attacker)
  else if ((attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN) playBen10Vo("taunt", attacker)
  else playBen10Vo("attack", attacker)
}
function applyBen10CastHitVoice(defender) { if (defender) playBen10Vo("hit", defender) }
// ── INCREDIBLES CAST VOICE (audio-only): the same split via incrediblesVoiceMap.js (no-op for every other rosterKey).
function applyIncrediblesOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker) return
  if (cat === "special" || cat === "ultimate") playIncrediblesVo("special", attacker)
  else if ((attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN) playIncrediblesVo("taunt", attacker)
  else playIncrediblesVo("attack", attacker)
}
function applyAlbedoLowHealthVoice(defender) {
  if (!defender || voiceKey(defender.rosterKey) !== "albedo" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000, hp = defender.health || 0
  if (hp > 0 && hp <= max * 0.30) { defender._lowHealthVoiceDone = true; playBen10Vo("lowHealth", defender) }
}

// ── BARDOCK VOICE LINES ── (DBZ Extreme Butoden English pack; audio-only). Two combat hooks:
// DEFENDER hit-reaction grunt + ATTACKER trash-talk on a strong/long connect (taunt pool rides the
// connect trigger — Bardock has no voice-bound taunt action). No curated low-HP line → no hook. See bardockVoice.js.
function applyBardockHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "bardock" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickBardockVoice("hitReact"), null) } catch (_) {}
}
function applyBardockOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "bardock" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickBardockVoice("taunt"), null) } catch (_) {}
}

// ── BAKI VOICE (JA; audio-only). Quiet monologue pack — no hit-react grunts, so ONLY the
// taunt-connect hook here (intro/win are in game.js). See bakiVoice.js.
function applyBakiOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "baki" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickBakiVoice("taunt"), null) } catch (_) {}
}

// ── BYAKUYA VOICE (JA; audio-only). Hit-react grunt + taunt-connect (intro/win in game.js). See byakuyaVoice.js.
function applyByakuyaHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "byakuya" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickByakuyaVoice("hitReact"), null) } catch (_) {}
}
function applyByakuyaOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "byakuya" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickByakuyaVoice("taunt"), null) } catch (_) {}
}

// ── AOI TODO VOICE (JA-only per Stage 3; audio-only). Hit-react grunt + taunt-connect (intro/win in game.js). See aoiTodoVoice.js.
function applyAoiTodoHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "aoi_todo" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickAoiTodoVoice("hitReact"), null) } catch (_) {}
}
function applyAoiTodoOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "aoi_todo" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickAoiTodoVoice("taunt"), null) } catch (_) {}
}

// ── GOKU VOICE (EN; audio-only). Taunt-connect + once-only low-HP defiance (intro/win in game.js). See gokuVoice.js.
function applyGokuOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "goku" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickGokuVoice("taunt"), null) } catch (_) {}
}
function applyGokuLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "goku" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000, hp = defender.health || 0
  if (hp > 0 && hp <= max * 0.30) { defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickGokuVoice("lowHealth"), null) } catch (_) {} }
}

// ── GOHAN VOICE (EN; audio-only). Hit flinch + taunt-connect (intro/win in game.js). See gohanVoice.js.
function applyGohanHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "gohan" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickGohanVoice("hitReact"), null) } catch (_) {}
}
function applyGohanOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "gohan" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickGohanVoice("taunt"), null) } catch (_) {}
}

// ── GREEN LANTERN VOICE (EN; audio-only). Taunt-connect only (intro/win in game.js). See greenLanternVoice.js.
function applyGreenLanternOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "green_lantern" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickGreenLanternVoice("taunt"), null) } catch (_) {}
}

// ── FRIEZA VOICE (EN; audio-only). Taunt-connect + once-only low-HP admission. No intro/win clip. See friezaVoice.js.
function applyFriezaOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "frieza" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickFriezaVoice("taunt"), null) } catch (_) {}
}
function applyFriezaLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "frieza" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000, hp = defender.health || 0
  if (hp > 0 && hp <= max * 0.30) { defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickFriezaVoice("lowHealth"), null) } catch (_) {} }
}

// ── IRON MAN VOICE (EN; audio-only). Taunt-connect + once-only low-HP line (intro/win in game.js). See ironManVoice.js.
function applyIronManOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || voiceKey(attacker.rosterKey) !== "iron_man" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickIronManVoice("taunt"), null) } catch (_) {}
}
function applyIronManLowHealthVoice(defender) {
  if (!defender || voiceKey(defender.rosterKey) !== "iron_man" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000, hp = defender.health || 0
  if (hp > 0 && hp <= max * 0.30) { defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickIronManVoice("lowHealth"), null) } catch (_) {} }
}

// ── KAKASHI VOICE (JA; audio-only). Hit grunt + taunt-connect + once-only low-HP (intro/win in game.js). See kakashiVoice.js.
function applyKakashiHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "kakashi" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickKakashiVoice("hitReact"), null) } catch (_) {}
}
function applyKakashiOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "kakashi" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickKakashiVoice("taunt"), null) } catch (_) {}
}
function applyKakashiLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "kakashi" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000, hp = defender.health || 0
  if (hp > 0 && hp <= max * 0.30) { defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickKakashiVoice("lowHealth"), null) } catch (_) {} }
}

// ── L (Ryuzaki) VOICE (EN monologue; audio-only). Hit "Huh?" + taunt-connect (intro in game.js; no win/lowHP clip). See lRyuuzakiVoice.js.
function applyLRyuuzakiHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "l_ryuuzaki" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickLRyuuzakiVoice("hitReact"), null) } catch (_) {}
}
function applyLRyuuzakiOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "l_ryuuzaki" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickLRyuuzakiVoice("taunt"), null) } catch (_) {}
}

// ── PICCOLO VOICE (EN; audio-only). Hit flinch + taunt-connect (intro/win in game.js). See piccoloVoice.js.
function applyPiccoloHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "piccolo" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickPiccoloVoice("hitReact"), null) } catch (_) {}
}
function applyPiccoloOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "piccolo" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickPiccoloVoice("taunt"), null) } catch (_) {}
}

// ── MEGUMI VOICE (JA-only per Stage 3; audio-only). Hit + taunt-connect + once-only low-HP (intro/win in game.js). See megumiVoice.js.
function applyMegumiHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "handler" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickMegumiVoice("hitReact"), null) } catch (_) {}
}
function applyMegumiOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "handler" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickMegumiVoice("taunt"), null) } catch (_) {}
}
function applyMegumiLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "handler" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000, hp = defender.health || 0
  if (hp > 0 && hp <= max * 0.30) { defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickMegumiVoice("lowHealth"), null) } catch (_) {} }
}

// (Vilgax's voice moved into the Ben 10 cast dispatch above: applyBen10CastOffenseVoice / applyBen10CastHitVoice.)

// ── YUTA VOICE (JA-only per Stage 3; audio-only). Hit + taunt-connect + once-only low-HP (intro/win in game.js). See yutaVoice.js.
function applyYutaHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "yuta" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickYutaVoice("hitReact"), null) } catch (_) {}
}
function applyYutaOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "yuta" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickYutaVoice("taunt"), null) } catch (_) {}
}
function applyYutaLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "yuta" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000, hp = defender.health || 0
  if (hp > 0 && hp <= max * 0.30) { defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickYutaVoice("lowHealth"), null) } catch (_) {} }
}

// ── IPPO VOICE (JA; audio-only). Hit + taunt-connect + once-only low-HP (intro/win in game.js). See ippoVoice.js.
function applyIppoHitVoice(defender, cat, dmg) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "ippo" || (defender._hitVoiceCd > 0)) return
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(pickIppoVoice("hitReact"), null) } catch (_) {}
}
function applyIppoOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "ippo" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy" || cat === "special" || cat === "ultimate"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickIppoVoice("taunt"), null) } catch (_) {}
}
function applyIppoLowHealthVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "ippo" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000, hp = defender.health || 0
  if (hp > 0 && hp <= max * 0.30) { defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.(pickIppoVoice("lowHealth"), null) } catch (_) {} }
}

// ── ISAAC NETERO VOICE LINES ── (removed — audio files deleted; awaiting fresh audio.
// The hit-connect and startup-grunt trigger POINTS remain in resolveAttackHit / updateCombat
// below; re-wire a neteroVoice module + the applyNetero*Voice helpers here to re-enable.)

// ── SAIKI KUSUO VOICE LINES (audio-only; English-dub deadpan dismissals) ──
// HIT-CONNECT bark — fires when an UNBLOCKED attack CONNECTS (any tier). Saiki's 12 clips are the
// deadpan dismissal pool ("Who cares", "I'll pass", "Not listening"…), which read as an unimpressed
// "landed a hit" line. They were originally wired READY-AND-WAITING onto the universal taunt commit
// (game.js), but Saiki has no `taunt` action so that hook is dormant — this LIVE hit-connect trigger
// is what actually makes them audible in-game. Uses the shared _atkVoiceCd (ticked generically in
// game.js) → one line per window, never spams, suppressed when blocked.
function applySaikiOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "saiki" || (attacker._atkVoiceCd > 0)) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickSaikiVoice("taunt"), null) } catch (_) {}
}

// ── GOJO "LIMITLESS" SKIN VOICE (audio-only; young-Gojo Japanese pack, skin-gated) ──
// These two fire ONLY when a Gojo is wearing the "gojo2" (Limitless) skin — pickSkinVoice
// returns null for the default skin (or any other char), so base Gojo is completely unaffected.
// HIT-CONNECT: an UNBLOCKED Gojo attack lands ("good hit" / "take this" / "you're wide open"…).
// Shared _atkVoiceCd (ticked in game.js) → one line per window, suppressed when blocked.
function applyGojoLimitlessOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "gojo" || (attacker._atkVoiceCd > 0)) return
  const clip = pickSkinVoice("gojo", attacker.skinId, "hitConnect")
  if (!clip) return                                  // default skin → base Gojo (no young pool)
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(clip, null) } catch (_) {}
}
// HIT-REACTION: Gojo TAKES an unblocked hit ("that hurts" / "oops" / "damn it"…). Own _hitVoiceCd
// window (ticked in game.js). No tier split — the young pack's reaction lines are tier-agnostic.
function applyGojoLimitlessHitVoice(defender) {
  if (!defender || (defender.rosterKey || "").toLowerCase() !== "gojo" || (defender._hitVoiceCd > 0)) return
  const clip = pickSkinVoice("gojo", defender.skinId, "hitReact")
  if (!clip) return                                  // default skin → base Gojo (no young pool)
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.(clip, null) } catch (_) {}
}

// ── OMEGA RANGER VOICE LINES (audio-only; same pattern as Naruto/Sasuke/Rick above) ──
// DEFENDER reaction — LIGHT tier ONLY ("No!"). Omega ships a single light-stagger reaction clip
// (the hit_1 flinch); a heavy/knockdown-tier hit has no VO here, so it stays silent by design (not
// a mis-tier). One line per _hitVoiceCd window (ticked in game.js); only on an UNBLOCKED hit.
function applyOmegaRangerHitVoice(defender, cat, dmg) {
  if ((defender.rosterKey || "").toLowerCase() !== "omega_ranger" || (defender._hitVoiceCd > 0)) return
  const heavy = cat === "heavy" || cat === "launcher" || cat === "spike" ||
    cat === "special" || cat === "ultimate" || dmg >= 55
  if (heavy) return                                            // light stagger (hit_1) only
  defender._hitVoiceCd = 150
  try { sound?.playSfxFile?.("omega_hit_reaction_light.mp3", null) } catch (_) {}
}

// ATTACKER offense — priority-ordered, shared _atkVoiceCd (one line per window):
//   (1) a full multi-hit SWORD-SLASH chain (4+ links AND currentMove is an omSword* step) → the
//       combo-finisher "Take it from here?". Fires ONCE at the 4th slash (later slashes fall inside
//       the 150f cooldown), so it never barks on a single slash. Naruto's combo-burst precedent,
//       but scoped to the sword string so a random 4-hit mix doesn't trigger the sword finisher.
//   (2) a STRONG single HEAVY-normal connect (not a light poke) → "Had enough?". Specials/Ultimate
//       are EXCLUDED here (they resolve to cat "light" and, more importantly, each carries its own
//       dedicated cast bark — Buster/Blast/Hyper Mode — at activation, so re-barking on their connect
//       would double up). blocked=false suppresses on guard.
const OMEGA_SWORD_FINISHER_MIN = 4
function applyOmegaRangerOffenseVoice(attacker, cat, unblocked) {
  if (!unblocked || (attacker.rosterKey || "").toLowerCase() !== "omega_ranger" || (attacker._atkVoiceCd > 0)) return
  const swordChain = (attacker.comboCounter || 0) >= OMEGA_SWORD_FINISHER_MIN &&
    /^omsword/.test((attacker.currentMove || "").toLowerCase())
  const strong = cat === "heavy"
  if (!swordChain && !strong) return
  attacker._atkVoiceCd = 150
  if (swordChain) sound?.playSfxFile?.("omega_combo_finisher.mp3", null)   // full multi-hit sword string
  else            sound?.playSfxFile?.("omega_hit_connect.mp3", null)      // "Had enough?" — strong single
}

// LOW-HEALTH bark — "This wasn't supposed to happen... it's me he's after." Fires ONCE the first
// time Omega drops to/below the threshold (same gate + ratio family as Naruto's low-health line).
const OMEGA_LOW_HEALTH_RATIO = 0.25
function applyOmegaRangerLowHealthVoice(defender) {
  if ((defender.rosterKey || "").toLowerCase() !== "omega_ranger" || defender._lowHealthVoiceDone) return
  const max = defender.maxHealth || 1000
  const hp  = defender.health || 0
  if (hp > 0 && hp <= max * OMEGA_LOW_HEALTH_RATIO) {
    defender._lowHealthVoiceDone = true
    try { sound?.playSfxFile?.("omega_low_health.mp3", null) } catch (_) {}
  }
}

// ── SUKUNA VOICE — pack REBUILT 2026-08-04 (sukunaVoice.js; EN+JA dual pools, JA default). This offense-
// connect hook is the preserved TRIGGER POINT restored in place: it fires on every unblocked Sukuna connect
// and, on a HEAVY or long-combo connect, plays a contemptuous offense bark ("Take this." / "Drop dead." /
// "Die."). His cast/domain lines fire from their own hooks in abilities.js/domains.js and set _atkVoiceCd, so
// this is throttled by the shared _atkVoiceCd (one line / 150f window) to avoid a cast+connect double.
// `defender` is unused here (kept for the preserved dispatch signature).
function applySukunaOffenseVoice(attacker, defender, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "sukuna" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickSukunaVoice("offense"), null) } catch (_) {}
}
// ALTERNATE SUKUNA offense-connect bark — same trigger (strong/long-combo connect), but the NEUTRAL-combat
// pool only ("Take this." / "Here's more.") — the cruel "Drop dead / Die" deliveries are excluded.
function applyAltSukunaOffenseVoice(attacker, defender, cat, unblocked) {
  if (!unblocked || !attacker || (attacker.rosterKey || "").toLowerCase() !== "alt_sukuna" || (attacker._atkVoiceCd > 0)) return
  const strong     = cat === "heavy"
  const longString = (attacker.comboCounter || 0) >= NARUTO_COMBO_BURST_MIN
  if (!strong && !longString) return
  attacker._atkVoiceCd = 150
  try { sound?.playSfxFile?.(pickAltSukunaVoice("offense"), null) } catch (_) {}
}

// ========================
// PARRY / CLASH / GRAB
// ========================

export function checkParry(defender, attacker, hitSparks) {
  if (!defender || !attacker || !attacker.currentAttack) return false
  if (getAttackPhase(attacker) !== "startup") return false
  if (attacker.currentAttack.timer > 5) return false
  if (!(defender._parryInputBuffer > 0)) return false

  attacker.hitstun = 28
  attacker.vx = -attacker.facing * 6
  attacker.attacking = false
  attacker.currentAttack = null

  defender.parryFlash = 12
  defender.invulnTimer = 10
  defender.attackCooldown = 0

  const mx = ((attacker.x + attacker.w / 2) + (defender.x + defender.w / 2)) / 2
  const my = ((attacker.y + attacker.h / 2) + (defender.y + defender.h / 2)) / 2

  if (Array.isArray(hitSparks)) {
    hitSparks.push(Object.assign(poolAcquire("spark"), {
      x: mx,
      y: my,
      timer: 20,
      maxTimer: 20,
      category: "parry",
      color: "#38bdf8",
      lines: 12,
      radius: 32
    }))
  }

  try { sound?.play?.(SFX?.COUNTER_HIT) } catch (_) {}
  // SASUKE parry voice — "Not an attack I can't see through" on a successful parry read.
  if (defender.rosterKey === "sasuke") { try { sound?.playSfxFile?.("sasuke_counter_reaction.mp3", null) } catch (_) {} }
  // GON parry voice — "I'll return it!" on a successful parry read.
  if ((defender.rosterKey || "").toLowerCase() === "gon") { try { sound?.playSfxFile?.(pickGonVoice("parry"), null) } catch (_) {} }
  return true
}

export function checkClash(p1, p2, hitSparks, camera) {
  if (!p1 || !p2) return false
  if (!attackIsActive(p1.currentAttack) || !attackIsActive(p2.currentAttack)) return false

  const h1 = getAttackHitbox(p1)
  const h2 = getAttackHitbox(p2)
  if (!rectsOverlap(h1, h2)) return false

  const c1 = p1.currentAttack.isUltimate ? "ultimate"
    : p1.currentAttack.isSpecial ? "special"
    : (p1.currentAttack.category || "light")

  const c2 = p2.currentAttack.isUltimate ? "ultimate"
    : p2.currentAttack.isSpecial ? "special"
    : (p2.currentAttack.category || "light")

  const s1 = c1 === "special" || c1 === "ultimate"
  const s2 = c2 === "special" || c2 === "ultimate"

  const hs = HITSTOP.clash

  if (s1 && !s2) {
    p2.hitstun = 14
    p2.vx = -p2.facing * 4
    p2.hitstop = hs
    p2.attacking = false
    p2.currentAttack = null
    p2.clashFlash = 10
  } else if (s2 && !s1) {
    p1.hitstun = 14
    p1.vx = -p1.facing * 4
    p1.hitstop = hs
    p1.attacking = false
    p1.currentAttack = null
    p1.clashFlash = 10
  } else {
    for (const f of [p1, p2]) {
      f.vx = -f.facing * 4
      f.hitstop = hs
      f.attacking = false
      f.currentAttack = null
      f.clashFlash = 10
    }
  }

  const mx = ((p1.x + p1.w / 2) + (p2.x + p2.w / 2)) / 2
  const my = ((p1.y + p1.h / 2) + (p2.y + p2.h / 2)) / 2

  if (Array.isArray(hitSparks)) {
    hitSparks.push(Object.assign(poolAcquire("spark"), {
      x: mx,
      y: my,
      timer: 25,
      maxTimer: 25,
      category: "clash",
      color: "#ffffff",
      lines: 20,
      radius: 48
    }))
  }

  try { camera?.shake?.(12, 10) } catch (_) {}
  return true
}

export function resolveGrab(attacker, defender, context = {}, range = 75) {
  if (!attacker || !defender) return false
  if (buggyNoGrab(defender)) return false   // BUGGY — Festival: the orbiting pieces can't be grabbed (buggy-gated)
  if (!attacker.onGround || !defender.onGround) return false
  if (attacker.comboCounter > 0) return false

  const aCX = attacker.x + attacker.w / 2
  const dCX = defender.x + defender.w / 2
  // `range` defaults to the standard 75px reach; extended-reach grabs (e.g. Naruto's
  // shroud-gated Chakra Arm Grab) pass a larger value. Everything else — tech window,
  // grab state, and the updateGrab() pop-up-and-drop throw — is shared unchanged.
  if (Math.abs(aCX - dCX) > range) return false
  if (gsGrabGate(defender, attacker)) { attacker.attackCooldown = 18; return false }   // Satoru Gojo (Shinjuku): Infinity cannot be grabbed; gojo_shinjuku-gated
  if (defender._mzOn) { attacker.attackCooldown = 18; return false }   // MSV1-MEGAZORD: the Thunder Megazord cannot be grabbed (gated: _mzOn)

  const canTech = !(defender.hitstun > 0 || defender.blockstun > 0)
  if (canTech && (defender.grabInputBuffer || 0) > 0) {
    attacker.attackCooldown = 18
    defender.attackCooldown = 18
    attacker.vx = -attacker.facing * 3
    defender.vx = attacker.facing * 3
    return false
  }

  defender.isGrabbed = true
  benAlienStruck(defender, { kind: "grab", attacker })   // READY form "struck by" log (Brainstorm Pattern Read); no-op otherwise
  defender.grabTimer = 28
  defender.hitstun = 28
  defender.vx = 0
  defender.vy = 0
  defender.colorFlash = 4

  attacker.attacking = false
  attacker.currentAttack = null
  attacker.attackCooldown = 28
  return true
}

export function updateGrab(attacker, defender) {
  if (!defender?.isGrabbed) return

  // NON-DAMAGE PULL-TOWARD-CASTER PAYLOAD (Hisoka Bungee Gum Pull): a sticky-elastic command-grab that
  // REELS the foe IN to a point right in front of the attacker — the mirror-opposite of the Obito
  // `_grabTeleport` warp-AWAY. Stamped per-instance at connect as attacker._grabPull = { gap, hitstun,
  // dmg }. Unlike the other payloads (applied only at release), this EASES defender.x toward the reel
  // point every held frame so the drag is VISIBLE (a gum reel-in, not an instant warp); combat.js:2403
  // skips all defender physics while grabbed, so this easing is the sole mover — nothing fights it. The
  // reel point is recomputed LIVE from the attacker's CURRENT position/facing (the foe stays stuck in
  // front of the caster even if he steps), so no stale world coords are needed here. Stamp-and-clear so
  // a themed value never leaks into the attacker's next generic grab (same discipline as _grabThrowDmg).
  if (attacker && attacker._grabPull) {
    const pull  = attacker._grabPull
    const face  = attacker.facing || 1
    const gap   = pull.gap || 46
    const destX = (attacker.x + (attacker.w || 60) / 2) + face * gap - (defender.w || 60) / 2   // just in front of the caster, live
    defender.vx = 0
    defender.vy = 0
    defender.x += (destX - defender.x) * 0.34        // elastic ease-in (fast, then settling) — the rubbery reel
    defender.grabTimer--
    if (defender.grabTimer <= 0) {
      defender.isGrabbed = false
      attacker._grabPull  = null
      defender.x  = destX                             // snap-settle exactly in front of the attacker
      defender.vx = 0
      defender.vy = 0
      const dmg = pull.dmg || 0                        // pull is the payload → only light chip, not a throw
      if (dmg > 0) applyScaledDamage(defender, dmg, { source: "grab-pull", boostFrom: attacker })
      defender.hitstun    = pull.hitstun || 18         // left briefly stunned in the attacker's face (mixup setup)
      defender.colorFlash = 8
      try { sound?.play?.(SFX?.HIT_LIGHT) } catch (_) {}
      if (defender.health <= 0) { try { sound?.play?.(SFX?.KO) } catch (_) {} }
    }
    return
  }

  defender.vx = 0
  defender.vy = 0
  defender.grabTimer--

  if (defender.grabTimer <= 0) {
    defender.isGrabbed = false
    delete defender._kevinGrabOwner
    // NON-DAMAGE POSITION-MANIPULATION PAYLOAD (Obito Kamui grab): a themed command-grab can stamp
    // `attacker._grabTeleport = { destX, dropH }` at connect. When present, the release WARPS the
    // defender to that stamped far point instead of the damage-throw — reusing the launcher pop-up/drop
    // fields (like rickPortalReposition), NO damage. Stamp-and-clear, exactly like _grabThrowDmg below,
    // so it never leaks into the attacker's next generic grab. destX is pre-computed in abilities.js
    // (world width lives there — combat.js doesn't import abilities.js).
    if (attacker && attacker._grabTeleport) {
      const tp = attacker._grabTeleport
      attacker._grabTeleport = null
      const floor = defender.groundY != null ? defender.groundY : (defender.y + (defender.h || 100))
      defender.x         = tp.destX
      defender.y         = floor - (defender.h || 100) - (tp.dropH || 40)   // reappear above → drop in
      defender.vx        = 0
      defender.vy        = 0
      defender.onGround  = false
      defender.grounded  = false
      defender.isLaunched = true
      defender.jumpCount = 0
      defender.hitstun   = 18          // briefly helpless through the warp/drop (no damage)
      defender.teleportFlash = 14
      defender.colorFlash = 8
      try { sound?.play?.(SFX?.WHOOSH || SFX?.HIT_LIGHT) } catch (_) {}
      return
    }
    defender.vy = -14
    defender.vx = (attacker?.facing || 1) * 9
    defender.onGround = false
    defender.isLaunched = true
    // Throw damage is normally the shared flat 90, but a themed command-grab (e.g. the Uchiha
    // Susanoo grab) can stamp `_grabThrowDmg` on the attacker to deal its own tuned amount. Cleared
    // right after so a custom value never leaks into the attacker's next (generic) grab.
    const throwDmg = (attacker && attacker._grabThrowDmg) || 90
    applyScaledDamage(defender, throwDmg, { source: "grab-throw", boostFrom: attacker })
    if (attacker) attacker._grabThrowDmg = 0
    defender.hitstun = 20
    defender.colorFlash = 8

    try { sound?.play?.(SFX?.HIT_HEAVY) } catch (_) {}
    if (defender.health <= 0) {
      try { sound?.play?.(SFX?.KO) } catch (_) {}
    }
  }
}

// ========================
// MOVE START
// ========================

// CROUCH-CONTEXT normal sprite swap (Jason). When a grounded light/heavy STARTS while Down is held,
// stamp the crouch-variant action so the sprite resolver renders the crouch strip instead of the standing
// one — a PURELY VISUAL swap (the move's numbers/hitbox are unchanged). Re-stamped (set OR cleared) on
// every light/heavy start, so it never lingers past its attack. No-op for any char without the crouch
// strip: `variant` resolves to null when the fighter ships no crouchLight/crouchHeavy in its anim set.
function _setCrouchVariant(fighter, crouching, variant) {
  const anim = fighter._skinAnim || fighter.animationData
  fighter._crouchAttackVariant = (crouching && anim && anim[variant]) ? variant : null
}

export function startMove(fighter, moveKey, moveData) {
  if (!fighter || !moveData) return false
  if (fighter.attacking || fighter.hitstun > 0 || fighter.attackCooldown > 0) return false
  { const _rd = benReadyForm(fighter); if (_rd && _rd.moveFrames) { const _md = _rd.moveFrames(fighter, moveKey, moveData); if (_md === false) return false; moveData = _md || moveData } }   // READY Omnitrix form frame hook (XLR8 Flash Time ×0.7 / Blur Step recovery refuses normals); null for everyone else

  // LUFFY frame-exact moves opt out of the global duration scaling so their startup/active/recovery
  // are honoured to the frame (enables tight command chaining). Non-frameExact moves (every other
  // character) keep the original scaled path EXACTLY — byte-identical behaviour.
  const timingScale = moveData.frameExact ? 1 / ((fighter.attackSpeedMultiplier || 1) * (fighter._timeSlowTimer > 0 ? TIME_SLOW_FACTOR : 1)) : 1
  const _benT = isBenDevice(fighter)   // Ben 10 / Albedo: authored 0-frame values are kept (`??`); everyone else byte-identical (`||`)
  const st = (moveData.frameExact || _benT) ? Math.floor((moveData.startup ?? 5) * timingScale) : (moveData.startup || 5)
  const ac = (moveData.frameExact || _benT) ? Math.max(1, Math.floor((moveData.active ?? 4) * timingScale)) : (moveData.active || 4)
  const rc = (moveData.frameExact || _benT) ? Math.floor((moveData.recovery ?? 10) * timingScale) : (moveData.recovery || 10)
  const total = moveData.frameExact ? st + ac + rc : _dur(st + ac + rc, fighter)

  // Launchers (up attacks) get a more generous hitbox so they're not
  // pixel-precise: wider reach and a taller box that also catches an enemy who
  // is already slightly airborne — this is what makes the air combo reliable.
  // A move may ALSO opt into launcher behaviour via `moveData.launcher` (MK-feel Stage 2b: the
  // combo-string's heavy ender pops the opponent up without being the up-attack itself).
  const isLauncher = moveKey === "up" || !!moveData.launcher

  fighter.attacking = true
  fighter.currentAttack = {
    name: moveKey,
    category: moveData.category || _catFromName(moveKey),
    hitLevel: moveData.hitLevel || null,   // Up Block prerequisite: propagate a move's guard level onto the live attack (getHitLevel reads it)
    damage: moveData.damage || 40,
    total,
    timer: total,
    activeStart: st,
    activeEnd: st + ac - (moveData.frameExact ? 1 : 0),
    blockstun: moveData.blockstun ?? null,
    rangeX: moveData.rangeX || (isLauncher ? 95 : 60),
    rangeY: moveData.rangeY || (isLauncher ? 80 : 40),
    hitstun: moveData.hitstun || 15,
    pushX: moveData.knockbackX || 4,
    launchY: moveData.knockbackY ?? -2,
    // UP-ATTACK per-character launch tuning (optional). When a move declares its
    // own launch velocities, resolveAttackHit passes them to physics.launcherAttack
    // in EXACT mode (bypassing the -17 floor): launchVy = enemy pop velocity,
    // selfVy = the attacker's slightly-lower self-lift. Absent → legacy floor pop.
    launchVy: moveData.launchVy ?? null,
    selfVy: moveData.selfVy ?? null,
    launcher: moveKey === "up" || !!moveData.launcher,
    spike: moveKey === "down_air",
    superArmor: !!moveData.superArmor,
    isSpecial: !!moveData.isSpecial,
    isUltimate: !!moveData.isUltimate,
    frameExact: !!moveData.frameExact,
    hasHit: false
  }

  if (isLuffy(fighter) && moveData.lf) fighter.currentAttack.lf = { ...moveData.lf }
  if (moveData.damageType) fighter.currentAttack.damageType = moveData.damageType   // damageType tag (metadata only; present on Buggy's moves)
  if (moveData.haki) fighter.currentAttack.haki = true
  fighter.wasInStartup = true
  return true
}

// ========================
// HIT RESOLUTION
// ========================

// SKILL HUNTER unlock tracking (Chrollo, Stage 5). When the OPPONENT lands a CLEAN (non-blocked) hit on
// an untransformed Chrollo, record the connecting move's IDENTITY. Once 3 DISTINCT moves have landed,
// set `_shUnlocked` (the gate to activate the Skill Hunter ultimate). A Set dedups, so the SAME move
// repeated does NOT count — 3 DIFFERENT moves do. Only tracks while Chrollo is himself (rosterKey ===
// "chrollo" and not mid-copy); the unlock is consumed + the Set cleared on activation (must re-earn).
// Called from both the melee (resolveAttackHit) and projectile (resolveProjectileHitsMulti) clean-hit sites.
export function trackSkillHunterUnlock(defender, attacker, moveName, blocked) {
  if (blocked || !moveName || !defender || defender === attacker) return
  if ((defender.rosterKey || "") !== "chrollo" || defender._shActive) return
  const seen = (defender._shMovesSeen ||= new Set())
  seen.add(moveName)
  if (seen.size >= 3) defender._shUnlocked = true
}

// BANDIT'S ECHO mark tracking (Chrollo, Stage 2). COEXISTS with Skill Hunter but is FULLY INDEPENDENT —
// separate trigger, separate `_beMark` state, separate activation (see Stage 3). When the OPPONENT lands a
// CLEAN (non-blocked) SPECIAL or ULTIMATE on an untransformed Chrollo, that exact move becomes "marked".
// Only the single MOST-RECENTLY-landed marked move is copyable — a newer special/ultimate OVERWRITES the
// previous mark. Unlike Skill Hunter's 3-distinct-move unlock, ONE qualifying connect marks (the connect
// itself satisfies both "trigger" and "must have already hit you"). `move` is the connecting attack/
// projectile object (read for isSpecial/isUltimate/name); `attacker` supplies the source kit + direction.
// Called from the SAME melee + projectile clean-hit sites as trackSkillHunterUnlock (additive, no shared
// state). Only marks while Chrollo is himself (rosterKey "chrollo", not mid-Skill-Hunter, not mid-Echo).
// `fromProjectile` distinguishes the two sites: MELEE only qualifies when the connecting attack is flagged
// isSpecial/isUltimate (normals never are). PROJECTILE connects are treated as special-tier by default —
// normals are always melee, so any damaging opponent projectile is a special or ultimate. This is
// deliberate: many marquee projectile specials (Kamehameha / Rasengan / Galick Gun) never set proj.isSpecial,
// so keying purely off that flag would silently miss them — breaking the spec's "projectile specials" case.
export function trackBanditEchoMark(defender, attacker, move, blocked, fromProjectile = false) {
  if (blocked || !move || !attacker || !defender || defender === attacker) return
  if ((defender.rosterKey || "") !== "chrollo" || defender._shActive || defender._beActive) return
  const isUlt  = !!move.isUltimate
  const isSpec = !!move.isSpecial || (fromProjectile && !isUlt)      // projectile ⇒ special-tier unless flagged ultimate
  if (!isUlt && !isSpec) return                                      // ONLY specials / ultimates qualify
  const rosterKey = (attacker.rosterKey || attacker.id || "").toLowerCase()
  if (!rosterKey || rosterKey === "chrollo") return                  // need a real, non-mirror source kit
  defender._beMark = {                                               // OVERWRITE any prior mark
    rosterKey,
    isUltimate:  isUlt,
    moveName:    move.name || (isUlt ? "ultimate" : "special"),
    dir:         attacker._specialHeldDir || null,   // best-effort branch (Stage 3 reproduces the exact variant)
    displayName: attacker.name || rosterKey,
  }
}

// FLAWLESS BLOCK (MK1-style precise guard) — a FRESH guard within `window` frames of the hit (not a held
// turtle) negates chip AND collapses blockstun to a couple frames, so the defender recovers well before
// the attacker: a real punish window. ★INTERACTION NOTES: (1) block is UNBUFFERED (input.js reads the raw
// key), so the shared 10f input buffer canNOT pre-fire/extend a guard → this precision window is honest,
// independent of the buffer fix. (2) A block already clears the attacker's comboCounter + _comboStarterTier
// (below), so a flawless block terminates a launcher-opened pressure string — it COMPLEMENTS the starter-
// weighted scaling (defense answers offense), never fights it. Freshness is measured by _blockHeldFrames,
// tracked in game.js updateMovementInput. A held/late guard is a NORMAL block (full chip + blockstun) as before.
export const FLAWLESS_BLOCK = { window: 6, legacyWindow: 4, blockstun: 2, flashFrames: 12 }   // window 6f (~100ms; was 4 = legacyWindow, kept for ben10/albedo) — the +2f LATE GRACE of the parry pass so a slightly-late guard still counts
// PARRY GAMEPLAY (anime-juice Phase 1, 2026-11-17 — docs/anime_juice/CHANGES.md). A flawless block IS the parry:
//   • both fighters FREEZE (hitstop; equal on both sides → block advantage unchanged by the freeze itself)
//   • the attacker is KNOCKED BACK (pushX) and, after a heavy / launcher / spike / special, STAGGERED open
//     (staggerFrames of hitstun; the attack is cancelled on their next combat tick). Lights: push-back only.
//     Ultimates: no push / stagger (cinematic state machines) — freeze + counter only.
//   • the defender's next CLEAN melee hit within counterWindow frames deals ×counterMult ("COUNTER").
//   • PERFECT parry = a guard only ≤ `perfect` frames old: a longer freeze + the shared juice slow-mo (game.js,
//     LAN/replay-gated) + ring bloom + camera push-in (animeJuice.js).
// ben10 / albedo on EITHER side → none of this (legacy 4f window, no freeze / push / counter).
export const PARRY = { perfect: 2, freeze: 5, perfectFreeze: 8, pushX: 6, staggerFrames: 16, counterWindow: 40, counterMult: 1.2 }
const _parryBen = f => { const k = String(f?.rosterKey || "").toLowerCase(); return k === "ben10" || k === "albedo" }
export function parryPlayOn(attacker, defender) { return !_parryBen(attacker) && !_parryBen(defender) }
export function isFlawlessBlock(defender, attacker = null) {
  const w = (_parryBen(defender) || _parryBen(attacker)) ? FLAWLESS_BLOCK.legacyWindow : FLAWLESS_BLOCK.window
  return (defender?._blockHeldFrames ?? 99) <= w
}
export function isPerfectParry(defender) { return (defender?._blockHeldFrames ?? 99) <= PARRY.perfect }
// The parry's gameplay half (called from the block branch on a flawless block). Deferred stagger: resolveAttackHit
// still writes attacker.currentAttack after the block branch, so the cancel lands on the attacker's next updateCombat.
function applyParryPlay(attacker, defender, atk, cat) {
  const perfect = isPerfectParry(defender)
  applyHitstop(attacker, defender, perfect ? PARRY.perfectFreeze : PARRY.freeze)
  defender._parryCounter = PARRY.counterWindow
  if (cat !== "ultimate" && !attacker.isUltimateActive) {
    const away = (attacker.x + (attacker.w || 0) / 2) >= (defender.x + (defender.w || 0) / 2) ? 1 : -1
    attacker._parryPush = away * PARRY.pushX
    const heavyish = cat === "special" || cat === "heavy" || cat === "launcher" || cat === "spike" || !!atk.launcher || !!atk.spike
    if (heavyish) attacker._parryStagger = PARRY.staggerFrames
  }
  return perfect
}

export function resolveAttackHit(attacker, defender, hitEffects = null, options = {}) {
  const { stageWidth = 3200, damageNumbers = null } = options

  if (!attacker?.currentAttack || attacker.currentAttack.hasHit) return
  if (!attackIsActive(attacker.currentAttack)) return

  if (checkParry(defender, attacker, hitEffects)) return

  const hitbox = getAttackHitbox(attacker)
  const hurtbox = getHurtbox(defender)
  const _benWeak = benAlienWeakHit(defender, hitbox, { move: attacker.currentAttack, attacker })   // READY Omnitrix form weak point (Goop projector); false for everyone else
  if (((!rectsOverlap(hitbox, hurtbox) && !rectsOverlap(hitbox, luffyLimbHurtbox(defender))) || benAlienEvades(defender, { move: attacker.currentAttack, attacker }) || ninjaEvades(defender, { move: attacker.currentAttack, attacker })) && !_benWeak) return   // + READY form low profile (Goop Puddle): false for everyone else
  // S.P.D. PINK — Baton Reprisal: same top-priority negate contract as the counters below, but NO riposte damage/stun
  // here — Syd answers next tick with one ordinary blockable strike. spd_pink-gated (see spdPinkCounter).
  if (spdPinkCounter(defender, attacker)) { try { sound?.play?.(SFX?.COUNTER_HIT) } catch (_) {} ; return }

  // NEZUKO — Counter Stance (Down+Special) takes priority over EVERYTHING (block/crouch/invuln): a hit that
  // overlaps her during the window is negated + riposted. Checked here at the top so the down-hold that arms
  // it (Block+Special) can't first route the hit through the block/parry path. See shouldNezukoCounter.
  if (shouldNezukoCounter(defender, attacker)) {
    try { sound?.play?.(SFX?.COUNTER_HIT) } catch (_) {}
    return
  }

  // BAKI — "Defensive Read" (Back+Special) counter, same top-priority negate+riposte as Nezuko's stance.
  if (shouldBakiCounter(defender, attacker)) {
    try { sound?.play?.(SFX?.COUNTER_HIT) } catch (_) {}
    return
  }

  // KURAPIKA — Steal Chain (Back+Special) counter, same top-priority negate+riposte + Nen steal.
  if (shouldKurapikaCounter(defender, attacker)) {
    try { sound?.play?.(SFX?.COUNTER_HIT) } catch (_) {}
    return
  }

  // I-FRAMES / KNOCKDOWN apply to MELEE too, not just projectiles (resolveProjectileHits already
  // skips on invulnTimer). A defender who is invulnerable (tech-roll, dash i-frames, post-parry) OR
  // still knocked DOWN is untouchable; the swing passes through. Consume it (hasHit) so it whiffs
  // cleanly instead of re-testing every active frame.
  //   WHY BOTH conditions: without the invuln check, a hit during Goku Black's post-knockdown i-frames
  //   re-armed knockdownTimer to 52. The invuln check alone is NOT enough — invulnTimer decrements
  //   during hitstop (above) but knockdownTimer does not (it lives in the post-hitstop knockdown
  //   block), so invuln drains ~hitstop frames FASTER than the knockdown, leaving a brief
  //   still-down-but-no-longer-invulnerable window each cycle where a rapid heavy/special barrage
  //   re-armed the knockdown and pinned him in the down/hit reaction forever (soft-lock; opponent's
  //   hits just kept whiff-looping). Treating a knocked-DOWN fighter as untouchable (standard
  //   anti-ground-lock rule; knockdownState is goku_black-only) closes that window robustly. The
  //   knockdown-INDUCING hit still lands (knockdownState is set AFTER damage, below). Verified by
  //   harness/goku_black_softlock.test.mjs (EVIDENCE 1/2 + regression).
  if ((defender.invulnTimer || 0) > 0 || defender.knockdownState) { attacker.currentAttack.hasHit = true; return }

  // Task 4: inside Sukuna's Malevolent Shrine the trapped enemy is UNTOUCHABLE by
  // the player's manual attacks — only the domain's auto-slashes (domains.js) deal
  // damage. The swing whiffs cleanly (consume it so it doesn't re-test every frame).
  // Projectiles (e.g. Sukuna's Fuga) go through resolveProjectileHits and are NOT
  // gated here, so Fuga still connects.
  // Same untouchable rule for Isshiki's Daikokuten cube trap — the trapped foe is UNTOUCHABLE to direct
  // manual hits (the caster instead hits the CUBE'S hurtbox for bonus damage; auto-ticks do the rest).
  // A DEDICATED flag (not domainUntouchable, which domains.js resets every frame) — see cubeTrap.js.
  // Same rule for Obito/Tobi's "Obito_dimension" Kamui banishment: a foe in the pocket dimension is off the
  // field entirely — UNTOUCHABLE while `_banished` (obitoDimension.js). A swing whiffs cleanly through.
  if (defender.domainUntouchable || defender._cubeTrapUntouchable || defender._banished) { attacker.currentAttack.hasHit = true; return }

  if (attacker.currentAttack?.superArmor) attacker.armorFlash = 8

  if (gsMeleeGate(defender, attacker)) { attacker.currentAttack.hasHit = true; return }   // Satoru Gojo (Shinjuku): Falling Blossom auto-counter / INFINITY stops the strike (silent, no flash: it is invisible); L1/L2 supers pass; gojo_shinjuku-gated
  if (omvMeleeGate(defender, attacker)) { attacker.currentAttack.hasHit = true; return }   // Omni-Man (Viltrumite): UNIMPRESSED — inside the 24-frame window the strike is not felt; he backhands; gated
  if (shouldGojoAutoDodge(defender) || shouldSasukeAbsoluteDefenseNegate(defender)) {
    attacker.currentAttack.hasHit = true
    try { sound?.play?.(SFX?.BLOCK) } catch (_) {}
    return
  }

  // LUFFY — Gum-Gum guard absorb: when his defensive window holds, the incoming strike is absorbed
  // outright. luffy-gated → a strict no-op for every other fighter.
  if (absorbSpdBlue(defender, attacker, attacker.currentAttack)) { attacker.currentAttack.hasHit = true; return }
  if (absorbRaven(defender, attacker, attacker.currentAttack)) { attacker.currentAttack.hasHit = true; return }   // Raven Soul Shell: frontal contact absorbed (grabs / ultimates / unblockables bypass); raven-gated
  if (absorbHiguruma(defender, attacker, attacker.currentAttack)) { attacker.currentAttack.hasHit = true; return }   // Higuruma Objection: one frontal strike caught (grabs / projectiles / ultimates / unblockables bypass); higuruma-gated
  if (absorbBatman(defender, attacker, attacker.currentAttack)) { attacker.currentAttack.hasHit = true; return }   // Batman cape counter: one frontal strike caught; batman-gated
  if (absorbViolet(defender, attacker, attacker.currentAttack)) { attacker.currentAttack.hasHit = true; return }   // Violet BUBBLE SHIELD: the dome stops the strike; violet-gated
  if (absorbElastigirl(defender, attacker, attacker.currentAttack)) { attacker.currentAttack.hasHit = true; return }   // Elastigirl Stretch Guard: parry window absorbs one strike; elastigirl-gated
  // BEN 10 — ENERGY GUARD (Block+Heavy): absorbs the next incoming hit while its window holds (ben10/albedo-gated).
  if (absorbLuffyStrike(defender, attacker) || consumeBenGuard(defender)) {
    attacker.currentAttack.hasHit = true
    try { sound?.play?.(SFX?.BLOCK) } catch (_) {}
    return
  }

  // RORONOA ZORO — Shishi Sonson iai window: the strike is negated and Zoro draws through (zoro-gated).
  if (zoroCounter(defender, attacker)) {
    attacker.currentAttack.hasHit = true
    try { sound?.play?.(SFX?.BLOCK) } catch (_) {}
    return
  }

  // BUGGY — Bara Bara no Mi: a SLASH passes through his body (0 damage, split flash, +6 Chop; Haki ignores it).
  if (buggyNullifyMelee(defender, attacker)) { attacker.currentAttack.hasHit = true; return }

  // VEGITO — Ultra Instinct evasion: while the UI meter holds (and NOT charging), the incoming melee blow
  // is dodged outright (meter cost + brief i-frames handled in shouldVegitoUIEvade). See VEGITO_UI.
  if (shouldVegitoUIEvade(defender)) {
    attacker.currentAttack.hasHit = true
    try { sound?.play?.(SFX?.BLOCK) } catch (_) {}
    return
  }

  // GOKU — Ultra Instinct auto-dodge: the incoming melee blow is slipped (8 Ki, ghost + counter window in
  // shouldGokuUIEvade). Not while attacking/recovery, and grabs/unblockables/ults are NOT dodged.
  if (shouldGokuUIEvade(defender, attacker)) {
    attacker.currentAttack.hasHit = true
    try { sound?.play?.(SFX?.BLOCK) } catch (_) {}
    return
  }

  // MILES — Camouflage: while the stealth window holds, the incoming melee blow phases through (brief
  // per-hit i-frames handled in shouldMilesStealthEvade). See MILES_STEALTH (abilities.js).
  if (shouldMilesStealthEvade(defender)) {
    attacker.currentAttack.hasHit = true
    try { sound?.play?.(SFX?.BLOCK) } catch (_) {}
    return
  }

  // FEEDBACK — Energy Absorption counter: absorb the melee blow (no damage), refund energy, stamp the
  // amplified redirect. Scales the discharge by the raw incoming attack damage. Consumes the swing.
  // READY Omnitrix form absorb (Heatblast HEAT ABSORB: a fire-tagged melee hit → 0 dmg, +25 Heat). No-op otherwise.
  if (benAlienAbsorb(defender, { move: attacker.currentAttack, attacker })) {
    attacker.currentAttack.hasHit = true
    try { sound?.play?.(SFX?.BLOCK) } catch (_) {}
    return
  }
  if (shouldFeedbackAbsorb(defender, attacker.currentAttack?.damage || 40)) {
    attacker.currentAttack.hasHit = true
    try { sound?.play?.(SFX?.BLOCK) } catch (_) {}
    return
  }

  // RENGOKU — Counter reactive parry/riposte: negate the blow + stun/damage the attacker (cancels its
  // swing internally, so nothing else resolves this hit). See shouldRengokuCounter.
  if (shouldRengokuCounter(defender, attacker)) {
    try { sound?.play?.(SFX?.COUNTER_HIT) } catch (_) {}
    return
  }


  // GHOSTFACE — JILL identity bait-counter: her neutral stance reads as an opening; an attack INTO it
  // (while she stands in idle) is reactively countered — negate the blow + stun/shove the attacker.
  // Cooldown-gated so it's a bait, not a permanent auto-block. See shouldGhostfaceJillCounter.
  if (shouldGhostfaceJillCounter(defender, attacker, hitEffects)) {
    try { sound?.play?.(SFX?.COUNTER_HIT) } catch (_) {}
    return
  }

  if (kevinCounter(defender, attacker)) return
  const atk = attacker.currentAttack
  const cat = atk.isUltimate ? "ultimate"
    : atk.isSpecial ? "special"
    : (atk.category || _catFromName(atk.name || ""))

  const isCounter = !!(defender.wasInStartup && getAttackPhase(defender) === "startup")
  // COUNTER-HIT reward: latch the skipped-tier flag on the ATTACKER BEFORE the combo-scaled damage below,
  // so this counter-hit AND the combo it opens both decay one tier slower (cleared when the combo ends).
  if (isCounter) attacker._counterScaleTier = 1
  // STARTER SCALING: classify the OPENER once — comboCounter is still 0 here, so this IS the opening hit.
  // The tier persists for the whole string and is cleared when the combo ends (mirrors _counterScaleTier).
  if ((attacker.comboCounter || 0) === 0) attacker._comboStarterTier = comboStarterTier(atk, cat)

  // damageMultiplier and attackMultiplier are the SAME concept (an offensive
  // scalar). transformations.js sets both to a form's value and domains.js
  // multiplies attackMultiplier on top — so multiplying by BOTH squared the
  // buff (a 2x transform dealt 4x). Take the max instead: that preserves
  // transform×domain stacking (transform sets both to 2, a domain pushes
  // attackMultiplier to 3 → max = 3 = 2×1.5) without the double-count.
  const offenseMult = Math.max(attacker.damageMultiplier || 1, attacker.attackMultiplier || 1)

  let dmg = Math.floor(
    (atk.damage || 40) *
    getComboScale(attacker) *
    offenseMult *
    GLOBAL_DAMAGE_SCALE /
    Math.max(0.5, defender.defenseMultiplier || 1)
  )

  // THE HANDLER / MAHORAGA ADAPTATION — a repeat of the SAME move deals progressively less against the
  // transformed Handler (he "adapts" to it). Move-specific, not a flat buff. Also counts a NEW move toward
  // his growth. Applied before counter/vuln modifiers so the ladder governs the base landed damage.
  if (defender._mahoragaActive) dmg = tickMahoragaAdapt(defender, atk, cat, dmg)

  if (isCounter) {
    dmg = Math.floor(dmg * 1.25)
    defender.clashFlash = Math.max(defender.clashFlash || 0, 10)   // reuse the existing clash visual for the counter pop
    attacker.clashFlash = Math.max(attacker.clashFlash || 0, 10)
    try { sound?.play?.(SFX?.COUNTER_HIT) } catch (_) {}
  }

  // PARRY COUNTER: the first melee contact after a parry spends the window; it pays ×counterMult only if it lands CLEAN.
  let _parryCounterLanded = false
  if ((attacker._parryCounter || 0) > 0) {
    attacker._parryCounter = 0
    if (!(defender.isBlocking && !atk.unblockable) && parryPlayOn(attacker, defender)) { dmg = Math.floor(dmg * PARRY.counterMult); _parryCounterLanded = true }
  }

  // NEZUKO — Blood Demon Slumber vulnerability: while asleep (healing) she takes BONUS damage (risk/reward).
  if (defender._nzSlumberVuln) dmg = Math.floor(dmg * 1.5)

  // KURAPIKA — Emperor Time REVERT disorientation: for a brief window after Emperor Time ends, the memory-gap
  // leaves him vulnerable (takes bonus damage). The canon cost, tied to a real mechanic (dmg-taken amp).
  if ((defender._emperorRevertVuln || 0) > 0) dmg = Math.floor(dmg * 1.25)
  // GENOS — Overdrive OVERHEAT: for a brief window after Overdrive ends, the overheated core leaves him
  // vulnerable (takes bonus damage). The locked-decision drawback, tied to the same real dmg-taken amp.
  if ((defender._genosOverheatVuln || 0) > 0) dmg = Math.floor(dmg * 1.30)
  // BATMAN (dark_knight) — RAGE MODE reckless trade-off: WHILE raging he hits harder (dmg×) but guards worse,
  // taking +15% damage. The berserker's real cost, tied to the same dmg-taken amp (active-window, not post-revert).
  if (defender._dkRageActive) dmg = Math.floor(dmg * 1.15)
  // SUPERMAN — FREEZE BREATH: a frozen opponent takes +15% damage from follow-ups (same dmg-taken amp
  // idiom). Gated on _supFrozen, which only Superman's Freeze Breath ever sets → zero effect on any
  // other matchup (frame-data diff for every other character stays zero).
  if ((defender._supFrozen || 0) > 0) dmg = Math.floor(dmg * 1.15)
  // SUPERMAN / HOMELANDER — X-RAY VISION (passive): +8% damage while the opponent is below 25% health
  // ("seeing their weak points"). Gated on the ATTACKER → no effect on any other character's output.
  if (["superman", "homelander"].includes((attacker.rosterKey || "").toLowerCase()) && (defender.maxHealth || 0) > 0 && defender.health * 4 < defender.maxHealth) dmg = Math.floor(dmg * 1.08)
  // HOMELANDER — FLEX PARRY counter window: for a short beat after a successful flex, his hits do +25%.
  // Gated on _hlFlexCounter, which only his Flex ever sets → zero effect on any other matchup.
  if ((attacker.rosterKey || "").toLowerCase() === "homelander" && (attacker._hlFlexCounter || 0) > 0) dmg = Math.floor(dmg * 1.25)

  // COMEBACK FINISHER: fixed EFFECTIVE damage — override AFTER combo/counter/slumber modifiers so the
  // once-per-match desperation hit lands the exact capped number (~340-380 band; see BALANCE_AUDIT).
  // `atk.damage` was stamped with comebackFinisherDamage() in tryComebackFinisher. Block still chips below.
  if (atk._comebackFinisher) dmg = Math.max(0, Math.floor(atk.damage || 0))

  // UNBLOCKABLE (atk.unblockable) — a DELIBERATE, per-move exception to the guard system: the block
  // branch is skipped entirely so the hit lands FULL even against a held guard (Zenitsu's dash-through
  // Ultimate). Not "high damage that punishes through block" — the block-check itself is bypassed.
  // BEN 10 — Omnitrix Power charges on contact (Phase 2, shared pool, capped at maxEnergy): +3 when Ben
  // LANDS a hit (connect, blocked or not), +2 when Ben TAKES one (not a clean block). ben10/albedo-gated
  // so it is a no-op for every other fighter (zero frame-data impact).
  {
    const _isBen = f => { const k = (f?.rosterKey || "").toLowerCase(); return k === "ben10" || k === "albedo" }
    if (_isBen(attacker)) attacker.energy = Math.min(attacker.maxEnergy || 100, (attacker.energy || 0) + 3)
    const _defTook = !defender.isBlocking || !!atk.unblockable
    if (_defTook && _isBen(defender)) defender.energy = Math.min(defender.maxEnergy || 100, (defender.energy || 0) + 2)
    benAlienContact(attacker, defender, { move: atk, blocked: !!defender.isBlocking && !atk.unblockable })   // READY Omnitrix form contact hook (Heatblast Heat); no-op otherwise
    benAlienStruck(defender, { kind: "melee", move: atk, attacker, blocked: !!defender.isBlocking && !atk.unblockable, air: !attacker.onGround && !attacker.grounded })   // READY form "struck by" log (Brainstorm Pattern Read); no-op otherwise
  }

  if (defender.isBlocking && !atk.unblockable) {
    // FLAWLESS BLOCK: a fresh guard (blocked within FLAWLESS_BLOCK.window frames) negates chip and collapses
    // blockstun → a punish window; a held/late guard is a normal block. See the config comment above.
    const flawless = isFlawlessBlock(defender, attacker)
    defender._lastBlockFlawless = flawless   // telemetry for the harness
    const _parryPlay = flawless && parryPlayOn(attacker, defender)
    const _perfectParry = _parryPlay ? applyParryPlay(attacker, defender, atk, cat) : false   // PARRY GAMEPLAY (freeze / push / stagger / counter)
    defender._lastParryPerfect = _perfectParry
    const chip = cat === "special" || cat === "ultimate"
    const chipDmg = flawless ? 0 : Math.floor(dmg * (chip ? 0.12 : 0.20))

    if (chipDmg > 0) applyScaledDamage(defender, chipDmg, { scale: 1, floor: chip ? 1 : 0, source: "block-chip", boostFrom: attacker, defenseApplied: true, offenseApplied: true })   // chipDmg already scaled (derived from `dmg`)
    defender.blockstun = flawless ? FLAWLESS_BLOCK.blockstun : ((isBenDevice(attacker) ? atk.blockstun : null) ?? (10 + (cat === "special" ? 4 : 0)))   // Ben 10: authored blockstun (ben10/albedo-gated)
    if (!flawless) krybotBlockstun(attacker, defender, atk)
    if (!flawless) spdBlueBlock(attacker, defender, atk)
    if (!flawless) spdGreenBlock(attacker, defender, atk)
    dashParrBlock(attacker, defender, atk, flawless)   // Dash Parr: authored on-block + Momentum drain when Dash guards (dash_parr-gated)
    if (!flawless) spdPinkBlock(attacker, defender, atk)
    if (!flawless) mmprPinkBlock(attacker, defender, atk)   // Pink Ranger: authored blockstun; mmpr_pink-gated
    if (!flawless) mmprBlackBlock(attacker, defender, atk)   // Black Ranger: authored blockstun; mmpr_black-gated
    if (!flawless) greenBlock(attacker, defender, atk)   // Green Ranger: authored blockstun; green_ranger-gated
    if (!flawless) mmprWhiteBlock(attacker, defender, atk)   // White Ranger: authored blockstun; mmpr_white-gated
    if (!flawless) spdYellowBlock(attacker, defender, atk)   // S.P.D. Yellow: authored blockstun; spd_yellow-gated
    if (!flawless) cyborgBlock(attacker, defender, atk)   // Cyborg: authored blockstun; cyborg-gated
    if (!flawless) beastBoyBlock(attacker, defender, atk)   // Beast Boy: authored blockstun; a blocked charge / pounce stops; beast_boy-gated
    if (!flawless) ravenBlock(attacker, defender, atk)   // Raven: authored blockstun; raven-gated
    if (!flawless) starfireBlock(attacker, defender, atk)   // Starfire: authored blockstun; starfire-gated
    if (!flawless) robinBlock(attacker, defender, atk)   // Robin: authored blockstun; robin-gated
    if (!flawless) megumiBlock(attacker, defender, atk)   // Megumi: authored blockstun; megumi-gated
    if (!flawless) gsBlock(attacker, defender, atk)   // Satoru Gojo (Shinjuku): authored blockstun, contact flag; gojo_shinjuku-gated
    if (!flawless) sksBlock(attacker, defender, atk)   // Ryomen Sukuna (Shinjuku): authored blockstun, contact flag; gated
    if (!flawless) omvBlock(attacker, defender, atk)   // Omni-Man (Viltrumite): authored blockstun + more negative on block at speed; gated
    if (!flawless) invBlock(attacker, defender, atk)   // Invincible: authored blockstun, contact flag; gated
    if (!flawless) higurumaBlock(attacker, defender, atk)   // Higuruma: authored blockstun; no evidence on block; higuruma-gated
    if (!flawless) syndromeBlock(attacker, defender, atk)   // Syndrome: authored blockstun; syndrome-gated
    if (!flawless) dseylBlock(attacker, defender, atk)   // Dseyl: authored blockstun; syndrome-gated
    if (!flawless) frozoneBlock(attacker, defender, atk)   // Frozone: authored blockstun; no Chill on block; frozone-gated
    if (!flawless) enochBlock(attacker, defender, atk)   // Enoch: authored blockstun; enoch-gated
    if (!flawless) mrHit(attacker, defender, atk, true)
    if (!flawless) kevinBlock(attacker, defender, atk)
    if (!flawless) batmanBlock(attacker, defender, atk)   // Batman: authored blockstun; batman-gated
    violetBlock(attacker, defender, atk, flawless)   // Violet: a blocked strike still ends Vanish + authored blockstun (not on a flawless block); violet-gated
    if (!flawless) elastigirlBlock(attacker, defender, atk)   // Elastigirl: authored on-block advantage; elastigirl-gated
    if (!flawless) zoroBlockstun(attacker, defender, atk)   // Roronoa Zoro: per-move block stun (designed block advantage); zoro-gated
    if (!flawless) buggyBlockstun(attacker, defender, atk)  // Buggy the Clown: per-move block stun; buggy-gated
    if (!flawless) sanjiBlockstun(attacker, defender, atk)  // Sanji: per-move block stun + Heat on a blocked kick; sanji-gated
    if (!flawless) arlongBlockstun(attacker, defender, atk) // Arlong: per-move block stun; arlong-gated
    if (!flawless) spdRedBlockstun(attacker, defender, atk) // S.P.D. Red: per-move block stun + Delta on a blocked hit; spd_red-gated
    if (!flawless) ninjaStormBlock(attacker, defender, atk)   // MSv2 per-move block stun + Focus on a blocked hit
    if (flawless) { defender._flawlessFlash = FLAWLESS_BLOCK.flashFrames; defender.parryFlash = Math.max(defender.parryFlash || 0, 10) }   // distinct guard-pop cue
    // FEEL PASS (Phase 1): a BLOCK now imparts a light shared impact-freeze (Scaled only; Classic = 0,
    // the historical "freeze is a clean-hit reward" rule). Both fighters freeze equally and blockstun
    // does not tick during hitstop → block frame advantage is UNCHANGED. A flawless block (punish
    // window) stays freeze-free so the defender's advantage isn't blunted.
    if (!flawless) applyHitstop(attacker, defender, getBlockHitstopFrames(atk))

    try { sound?.play?.(flawless ? (SFX?.PARRY || SFX?.BLOCK) : SFX?.BLOCK) } catch (_) {}

    if (Array.isArray(hitEffects)) {
      hitEffects.push(Object.assign(poolAcquire("spark"), {
        x: hitbox.x + hitbox.w / 2,
        y: hitbox.y + hitbox.h / 2,
        timer: 8,
        maxTimer: 8,
        category: "light",
        color: null,
        damage: chipDmg,
        isBlocking: true,
        // Telemetry tags (additive — read by the AI-vs-AI spectator log; no balance impact).
        moveName: atk.name || null,
        attackerSide: attacker.side || null,
        blocked: true,
        flawless,                       // PARRY: animeJuice reads these (spark + ring + ting/clang; perfect → slow-mo + push-in)
        parryPlay: _parryPlay,
        perfectParry: _perfectParry,
        lines: 6,
        radius: 14
      }))
    }
  } else {
    // BOSS SUPER-ARMOR (Stage 20): the arcade boss shrugs off LIGHT attacks — a hit whose move damage
    // is below its threshold (and not a launcher/spike/special/ultimate) can't stun, interrupt, or knock
    // it back, so the player can't jab it out of its own combos. It STILL takes the damage (applied
    // below). There is no universal combo-breaker mechanic to be "immune" to; this delivers that intent.
    const bossArmored = !!defender._bossArmor && !atk.launcher && !atk.spike
      && cat !== "special" && cat !== "ultimate"
      && (atk.damage ?? dmg ?? 0) < (defender._bossArmorThreshold || 0)

    // WOOD-CLONE CAST ARMOR (Hashirama one-shot strike): brief window shrugging a non-launcher hit — he can't
    // be flinched out of committing the wood-clone strike (wood durability, translated to a one-shot shape).
    const castArmored = ((defender._castArmor || 0) > 0 || benAlienArmor(defender, { move: atk, attacker, cat })) && !atk.launcher && !atk.spike && cat !== "ultimate"   // + a READY form's optional super armor (Rath's Fury); same exclusions
    // SUPERMAN — SUPER ARMOR on Heavy: while committing his Heavy he shrugs ONE hit without flinching (still
    // takes the damage), then it goes on an 8s cooldown. Launchers/spikes/ultimates pierce it. Gated on
    // superman → no effect on any other character.
    const supArmored = (defender.rosterKey || "").toLowerCase() === "superman" && defender.attacking &&
      defender.currentAttack && defender.currentAttack.name === "heavy" && (defender._supArmorCd || 0) <= 0 &&
      !atk.launcher && !atk.spike && cat !== "ultimate"

    const kevinArmored = kevinArmor(defender, atk) || !!(defender._mzOn && MZ_HOOK.armored?.(defender, atk, cat))   // + MSV1-MEGAZORD super armor (gated: _mzOn)
    luffyHit(attacker, defender, atk, { armored: !!(bossArmored || castArmored || supArmored || kevinArmored), stageWidth })
    zoroHit(attacker, defender, atk)
    buggyHit(attacker, defender, atk)
    sanjiHit(attacker, defender, atk)
    arlongHit(attacker, defender, atk)
    krybotHit(attacker, defender, atk)
    spdBlueHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})
    spdGreenHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})
    dashParrHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Dash Parr: clean flag + combo step (dash_parr-gated)
    spdPinkHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})
    mmprPinkHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Pink Ranger: clean flag (chain / J-string gate)
    mmprBlackHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Black Ranger: clean flag, Pincer tag, ultimate confirm
    greenHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Green Ranger: clean flag (chains / cancels); green_ranger-gated
    mmprWhiteHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // White Ranger: clean flag, discipline credit (no credit when armored), ultimate confirm
    spdYellowHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // S.P.D. Yellow: clean flag, MELEE coin (no coin when armored)
    cyborgHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Cyborg: clean flag, Hot Impact, Mega shock FX, ultimate confirm
    beastBoyHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Beast Boy: clean flag, Wild Chain window, Instinct credit (none when armored), ultimate confirm
    ravenHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Raven: clean flag (chain / special / ult cancels); raven-gated
    starfireHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Starfire: clean flag (chain / special / ult cancels), laser hit FX; starfire-gated
    robinHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Robin: clean flag (chain / staff / special / ult cancels), OUTPLAY cue; robin-gated
    megumiHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Megumi: clean flag (chain / cancels), Shadow Route progress; megumi-gated
    gsHit(attacker, defender, atk)   // Satoru Gojo (Shinjuku): clean flag, +4 CE, Black Flash window, Blue Fist pull, Red Rush crumple; gojo_shinjuku-gated
    sksHit(attacker, defender, atk)   // Ryomen Sukuna (Shinjuku): clean / contact flags (chains, cancels); gated
    omvHit(attacker, defender, atk)   // Omni-Man (Viltrumite): contact flags, Haymaker wall bounce, impact fx; gated
    invHit(attacker, defender, atk)   // Invincible: clean / contact flags (chains, Zip cancel); gated
    higurumaHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Higuruma: clean flag (chain / heavy / special / ult cancels, Precedent), Case File evidence; higuruma-gated
    syndromeHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Syndrome: clean flag (chain / cancels), Zero-Point capture, Convergence; syndrome-gated
    dseylHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Dseyl: clean flag (chain / cancels), Zero-Point capture, Convergence; syndrome-gated
    frozoneHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Frozone: clean flag (chain / cancels), Chill / Freeze / Shatter, ultimate confirm; frozone-gated
    enochHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Enoch: clean flag (chain / cancels), super meter, Deep Freeze (shared _supFrozen); enoch-gated
    mrHit(attacker, defender, atk, false)
    batmanHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Batman: clean flag (cancels, KNIGHTFALL confirm); batman-gated
    violetHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Violet: +4 Force Field on a landed hit; violet-gated
    elastigirlHit(attacker, defender, atk, {armored:!!(bossArmored || castArmored || supArmored || kevinArmored)})   // Elastigirl: clean flag (Long Arm pull, Whip bounce, raft carry); elastigirl-gated
    spdRedHit(attacker, defender, atk)
    ninjaStormHit(attacker, defender, atk)   // MSv2 Focus, clone echo, string knockdown
    if (bossArmored || castArmored || supArmored || kevinArmored) {
      defender.armorFlash = 8
      applyHitstop(attacker, defender, Math.min(4, getHitstopFrames(atk)))   // brief impact tick, no stagger
      if (supArmored) defender._supArmorCd = 480   // consume the armor → 8s cooldown (one absorb per window)
    } else {
      applyHitstopForHit(attacker, defender, atk)   // FEEL PASS (Phase 1): tier value + Scaled multi-hit/cap + ult-connect pulse (Classic = byte-identical to the old call)
      defender.hitstun = Math.max(defender.hitstun || 0, Math.round((atk.hitstun || 0) * HITSTUN_SCALE * getComboHitstunScale(attacker)) + (isCounter ? COUNTER_HIT_BONUS_HITSTUN : 0))   // COUNTER-HIT: +8 hitstun
      // JUGGLE GRAVITY (MK-feel Stage 1b): this hit landed on an AIRBORNE (already-juggled) opponent →
      // bump their juggleCount so physics.applyGravity ramps their fall (each successive air hit drops them
      // faster). Read BEFORE this hit's own launcher/spike physics runs below, so a GROUNDED launcher opener
      // never self-counts. juggleCount resets to 0 on ground contact (applyGravity).
      if (!defender.onGround && !defender.grounded) defender.juggleCount = (defender.juggleCount || 0) + 1
      luffyInterrupted(defender)
      delete defender._benVineHold
      invalidateBenAction(defender)
      defender.attacking    = false
      defender.currentAttack = null
      defender.currentMove   = null
      // A hit also interrupts a transform-device charge (Ben/Albedo).
      defender.isCharging   = false
      // LAUNCHERS pop the opponent STRAIGHT UP for the juggle — they must NOT also get the normal
      // facing-direction horizontal shove, which carries them AWAY out of jump-cancel follow-up range
      // (the reported "up-attack knocks them away instead of connecting toward you"). The vertical pop is
      // applied by the atk.launcher branch below; here we just keep the horizontal velocity neutral so
      // they rise in place. Every non-launcher hit keeps its normal knockback.
      // AMBER identity — "sticky pressure": her hits shove the opponent LESS, so they can't drift to safety
      // and juke/space away from her (the reliable realization of "reduced side-step-ability against her";
      // the parry-window path proved non-functional). Skin modifier; 1.0 (no change) for everyone else.
      defender.vx = atk.launcher ? 0 : (atk.kevin?.dir || attacker.facing || 1) * (atk.pushX || 4) * (attacker._gfSkinMod?.stickPressure ?? 1)
    }

    // BEERUS hit-reaction voice ("...impressive") — only on a SIGNIFICANT hit (heavy-tier category or
    // real damage), NOT every light poke. Cooldown-gated (_hitVoiceCd ticked in game.js) so a rapid
    // heavy string doesn't spam it. No-op for every other character.
    if (defender.rosterKey === "beerus" && !(defender._hitVoiceCd > 0) &&
        (cat === "heavy" || cat === "launcher" || cat === "spike" || cat === "special" || cat === "ultimate" || dmg >= 55)) {
      defender._hitVoiceCd = 150
      try { sound?.playSfxFile?.("beerus_hit_reaction.mp3", null) } catch (_) {}
    }

    if (bossArmored || supArmored || kevinArmored) {
      // Armor shrug: no vertical displacement either — Superman stays planted and finishes his Heavy.
    } else if (atk.launcher) {
      // Per-character tuned launch (launchVy/selfVy) → EXACT velocities; otherwise
      // the legacy floor pop. The launcher resets attacker.airHits to 0 so the
      // opener itself is NOT counted — the first aerial follow-up becomes hit #1.
      if (atk.launchVy != null) {
        physics.launcherAttack(attacker, defender, atk.launchVy, atk.selfVy ?? -9, { exact: true })
      } else {
        physics.launcherAttack(attacker, defender, atk.launchY ?? -12, -22)
      }
    } else if (atk.spike) {
      physics.downAirSpike(attacker, defender, 30)
    } else if (!attacker.onGround && (defender.isLaunched || !defender.onGround)) {
      // AERIAL JUGGLE FOLLOW-UP — an air normal/special landed while the attacker is
      // airborne and the enemy is still lofted. Route through the air-combo limiter
      // (maxAirHits, 3): under the cap it re-lofts to keep the string going; at the
      // cap it stops re-lofting and drops them faster. This is the ONE place the
      // roster-wide air-hit limit is enforced for launcher juggles.
      physics.airCombo(attacker, defender, atk.launchY ?? -6)
    } else {
      defender.vy = atk.launchY ?? -2
    }

    zoroKnockback(attacker, defender, atk)
    violetKnockback(attacker, defender, atk)   // Violet: weight 0.8 (knockback taken ÷ 0.8); violet-gated
    buggyKnockback(attacker, defender, atk)
    sanjiKnockback(attacker, defender, atk)
    arlongKnockback(attacker, defender, atk)
    spdRedKnockback(attacker, defender, atk)
    ninjaKnockback(attacker, defender)   // MSV1 weight
    ninjaStormKnockback(attacker, defender)   // MSv2 stance weight (0.8 Red / 0.85 Yellow)
    cyborgKnockback(attacker, defender, atk)   // Cyborg as DEFENDER: weight 1.15 (received knockback ÷ 1.15); cyborg-gated
    omvKnockback(attacker, defender)   // Omni-Man (Viltrumite) as DEFENDER: heavy (received knockback × 0.85); gated
    invKnockback(attacker, defender, atk)   // Invincible as DEFENDER: light weight (×1.3 knockback); his Sweep knocks down; gated
    if (benReadyForm(defender)) { defender.vx *= benKnockbackScale(defender); defender.vy *= benKnockbackScale(defender) }   // READY forms' weight (Swampfire unchanged)
    benWaterKnockback(defender)   // STORM TIDE (benFlood.js): submerged non-waterborne → knockback ×0.8, launch ×0.75; no-op without a flood

    // WALL SPLAT (MK-feel Stage 2e): a STRONG hit (heavy/special/ultimate) with GENUINELY HEAVY horizontal
    // knockback (|vx| over the threshold) that projects the defender INTO the stage wall pins them there —
    // an EXTENDED-HITSTUN splat + camera shake + a small bounce-off. NOT triggered by a light poke (wrong
    // category / low vx), a vertical launcher/spike (its vx is small), or a gentle drift into the wall.
    if ((cat === "heavy" || cat === "special" || cat === "ultimate") && Math.abs(defender.vx || 0) >= WALL_SPLAT_MIN_KB) {
      const proj = defender.x + (defender.vx || 0) * 8   // ~8 frames of travel at the current knockback speed
      if (proj <= 0 || proj >= stageWidth - (defender.w || 60)) {
        defender.wallBounce        = true
        defender._wallSplat        = WALL_SPLAT_FRAMES                                   // pinned splat window (ticked in game.js)
        defender.hitstun           = Math.max(defender.hitstun || 0, WALL_SPLAT_HITSTUN) // corner-carry extended hitstun
        defender._wallBounceShake  = true                                               // camera shake (already consumed in game.js)
        defender.vx                = -(defender.vx || 0) * WALL_SPLAT_BOUNCE             // bounce OFF the wall (don't stick/clip through)
      }
    }

    // GOKU BLACK — dramatic KNOCKDOWN on a strong GROUNDED hit (heavy/special/ultimate; NOT
    // launcher/spike, which already send him airborne). His black_goku_hit sheet is a full
    // flinch→fall→sprawled sequence: the resolver plays it through, then chains into black_goku_get_up
    // (RISE). Light jabs stay a brief flinch (hurt). Self-contained — knockdownState is otherwise never
    // triggered in normal play; gated to goku_black. invulnTimer prevents ground-lock combos.
    const isGokuBlackDefender = (defender.rosterKey || "").toLowerCase() === "goku_black"
    if (isGokuBlackDefender && !atk.launcher && !atk.spike &&
        (cat === "heavy" || cat === "special" || cat === "ultimate")) {
      defender.knockdownState = true
      defender.knockdownTimer = GOKU_BLACK_KNOCKDOWN
      defender.invulnTimer    = Math.max(defender.invulnTimer || 0, GOKU_BLACK_KNOCKDOWN)
    }

    // GOKU BLACK hit-reaction voice — mirrors Beerus's cooldown-gated reaction, but SPLIT by tier:
    // the knockdown sequence just set above gets the ESCALATED "Unthinkable! It can't be!" line;
    // any lighter flinch gets "Foolish. The insolence." Shares _hitVoiceCd (ticked in game.js) so a
    // rapid string never spams it, and the shared cooldown means one hit fires ONE of the two, never both.
    // These are the DEFENDER's reactions → own them by the defender (game.js's ambient owner here is the
    // ATTACKER), so a hit-reaction bark is cut when the DEFENDER's hurt animation ends, not the attacker's.
    const _prevVoiceOwner = sound?._voiceOwner
    if (sound) sound._voiceOwner = defender
    if (isGokuBlackDefender && !(defender._hitVoiceCd > 0)) {
      defender._hitVoiceCd = 150
      const voiceLine = defender.knockdownState ? "goku_black_hit_heavy.mp3" : "goku_black_hit_light.mp3"
      try { sound?.playSfxFile?.(voiceLine, null) } catch (_) {}
    }

    // NARUTO hit-reaction voice — light vs heavy pool, split off the hit tier (no knockdownState).
    applyNarutoHitVoice(defender, cat, dmg)
    // SASUKE hit-reaction voice — light flinch cluster vs heavy reaction, same tier split.
    applySasukeHitVoice(defender, cat, dmg)
    // RICK hit-reaction voice — light flinch pool vs heavy pool, same tier split.
    applyRickHitVoice(defender, cat, dmg)
    // KILLUA hit-reaction voice — single dismissive pool ("Too soft" / "Annoying" / "Damn it").
    applyKilluaHitVoice(defender, cat, dmg)
    // GON hit-reaction voice — dismissive/pained pool ("No way" / "This is bad" / "Damn it").
    applyGonHitVoice(defender, cat, dmg)
    // CHROLLO hit-reaction voice — light-hit exertion grunt vs heavy-hit surprise/pain pool (split by cat).
    applyChrolloHitVoice(defender, cat, dmg)
    // GHOSTFACE hit-reaction voice — single reaction pool ("Where'd you learn to punch like that?").
    applyGhostfaceHitVoice(defender, cat, dmg)
    applyHomelanderCombatVoice(defender, "HIT_REACT")   // Homelander grunt on taking a hit (30f cooldown)
    // HISOKA hit-reaction voice — delighted/dismissive pool ("No no~" / "Impressive~" / "Irresistible~").
    applyHisokaHitVoice(defender, cat, dmg)
    // ZENITSU hit-reaction voice — panicked pool ("No way!" / "Damn it!" / "I got hit!").
    applyZenitsuHitVoice(defender, cat, dmg)
    applyRengokuHitVoice(defender, cat, dmg)
    applyOmololuHitVoice(defender, cat, dmg)   // Omololu "Agh!" / "Not bad." / "That actually hurt." (one per hit-voice window)
    // SHINOBU hit-reaction voice — strong-hit reaction pool / light-hit exertion grunt (split by cat).
    applyShinobuHitVoice(defender, cat, dmg)
    applyInosukeHitVoice(defender, cat, dmg)
    applyNezukoHitVoice(defender, cat, dmg)
    // JASON hit-reaction voice — pained grunt on a STRONG (heavy/special-tier) hit only.
    applyJasonHitVoice(defender, cat, dmg)
    // ISSHIKI hit-reaction voice — LIGHT dismissive grunt vs HEAVY arrogant reaction (split by cat/dmg).
    applyIsshikiHitVoice(defender, cat, dmg)
    // HIRUZEN hit-reaction voice — LIGHT dismissive vs HEAVY defiant (split by cat/dmg).
    applyHiruzenHitVoice(defender, cat, dmg)
    // SAITAMA hit-reaction voice — a random battle bark on LIGHT hits only (heavy = silent open gap).
    applySaitamaHitVoice(defender, cat, dmg)
    // OROCHIMARU hit-reaction voice — LIGHT pain grunt vs HEAVY/strong yelp (split by cat/dmg).
    applyOrochimaruHitVoice(defender, cat, dmg)
    // KIBA hit-reaction voice — LIGHT pained grunt vs HEAVY/strong defiant yelp (split by cat/dmg).
    applyKibaHitVoice(defender, cat, dmg)
    // NAOYA hit-reaction voice — LIGHT soft grunt vs HEAVY/strong defiant grunt/curse (split by cat/dmg).
    applyNaoyaHitVoice(defender, cat, dmg)
    // SPIDER-MAN hit-reaction voice — LIGHT pain grunt (Ugh/Oh) vs STRONG louder pained line (split by cat/dmg).
    applySpidermanHitVoice(defender, cat, dmg)
    // MAYURI hit-reaction voice — LIGHT pained grunt vs HEAVY defiant (split by cat/dmg).
    applyMayuriHitVoice(defender, cat, dmg)
    // YAMAMOTO hit-reaction voice — LIGHT pained grunt vs INTENSE heavy bark (split by cat/dmg).
    applyYamamotoHitVoice(defender, cat, dmg)
    // BORUTO hit-reaction voice — base light/heavy split, or the SEPARATE Karma pool while transformed.
    applyBorutoHitVoice(defender, cat, dmg)
    // SAMURAI RED RANGER hit-reaction voice — "What in the world?!" general reaction.
    applySamuraiHitVoice(defender, cat, dmg)
    // VEGETA hit-reaction voice — "Damn you!" / "Ridiculous!" (shared across base/SSJ/Blue).
    applyVegetaHitVoice(defender, cat, dmg)
    // MAKI hit-reaction voice — "That was close!" / "This guy hurts!" (JP dub).
    applyMakiHitVoice(defender, cat, dmg)
    applyTojiHitVoice(defender, cat, dmg)
    // YUJI hit-reaction voice — "Damn it!" / "That was close!" (JA active).
    applyYujiHitVoice(defender, cat, dmg)
    // MIWA hit-reaction voice — "Crap!" / "That was close!" (JP dub).
    applyMiwaHitVoice(defender, cat, dmg)
    applyMadaraHitVoice(defender, cat, dmg)
    applyHashiramaHitVoice(defender, cat, dmg)
    applyLightHitVoice(defender, cat, dmg)
    applyPainHitVoice(defender, cat, dmg)
    applyObitoHitVoice(defender, cat, dmg)
    // ICHIGO hit-reaction voice — "Seriously?" / "That was close!" / "Damn!" (JA).
    applyIchigoHitVoice(defender, cat, dmg)
    applyZarakiHitVoice(defender, cat, dmg)
    // SUKUNA hit-reaction voice — ENTERTAINED, not hurt ("Nice attack." / "More!" / "Interesting.").
    applySukunaHitVoice(defender, cat, dmg)
    applyAltSukunaHitVoice(defender, cat, dmg)   // Alternate Sukuna — tone-filtered impressed hit-react

    applyMinatoHitVoice(defender, cat, dmg)
    // FLASH hit-reaction voice — "Not again." + effort-grunt set.
    applyFlashHitVoice(defender, cat, dmg)
    // BATMAN hit-reaction voice — effort-grunt set (clips 60-66).
    applyBatmanHitVoice(defender, cat, dmg)
    // OMNI-MAN hit-reaction voice — shrug-it-off defiance ("That tickles" / "Easy, kid").
    applyOmniManHitVoice(defender, cat, dmg)
    // SUPERMAN hit-reaction voice — effort-grunt set (clips 96-112).
    applySupermanHitVoice(defender, cat, dmg)
    applyBardockHitVoice(defender, cat, dmg)   // Bardock effort grunt on hit
    applyByakuyaHitVoice(defender, cat, dmg)   // Byakuya effort grunt on hit
    applyAoiTodoHitVoice(defender, cat, dmg)   // Aoi Todo reaction grunt on hit
    applyGohanHitVoice(defender, cat, dmg)     // Gohan flinch on hit
    applyKakashiHitVoice(defender, cat, dmg)   // Kakashi effort grunt on hit
    applyLRyuuzakiHitVoice(defender, cat, dmg) // L puzzled "Huh?" on hit
    applyPiccoloHitVoice(defender, cat, dmg)   // Piccolo flinch on hit
    applyMegumiHitVoice(defender, cat, dmg)    // Megumi reaction on hit
    applyBen10CastHitVoice(defender)           // Ben 10 cast (ben10 / albedo / READY aliens / Vilgax) hit-react
    playIncrediblesVo("hit", defender)         // Incredibles cast hit-react (audio-only)
    applyYutaHitVoice(defender, cat, dmg)      // Yuta grunt on hit
    applyIppoHitVoice(defender, cat, dmg)      // Ippo reaction on hit
    // OMEGA RANGER hit-reaction voice — light stagger only ("No!"); heavy tier stays silent (no clip).
    applyOmegaRangerHitVoice(defender, cat, dmg)
    // ITACHI hit-reaction voice — calm observation pool ("I see…" / "Quick, aren't you").
    applyItachiHitVoice(defender)
    // GOJO "Limitless" skin hit-reaction — young-Gojo pack; no-op on the default skin.
    applyGojoLimitlessHitVoice(defender)
    if (sound) sound._voiceOwner = _prevVoiceOwner   // restore the ambient (attacker) owner

    if (!isCounter) {
      try { sound?.play?.(_hitSound(atk, false)) } catch (_) {}
    }

    const _hudBig = !!(atk?.isUltimate || atk?.isSpecial) || cat === "heavy" || cat === "launcher" || cat === "spike"
    const kevinCash = atk.kevin?.key === "kCash" && !bossArmored && !castArmored && !supArmored && !kevinArmored && defender.health > 0 && !defender.isGrabbed && !defender.eliminated
    if (!kevinCash) applyScaledDamage(defender, dmg, { scale: 1, source: "melee", defenseApplied: true, offenseApplied: true, tier: _hudBig ? "big" : "light", attacker })   // `dmg` already carries GLOBAL_DAMAGE_SCALE (combo/offense/defense math above); funnel the write through the one choke-point. attacker → Brutality killing-blow-move stamp (currentMove: normals/rekka/command/melee-specials)
    applyNarutoLowHealthVoice(defender)   // "Not yet — I can still fight" (once, on crossing the low-HP line)
    applyOmegaRangerLowHealthVoice(defender)   // "This wasn't supposed to happen…" (once, on crossing the low-HP line)
    applyItachiLowHealthVoice(defender)   // "I haven't fallen yet" (once, on crossing the low-HP line)
    applyGonLowHealthVoice(defender)   // "Not yet" / "I can still fight" / "I'm going to die" (once, on crossing the low-HP line)
    applyChrolloLowHealthVoice(defender)   // Chrollo "The spider doesn't die" (once, on crossing the low-HP line)
    applyGhostfaceLowHealthVoice(defender)   // Ghostface "I always do" / "first reel" (once, on crossing the low-HP line)
    applyZenitsuLowHealthVoice(defender)   // Zenitsu "This can't be done yet!" (once, on crossing the low-HP line)
    applyRengokuLowHealthVoice(defender)   // Rengoku "I'm feeling energized!" / "Unbelievable!" (once, on crossing the low-HP line)
    applyOmololuLowHealthVoice(defender)   // Omololu "Okay — okay, I'm still here." (once, on crossing the low-HP line)
    applyShinobuLowHealthVoice(defender)   // Shinobu "This is... oh no." (once, on crossing the low-HP line)
    applyInosukeLowHealthVoice(defender)   // Inosuke "I won't lose." (once, on crossing the low-HP line)
    applyNezukoLowHealthVoice(defender)    // Nezuko strained low-HP grunt (once, on crossing the low-HP line)
    applySamuraiLowHealthVoice(defender)   // Samurai Red Ranger "Better backpedal." (once, on crossing the low-HP line)
    applyVegetaLowHealthVoice(defender)   // Vegeta "Impossible!" / "Where does all that power come from?" (once, on crossing the low-HP line)
    applyMakiLowHealthVoice(defender)   // Maki "My body is still moving!" / "I won't give up!" (once, crossing 30% — the Shibuya transform cue is a separate pool)
    applyTojiLowHealthVoice(defender)   // Toji generic hurt line (once, crossing 30% — the two comeback-save shouts are separate pools, fired from applyTojiComeback)
    applyYujiLowHealthVoice(defender)   // Yuji "It's not over yet!" / "I won't lose!" (once, crossing 30%)
    applyMiwaLowHealthVoice(defender)   // Miwa "I can't lose!" / "I won't give up yet!" (once, crossing 30%)
    applyMadaraLowHealthVoice(defender)   // Madara low-health bark (once, crossing the line)
    applyHashiramaLowHealthVoice(defender)   // Hashirama low-health bark (once, crossing the line)
    applyLightLowHealthVoice(defender)   // Light Yagami low-health bark (once, crossing the line)
    applyPainLowHealthVoice(defender)   // Pain low-health bark (once, crossing the line)
    applyObitoLowHealthVoice(defender)   // Obito low-health bark (once, crossing the line)
    applyIchigoLowHealthVoice(defender)   // Ichigo "It's not over yet!" / "I'll overcome it!" (once, crossing 30%)
    applyZarakiLowHealthVoice(defender)   // Zaraki "I'm not dead yet!" (once, crossing the low-HP line)
    applySukunaLowHealthVoice(defender)   // Sukuna "I'm not done yet." / "Now I start burning my life." (once, crossing 30%)
    applyHisokaLowHealthVoice(defender)   // Hisoka THRILLED by danger: "Irresistible~" / "How tantalizing~" (once, on crossing the low-HP line)
    applyMinatoLowHealthVoice(defender)   // Minato "I'll fight to the end" (once, on crossing the low-HP line)
    applyOmniManLowHealthVoice(defender)   // "It's all under control" / "none of you can stop me" (once, on crossing the low-HP line)
    applySupermanLowHealthVoice(defender)   // "What you have can't be cured. I'll never stop fighting." (once, on crossing the low-HP line)
    applyOnokiLowHealthVoice(defender)   // Onoki "I can still fight!" (once, crossing 30%)
    applyAlbedoLowHealthVoice(defender)  // Albedo "I sicken myself." (once, crossing 30%)
    applyGokuLowHealthVoice(defender)   // Goku "I've still got more left in me!" (once, crossing 30%)
    applyFriezaLowHealthVoice(defender)   // Frieza "that actually hurt." (once, crossing 30%)
    applyIronManLowHealthVoice(defender)   // Iron Man "My arc reactor needs to cool down." (once, crossing 30%)
    applyKakashiLowHealthVoice(defender)   // Kakashi "I've still got a ways to go." (once, crossing 30%)
    applyMegumiLowHealthVoice(defender)   // Megumi "No time to be lying down!" (once, crossing 30%)
    applyYutaLowHealthVoice(defender)   // Yuta "I won't give up!" (once, crossing 30%)
    applyIppoLowHealthVoice(defender)   // Ippo "I'm still good — I can still fight!" (once, crossing 30%)
    defender.colorFlash = cat === "ultimate" ? 12 : cat === "special" ? 9 : 6

    // DEBBIE identity — DECEPTIVE hit-reaction: the DISPLAYED flinch is deliberately MISMATCHED from the
    // real damage taken (misdirection). VISUAL ONLY — health / hitstun / knockback set above are UNTOUCHED.
    // A big hit → she barely reacts (tiny flinch, dim flash); a small hit → she over-reacts (sprawl pose,
    // bright flash). Read in sprite.js's hurt-pose selector via _fakeReactVisual. Skipped on real knockdown
    // (don't fight the knockdown system). Cleared when hitstun ends (updateCombatTimers).
    if (defender._gfSkinMod?.deceptiveHurt && !defender.knockdownState) {
      const bigHit = (cat === "heavy" || cat === "special" || cat === "ultimate" || atk.launcher || atk.spike || dmg >= 45)
      defender._fakeReactVisual = bigHit ? "light" : "heavy"   // MISMATCH: big→show light, small→show big
      defender.colorFlash = bigHit ? 3 : 14                    // and a mismatched (visual-only) flash
    }

    const persist =
      cat === "ultimate" ? 30 :
      cat === "special" ? 22 :
      (cat === "heavy" || atk.launcher || atk.spike) ? 18 : 10

    if (Array.isArray(hitEffects)) {
      hitEffects.push(Object.assign(poolAcquire("spark"), {
        x: hitbox.x + hitbox.w / 2,
        y: hitbox.y + hitbox.h / 2,
        timer: persist,
        maxTimer: persist,
        category: cat,
        color: (cat === "special" || cat === "ultimate") ? (attacker.color || "#ffd166") : null,
        lines: cat === "ultimate" ? 16 : cat === "special" ? 10 : cat === "heavy" ? 8 : 6,
        radius: cat === "ultimate" ? 40 : cat === "special" ? 28 : cat === "heavy" ? 22 : 14,
        damage: dmg,
        isCounterHit: isCounter,
        parryCounter: _parryCounterLanded,   // PARRY COUNTER (×PARRY.counterMult) → animeJuice "COUNTER" slam
        // Telemetry tags (additive — read by the AI-vs-AI spectator log; no balance impact).
        moveName: atk.name || null,
        attackerSide: attacker.side || null,
        blocked: false
      }))
    }

    kevinHit(attacker, defender, atk, bossArmored || castArmored || supArmored || kevinArmored, kevinCash ? dmg : null)

    // NOTE: the floating damage NUMBER for this hit is spawned from the hit-SPARK above by
    // game.js spawnDamageNumber() (the single authoritative producer — tier-styled + combo-offset).
    // This path used to also push a number directly here, which double-rendered every melee hit
    // (two overlapping numbers per connect). Removed; the spark carries `damage`, so the number
    // still appears exactly once.

    if (defender.health <= 0) {
      try { sound?.play?.(SFX?.KO) } catch (_) {}
    }
  }

  attacker.currentAttack.hasHit = true
  // GON SUDDEN-DEATH ("Final Blow"): latch the outcome on the attack so game._updateGonSuddenDeath() can
  // force the instant match end. A CLEAN unblocked connect → "clean" (instant WIN); a guarded hit →
  // "blocked" (counts as a MISS → instant LOSS). (The invuln/knockdown/domain early-returns above set
  // hasHit but never reach here, so an immune opponent correctly reads as a miss/loss.)
  if (attacker.currentAttack._gonSuddenDeath) attacker.currentAttack._sdConnect = defender.isBlocking ? "blocked" : "clean"
  // Combo bookkeeping: a CLEAN hit extends the string (counter++ + refresh the 90f drop timer); a BLOCK
  // BREAKS it (counter → 0) so the decay resets and the attacker's next clean hit starts fresh at full
  // scale. (Previously the counter incremented even on block, so a blocked poke silently taxed the combo.)
  if (defender.isBlocking) {
    attacker.comboCounter = 0; attacker._counterScaleTier = 0; attacker._comboStarterTier = 0   // block ends the combo → clear counter-hit & starter tiers
  } else {
    attacker.comboCounter++
    attacker.comboTimer = 90
  }
  trackSkillHunterUnlock(defender, attacker, attacker.currentAttack?.name || attacker.currentMove, defender.isBlocking)
  trackBanditEchoMark(defender, attacker, attacker.currentAttack, defender.isBlocking)   // Bandit's Echo: a special/ultimate MELEE connect marks it (independent of Skill Hunter)
  attacker.wasInStartup = false

  try { sound?.playCombo?.(attacker.comboCounter) } catch (_) {}

  applyUltraEgoReaction(defender)
  applyKuramaShroudReaction(defender)   // Kurama Shroud comeback heal-on-hit (stage 3+)
  applyNarutoComboFinisherReaction(defender, attacker)   // Naruto-only escalated combo-ender recoil pose
  applyNarutoOffenseVoice(attacker, cat, !defender.isBlocking)   // Naruto Hokage / combo-burst pride line on connect
  applySasukeOffenseVoice(attacker, cat, !defender.isBlocking)   // Sasuke Susanoo-confirm / combo-finisher / attack-lands line
  applyItachiOffenseVoice(attacker, cat, !defender.isBlocking)   // Itachi taunting connect pool (strong/long-string gated)
  applyRickOffenseVoice(attacker, cat, !defender.isBlocking)     // Rick generic taunt/flavor bark on a strong/long-string connect
  applyKilluaOffenseVoice(attacker, cat, !defender.isBlocking)   // Killua combat bark (+ ~30% taunt one-liner) on a strong/long-string connect
  applyGonOffenseVoice(attacker, cat, !defender.isBlocking)      // Gon combat bark on a heavy/long-string connect (specials use their own cast lines)
  applyChrolloOffenseVoice(attacker, cat, !defender.isBlocking)  // Chrollo combat bark (+ ~30% taunt one-liner) on a heavy/long-string connect (specials/ult use their own cast lines)
  applyGhostfaceOffenseVoice(attacker, cat, !defender.isBlocking)  // Ghostface combat bark (+ ~30% taunt one-liner) on a heavy/long-string connect (knife specials/ult use their own cast lines)
  if (!defender.isBlocking) applyHomelanderCombatVoice(attacker, "ATTACK_EFFORT")   // Homelander effort grunt on a clean connect (45f cooldown)
  applyZenitsuOffenseVoice(attacker, cat, !defender.isBlocking)  // Zenitsu determination/combat bark on a heavy/long-string connect (specials use their own cast lines)
  applyRengokuOffenseVoice(attacker, cat, !defender.isBlocking)  // Rengoku flame/taunt-combat bark on a heavy/long-string connect (flame specials use their own cast lines)
  applyShinobuOffenseVoice(attacker, cat, !defender.isBlocking)  // Shinobu "Here I go!" bark on a heavy/long-string connect (poison/dance specials use their own cast lines)
  applyInosukeOffenseVoice(attacker, cat, !defender.isBlocking)  // Inosuke "I got it!" bark on a heavy/long-string connect (Beast-Breathing specials/Assist use their own cast lines)
  applyNezukoOffenseVoice(attacker, cat, !defender.isBlocking)   // Nezuko combat grunt on a heavy/long-string connect
  applySamuraiOffenseVoice(attacker, cat, !defender.isBlocking)  // Samurai Red Ranger "I'll take that!"/"Finish this!" bark on a heavy/long-string connect (specials/finisher/ult use their own cast lines)
  applyVegetaOffenseVoice(attacker, cat, !defender.isBlocking)   // Vegeta combat bark / folded taunt on a heavy/long-string connect (Galick/BigBang/FinalFlash/ult use their own cast lines)
  applyMakiOffenseVoice(attacker, cat, !defender.isBlocking)     // Maki combat bark on a heavy/long-string connect (kunai/nunchaku/powerCharge use their own cast lines)
  applyTojiOffenseVoice(attacker, cat, !defender.isBlocking)     // Toji combat bark on a heavy/long-string connect (special/comeback casts use their own lines)
  applyYujiOffenseVoice(attacker, cat, !defender.isBlocking)     // Yuji combat bark (+ Divergent Fist "Divergent!") on a heavy/long-string connect (Y specials + Black Flash use their own cast lines)
  applyMiwaOffenseVoice(attacker, cat, !defender.isBlocking)     // Miwa combat bark on a heavy/long-string connect (iaiDash/airVortex/ultimate use their own cast lines)
  applyMadaraOffenseVoice(attacker, cat, !defender.isBlocking)   // Madara combat bark on a heavy/long-string connect (specials/ult use their own cast lines)
  applyHashiramaOffenseVoice(attacker, cat, !defender.isBlocking)   // Hashirama combat bark on a heavy/long-string connect (specials/ult use their own cast lines)
  applyLightOffenseVoice(attacker, cat, !defender.isBlocking)   // Light Yagami combat bark on a heavy/long-string connect (specials/ult use their own cast lines)
  applyPainOffenseVoice(attacker, cat, !defender.isBlocking)   // Pain combat bark on a heavy/long-string connect (specials/ult use their own cast lines)
  applyObitoOffenseVoice(attacker, cat, !defender.isBlocking)   // Obito combat bark on a heavy/long-string connect (specials/ult/Kamui use their own cast lines)
  applyTobiOffenseVoice(attacker, cat, !defender.isBlocking)    // Tobi combat bark on a heavy/long-string connect (specials/ult use their own cast lines; own pool, no Obito coupling)
  applyIchigoOffenseVoice(attacker, cat, !defender.isBlocking)   // Ichigo combat bark on a heavy/long-string connect (specials/ult/rekka use their own cast lines)
  applyZarakiOffenseVoice(attacker, cat, !defender.isBlocking)   // Zaraki combat bark on a heavy/long-string connect (Shikai/Bankai/Yachiru use their own cast lines)
  applyHisokaOffenseVoice(attacker, cat, !defender.isBlocking)   // Hisoka combat bark (+ ~30% flirty taunt) on a heavy/long-string connect (specials use their own cast lines)
  applyMinatoOffenseVoice(attacker, cat, !defender.isBlocking)   // Minato offense bark / taunt on a heavy/long-string connect
  applyTobiramaOffenseVoice(attacker, cat, !defender.isBlocking) // Tobirama overconfident taunt one-liner on a strong/long-string connect
  applyFlashOffenseVoice(attacker, cat, !defender.isBlocking)    // Flash quippy speed trash-talk on a strong/long-string connect
  applyBatmanOffenseVoice(attacker, cat, !defender.isBlocking)   // Batman cold trash-talk (taunt pool) on a strong/long-string connect
  applySpidermanOffenseVoice(attacker, cat, !defender.isBlocking)   // Spider-Man chatty quip on a strong/long-string connect (occasional flavor)
  applyOmniManOffenseVoice(attacker, cat, !defender.isBlocking)  // Omni-Man cold Viltrumite trash-talk (taunt pool) on a strong/long-string connect
  applySupermanOffenseVoice(attacker, cat, !defender.isBlocking)  // Superman confident trash-talk (taunt pool) on a strong/long-string connect
  applyOnokiOffenseVoice(attacker, cat, !defender.isBlocking)   // Onoki Jinton callout / "this ends here" on a strong/long-string connect
  applyGenosOffenseVoice(attacker, cat, !defender.isBlocking)   // Genos "everything that I have!" on a strong/long-string connect
  applyIncrediblesOffenseVoice(attacker, cat, !defender.isBlocking)   // Incredibles cast effort / callout / taunt (audio-only)
  applyBen10CastOffenseVoice(attacker, cat, !defender.isBlocking)  // Ben 10 cast (ben10 / albedo / READY aliens / Vilgax) effort / callout / taunt
  applyBardockOffenseVoice(attacker, cat, !defender.isBlocking)   // Bardock aggressive trash-talk on a strong/long-string connect
  applyBakiOffenseVoice(attacker, cat, !defender.isBlocking)      // Baki quiet acknowledgement on a strong/long-string connect
  applyByakuyaOffenseVoice(attacker, cat, !defender.isBlocking)   // Byakuya "finishing blow" on a strong/long-string connect
  applyAoiTodoOffenseVoice(attacker, cat, !defender.isBlocking)   // Aoi Todo "can you keep up?!" on a strong/long-string connect
  applyGokuOffenseVoice(attacker, cat, !defender.isBlocking)      // Goku confident trash-talk on a strong/long-string connect
  applyGohanOffenseVoice(attacker, cat, !defender.isBlocking)     // Gohan "Take this!" on a strong/long-string connect
  applyGreenLanternOffenseVoice(attacker, cat, !defender.isBlocking)  // Green Lantern ring trash-talk on a strong/long-string connect
  applyFriezaOffenseVoice(attacker, cat, !defender.isBlocking)    // Frieza cruel trash-talk on a strong/long-string connect
  applyIronManOffenseVoice(attacker, cat, !defender.isBlocking)   // Iron Man snarky trash-talk on a strong/long-string connect
  applyKakashiOffenseVoice(attacker, cat, !defender.isBlocking)   // Kakashi "underestimate me…" on a strong/long-string connect
  applyLRyuuzakiOffenseVoice(attacker, cat, !defender.isBlocking) // L detached observation on a strong/long-string connect
  applyPiccoloOffenseVoice(attacker, cat, !defender.isBlocking)   // Piccolo "How do you like that?" on a strong/long-string connect
  applyMegumiOffenseVoice(attacker, cat, !defender.isBlocking)    // Megumi "I'll seriously deck you" on a strong/long-string connect
  applyYutaOffenseVoice(attacker, cat, !defender.isBlocking)      // Yuta "getting stronger" on a strong/long-string connect
  applyIppoOffenseVoice(attacker, cat, !defender.isBlocking)      // Ippo "I felt that connect!" on a strong/long-string connect
  applyOmegaRangerOffenseVoice(attacker, cat, !defender.isBlocking)   // Omega "Had enough?" (strong heavy) / sword-chain combo-finisher
  applySukunaOffenseVoice(attacker, defender, cat, !defender.isBlocking)   // Sukuna finisher(KO/low-HP) / hit-connect(strong+long) / taunt+misc(light) barks
  applyAltSukunaOffenseVoice(attacker, defender, cat, !defender.isBlocking)   // Alternate Sukuna — tone-filtered neutral offense bark
  // Netero hit-connect voice removed (audio files deleted); re-add applyNeteroOffenseVoice here to re-enable.
  applySaikiOffenseVoice(attacker, cat, !defender.isBlocking)    // Saiki deadpan dismissal on connect (was dormant on the no-op taunt hook; this makes it LIVE)
  applyGojoLimitlessOffenseVoice(attacker, cat, !defender.isBlocking)   // Gojo "Limitless" skin hit-connect bark (young pack; no-op on default skin)
}

// ========================
// MAIN UPDATE
// ========================

export function updateCombat(fighter, opponent, controls = {}, options = {}) {
  if (!fighter || !opponent) return

  ensureCombatState(fighter)

  // PARRY GAMEPLAY: the deferred half of a parry against this fighter (push-back, then the stagger that cancels the attack)
  // (a decaying SLIDE applied here, after the freeze: grounded hitstun skips movement integration, so vx alone wouldn't move them)
  if (fighter._parryPush && !((fighter.hitstop || 0) > 0)) {
    const sw = options.stageWidth || 3200, w = fighter.w || 60
    fighter.x = Math.max(0, Math.min(sw - w, fighter.x + fighter._parryPush))
    fighter._parryPush = Math.abs(fighter._parryPush) < 0.6 ? 0 : fighter._parryPush * 0.82
  }
  if ((fighter._parryStagger || 0) > 0) {
    if (!fighter.isUltimateActive) {
      fighter.attacking = false; fighter.currentAttack = null; fighter.currentMove = null
      fighter.hitstun = Math.max(fighter.hitstun || 0, fighter._parryStagger)
      fighter._parryOpen = fighter._parryStagger   // telemetry / AI read
    }
    fighter._parryStagger = 0
  }
  if ((fighter._parryCounter || 0) > 0) fighter._parryCounter--
  if ((fighter._parryOpen || 0) > 0) fighter._parryOpen--

  // JASON knockdown grunt (audio-only): fire ONCE the frame he ENTERS the downed state (from any source —
  // an opponent's knockdown-inducing special, etc.). Placed above the hitstop/hitstun early-returns so the
  // transition is never missed. No-op for every non-Jason fighter.
  if ((fighter.rosterKey || "").toLowerCase() === "isshiki") {
    if (fighter.knockdownState && !fighter._iWasKnockedDown) {
      fighter._iWasKnockedDown = true
      try { sound?.playSfxFile?.(pickIsshikiVoice("knockdown"), null) } catch (_) {}
    } else if (!fighter.knockdownState) {
      fighter._iWasKnockedDown = false
    }
  }
  if ((fighter.rosterKey || "").toLowerCase() === "jason") {
    if (fighter.knockdownState && !fighter._jWasKnockedDown) {
      fighter._jWasKnockedDown = true
      try { sound?.playSfxFile?.(pickJasonVoice("knockdown"), null) } catch (_) {}
    } else if (!fighter.knockdownState) {
      fighter._jWasKnockedDown = false
    }
  }
  if ((fighter.rosterKey || "").toLowerCase() === "hiruzen") {
    if (fighter.knockdownState && !fighter._hzWasKnockedDown) {
      fighter._hzWasKnockedDown = true
      try { sound?.playSfxFile?.(pickHiruzenVoice("knockdown"), null) } catch (_) {}
    } else if (!fighter.knockdownState) {
      fighter._hzWasKnockedDown = false
    }
  }
  if ((fighter.rosterKey || "").toLowerCase() === "mayuri") {
    if (fighter.knockdownState && !fighter._mayuriWasKnockedDown) {
      fighter._mayuriWasKnockedDown = true
      try { sound?.playSfxFile?.(pickMayuriVoice("knockdown"), null) } catch (_) {}
    } else if (!fighter.knockdownState) {
      fighter._mayuriWasKnockedDown = false
    }
  }
  if (voiceKey(fighter.rosterKey) === "spiderman") {
    if (fighter.knockdownState && !fighter._spideyWasKnockedDown) {
      fighter._spideyWasKnockedDown = true
      try { sound?.playSfxFile?.(pickSpidermanVoice("knockdown"), null) } catch (_) {}   // the falling "AHHHH!" scream
    } else if (!fighter.knockdownState) {
      fighter._spideyWasKnockedDown = false
    }
  }
  if ((fighter.rosterKey || "").toLowerCase() === "yamamoto") {
    if (fighter.knockdownState && !fighter._yamamotoWasKnockedDown) {
      fighter._yamamotoWasKnockedDown = true
      try { sound?.playSfxFile?.(pickYamamotoVoice("knockdown"), null) } catch (_) {}
    } else if (!fighter.knockdownState) {
      fighter._yamamotoWasKnockedDown = false
    }
  }
  if ((fighter.rosterKey || "").toLowerCase() === "kiba") {
    if (fighter.knockdownState && !fighter._kibaWasKnockedDown) {
      fighter._kibaWasKnockedDown = true
      try { sound?.playSfxFile?.(pickKibaVoice("knockdown"), null) } catch (_) {}
    } else if (!fighter.knockdownState) {
      fighter._kibaWasKnockedDown = false
    }
  }
  if ((fighter.rosterKey || "").toLowerCase() === "naoya") {
    if (fighter.knockdownState && !fighter._naoyaWasKnockedDown) {
      fighter._naoyaWasKnockedDown = true
      try { sound?.playSfxFile?.(pickNaoyaVoice("knockdown"), null) } catch (_) {}
    } else if (!fighter.knockdownState) {
      fighter._naoyaWasKnockedDown = false
    }
  }
  if ((fighter.rosterKey || "").toLowerCase() === "boruto") {
    if (fighter.knockdownState && !fighter._borutoWasKnockedDown) {
      fighter._borutoWasKnockedDown = true
      try { sound?.playSfxFile?.(pickBorutoVoice("knockdown"), null) } catch (_) {}   // base knockdown grunt (Karma has no knockdown pool)
    } else if (!fighter.knockdownState) {
      fighter._borutoWasKnockedDown = false
    }
  }
  if ((fighter.rosterKey || "").toLowerCase() === "orochimaru") {
    if (fighter.knockdownState && !fighter._oroWasKnockedDown) {
      fighter._oroWasKnockedDown = true
      try { sound?.playSfxFile?.(pickOrochimaruVoice("knockdown"), null) } catch (_) {}
    } else if (!fighter.knockdownState) {
      fighter._oroWasKnockedDown = false
    }
  }

  // Netero startup-grunt voice removed (audio files deleted); re-add applyNeteroGruntVoice here to re-enable.

  if ((fighter.grabInputBuffer || 0) > 0) fighter.grabInputBuffer--
  if ((fighter._parryInputBuffer || 0) > 0) fighter._parryInputBuffer--
  if ((fighter.parryFlash || 0) > 0) fighter.parryFlash--
  if ((fighter.armorFlash || 0) > 0) fighter.armorFlash--
  if ((fighter.clashFlash || 0) > 0) fighter.clashFlash--
  if ((fighter.invulnTimer || 0) > 0) fighter.invulnTimer--

  if (fighter.hitstop > 0) {
    fighter.hitstop--
    return
  }

  if (fighter.hitstun > 0) fighter.hitstun--
  // SUPERMAN — FREEZE BREATH lock: while _supFrozen, keep the fighter action-locked (top up hitstun) and
  // count the status down. Only Superman's Freeze Breath ever sets _supFrozen (no-op for everyone else).
  if ((fighter._supFrozen || 0) > 0) { fighter._supFrozen--; if (fighter.hitstun < fighter._supFrozen) fighter.hitstun = fighter._supFrozen; fighter.vx = 0 }
  if ((fighter._gaDisabled || 0) > 0) fighter._gaDisabled--   // GREEN ARROW EMP: summon/drone lockout countdown (only GA's EMP sets it)
  if ((fighter._gaStunRing || 0) > 0) fighter._gaStunRing--   // GREEN ARROW stun-drone shock ring (render)
  if ((fighter._gaGuardPing || 0) > 0) fighter._gaGuardPing--   // GREEN ARROW Sentinel auto-guard ping (render)
  if ((fighter._gaAirRecover || 0) > 0) fighter._gaAirRecover--   // GREEN ARROW Skyhook Rescue free-air-recovery window
  if ((fighter._gaNetted || 0) > 0) { fighter._gaNetted--; if (fighter.hitstun < fighter._gaNetted) fighter.hitstun = fighter._gaNetted; fighter.vx = 0 }   // GREEN ARROW Net lock (only the Net Arrow sets it)
  if ((fighter._gaFlash || 0) > 0) fighter._gaFlash--   // GREEN ARROW Flash dazzle (render)
  if ((fighter._forceGroundTimer || 0) > 0) fighter._forceGroundTimer--   // GREEN ARROW Net force-ground lock (flight.js forceGround sets it)
  if (fighter.hitstun <= 0 && fighter._fakeReactVisual) fighter._fakeReactVisual = null   // Debbie deceptive-react flag: drop once the flinch ends
  if ((fighter._jillCounterCd || 0) > 0) fighter._jillCounterCd--   // Jill bait-counter cooldown (the exploitable gap)
  if ((fighter._comboFinisherReactTimer || 0) > 0) fighter._comboFinisherReactTimer--   // Naruto combo-ender recoil pose window
  if (fighter.blockstun > 0) fighter.blockstun--
  if (fighter.comboTimer > 0) fighter.comboTimer--
  else { fighter.comboCounter = 0; fighter._counterScaleTier = 0; fighter._comboStarterTier = 0 }   // combo drop timer expired → clear counter-hit & starter tiers
  if ((fighter._timeSlowTimer || 0) > 0) fighter._timeSlowTimer--   // Clockwork Time Ray slow-debuff wear-off
  if (fighter.attackCooldown > 0) fighter.attackCooldown--

  if (fighter.isGrabbed) {
    const grabOwner = fighter._kevinGrabOwner && options.fighters?.find(f => f?.side === fighter._kevinGrabOwner)
    updateGrab(grabOwner || opponent, fighter)
    return
  }

  if (fighter.knockdownState) {
    if ((fighter.knockdownTimer || 0) > 0) {
      fighter.knockdownTimer--
      if (fighter.knockdownTimer <= 8) {
        if (controls.left) fighter.techRoll = "left"
        if (controls.right) fighter.techRoll = "right"
      }
    }

    if (fighter.knockdownTimer <= 0) {
      fighter.knockdownState = false
      if (fighter.techRoll) {
        const d = fighter.techRoll === "right" ? 1 : -1
        fighter.vx = d * 7
        fighter._techDash = 12
        fighter.invulnTimer = 18
        fighter.colorFlash = 18
        fighter.techRoll = null
      } else {
        // NEUTRAL WAKE-UP INVULN: a fighter standing up from a knockdown gets a brief actionable
        // i-frame window so they always have a guaranteed escape and can't be meaty-looped straight
        // back into knockdown on their wakeup frame (anti-vortex; mirrors the tech-roll's 18f). invuln
        // doesn't stop the fighter acting — only being hit — so the opponent can still act, their meaty
        // just whiffs. knockdownState is goku_black-only, so this affects only him.
        fighter.invulnTimer = Math.max(fighter.invulnTimer || 0, WAKEUP_INVULN)
      }
    }
    return
  }

  fighter.wasInStartup = !!(
    fighter.attacking &&
    fighter.currentAttack &&
    getAttackPhase(fighter) === "startup"
  )

  if (!fighter.attacking && !fighter.hitstun) {
    if (controls.upAttack && (fighter.onGround || fighter.grounded)) {
      // GROUNDED-ONLY guard: the Up-Attack launcher can only be started from the
      // ground. Airborne, an Up+attack press must NOT re-fire the launcher (it would
      // reset the juggle) — during a juggle the player uses their air normals, which
      // fall through to the `controls.air` branch below.
      startMove(fighter, "up", _getMD(fighter, "up"))
    } else if (controls.grab && (fighter._supKGrab || fighter._supGPound || fighter._hlRide)) {
      // mid air-move (Superman Kryptonian Grab / Ground Pound, Homelander Take A Ride): swallow the grab input.
    } else if (controls.grab && (fighter.rosterKey || "").toLowerCase() === "homelander" && opponent &&
               Math.abs((fighter.x + (fighter.w || 60) / 2) - (opponent.x + (opponent.w || 60) / 2)) < 120 &&
               (fighter._hlRideCd || 0) <= 0 &&
               (fighter._flightCtl ? (fighter._flightCtl.groundedLock || 0) <= 0 : true)) {
      // HOMELANDER — "TAKE A RIDE": a close grab (flight ready, off cooldown) becomes his signature air-throw.
      // Raise a request; the scripted seize → fly up → slam is driven by applyHomelanderKit (abilities.js).
      fighter._hlRideReq = true
    } else if (controls.grab && (fighter.rosterKey || "").toLowerCase() === "superman" && opponent &&
               Math.abs((fighter.x + (fighter.w || 60) / 2) - (opponent.x + (opponent.w || 60) / 2)) < 120 &&
               (fighter.energy || 0) >= 10 &&
               (fighter._flightCtl ? (fighter._flightCtl.groundedLock || 0) <= 0 : true)) {
      // SUPERMAN — KRYPTONIAN GRAB ("Take You For A Ride"): a close grab with Solar Energy + flight ready
      // becomes the signature air-throw. Raise a request; the scripted rise→apex→slam is driven by
      // applySupermanAirMoves (abilities.js). (Superman auto-faces the opponent, so a close grab is always
      // "toward" — the brief's →; combat.js `controls` doesn't carry left/right.) Falls back to the normal
      // grab when out of energy or flight is on cooldown. Gated on superman; no-op for everyone else.
      fighter._supKGrabReq = true
    } else if (controls.grab && !(fighter.omnitrix?.formState?.noAttack && benReadyForm(fighter))) {   // READY Omnitrix form that can't attack right now (Ghostfreak phased); null for everyone else
      fighter.grabInputBuffer = 6
      resolveGrab(fighter, opponent, options)
      // THEMED GRAB CAST POSE — a character may define `grabCastPose` (a _spriteCastMove key) so the
      // generic grab shows its own animation (e.g. Orochimaru's throw-weapon motion). Guarded on the
      // field → a no-op for every character that doesn't set one. Cosmetic; the grab mechanics are shared.
      if (fighter.grabCastPose) { fighter._spriteCastMove = fighter.grabCastPose; fighter._spriteCastTimer = 26 }
    } else if (controls.air) {
      startMove(fighter, "air", _getMD(fighter, "air"))
    } else if (controls.downAir) {
      startMove(fighter, "down_air", _getMD(fighter, "down_air"))
    } else if (controls.airHeavy) {
      // AERIAL HARD (air+Heavy) — an optional heavy-while-airborne normal. General hook:
      // `_getMD` returns null for anyone without an `air_heavy` move (buildNormalControlState
      // only sets this control airborne), so it's a no-op for every character except the one
      // that defines it. Currently: Madara's Susanoo-hand grab.
      startMove(fighter, "air_heavy", _getMD(fighter, "air_heavy"))
    } else if (benReadyForm(fighter) && (fighter.onGround || fighter.grounded) && controls.crouch && (controls.light || controls.heavy)) {   // READY forms' Low (Swampfire unchanged)
      startMove(fighter, "down", fighter.basic_attacks.down)
    } else if (controls.light) {
      if (startMove(fighter, "light", _getMD(fighter, "light"))) _setCrouchVariant(fighter, controls.crouch, "crouchLight")
    } else if (controls.heavy) {
      fighter._parryInputBuffer = 5
      // GOKU BLACK — "Ki Slash": the ONE normal that costs energy (KI_SLASH_COST). If broke, the
      // heavy simply doesn't come out (input consumed, no whiff-attack). Deduct ONLY when it starts.
      const hmd = _getMD(fighter, "heavy")
      const isGB = (fighter.rosterKey || "").toLowerCase() === "goku_black"
      if (isGB && hmd && (fighter.energy || 0) < KI_SLASH_COST) {
        /* not enough energy for Ki Slash → no heavy this press */
      } else if (startMove(fighter, "heavy", hmd)) {
        _setCrouchVariant(fighter, controls.crouch, "crouchHeavy")
        if (isGB) fighter.energy = Math.max(0, (fighter.energy || 0) - KI_SLASH_COST)
      }
    }
  }

  if (fighter.attacking && fighter.currentAttack) {
    fighter.currentAttack.timer--

    prepareLuffyAttack(fighter, opponent)
    if (getAttackPhase(fighter) === "active") {
      // JASON attack-effort grunt — once per attack, on its first active frame (audio-only; no-op otherwise).
      if (!fighter.currentAttack._jEffortDone) {
        fighter.currentAttack._jEffortDone = true
        applyJasonAttackVoice(fighter)
      }
      // HIRUZEN attack-effort shout — once per attack, on its first active frame (audio-only; no-op otherwise).
      if (!fighter.currentAttack._hzEffortDone) {
        fighter.currentAttack._hzEffortDone = true
        applyHiruzenAttackVoice(fighter)
      }
      // MAYURI attack-effort shout — once per attack, on its first active frame (audio-only; no-op otherwise).
      if (!fighter.currentAttack._mayuriEffortDone) {
        fighter.currentAttack._mayuriEffortDone = true
        applyMayuriAttackVoice(fighter)
      }
      // YAMAMOTO attack-effort shout — once per attack, on its first active frame (normals + command chain).
      if (!fighter.currentAttack._yamamotoEffortDone) {
        fighter.currentAttack._yamamotoEffortDone = true
        applyYamamotoAttackVoice(fighter)
      }
      // KIBA attack-effort shout — once per attack, on its first active frame (light flurry only; no-op otherwise).
      if (!fighter.currentAttack._kibaEffortDone) {
        fighter.currentAttack._kibaEffortDone = true
        applyKibaAttackVoice(fighter)
      }
      // NAOYA attack-effort grunt — once per attack, on its first active frame (light jab only; no-op otherwise).
      if (!fighter.currentAttack._naoyaEffortDone) {
        fighter.currentAttack._naoyaEffortDone = true
        applyNaoyaAttackVoice(fighter)
      }
      // SPIDER-MAN attack-effort grunt — once per attack, on its first active frame (light normal only; no-op otherwise).
      if (!fighter.currentAttack._spideyEffortDone) {
        fighter.currentAttack._spideyEffortDone = true
        applySpidermanAttackVoice(fighter)
      }
      // BORUTO attack-effort/cast shout — once per attack, on its first active frame (light flurry + heavy cast).
      if (!fighter.currentAttack._borutoEffortDone) {
        fighter.currentAttack._borutoEffortDone = true
        applyBorutoAttackVoice(fighter)
      }
      resolveAttackHit(fighter, opponent, options.hitEffects, {
        stageWidth: options.stageWidth,
        damageNumbers: options.damageNumbers
      })
    }

    // LAUNCHER (MK-feel Stage 1b): a connected up-attack NO LONGER auto-cancels its recovery or
    // auto-lifts the attacker (see physics.launcherAttack). It plays out its recovery on the ground
    // like any normal — to convert, the player must JUMP-CANCEL that recovery (physics.moveFighter's
    // jump block reads `currentAttack.launcher && hasHit`, so the attack state must persist through
    // recovery here). If they don't jump-cancel, the launcher simply recovers into neutral.
    if (fighter.currentAttack && fighter.currentAttack.timer <= 0) {
      const exactFrameRecovery = fighter.currentAttack.frameExact   // LUFFY frame-exact moves recover with 0 cooldown for tight chaining; others keep 10 (byte-identical)
      if (isLuffy(fighter)) luffyInterrupted(fighter)
      fighter.attacking = false
      fighter.currentAttack = null
      fighter.currentMove = null
      fighter.attackCooldown = exactFrameRecovery ? 0 : 10 // ★INVARIANT: INPUT_BUFFER_FRAMES (input.js) must be >= this, else a
      // correctly-timed re-press tapped in the first recovery frames buffers, decays, and expires
      // before this lock reopens the startMove() gate → silent combo drop. See input_buffer_recovery test.
    }
  }

  // Energy regen is owned by abilities.js regenEnergy() (per-character/domain
  // tuning + the infinite-energy vow). Removing the duplicate passive +0.1 here
  // that used to run alongside it every frame and double-fill the meter.
}

// ========================
// PROJECTILES
// ========================

export function updateProjectiles(projectiles = [], stageWidth = 3200) {
  if (!Array.isArray(projectiles)) return

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i]
    if (!p) {
      projectiles.splice(i, 1)
      continue
    }

    // BOOMERANG (Killua's yo-yo): fly OUT until maxRange from the owner, then RETRACT — home back to
    // the owner's live position and despawn on pickup. `returning` is also set on contact (resolve-
    // ProjectileHitsMulti) so a hit/block bounces it back. Generic: no-op for any projectile without
    // `boomerang`. Computed BEFORE the position step so this frame already moves along the new heading.
    if (p.boomerang && p.owner) {
      const ox = p.owner.x + (p.owner.w || 0) / 2
      const oy = p.owner.y + (p.owner.h || 100) * 0.4
      if (!p.returning && Math.hypot(p.x - ox, p.y - oy) >= (p.maxRange || 360)) p.returning = true
      if (p.returning) {
        const dx = ox - p.x, dy = oy - p.y
        const d = Math.hypot(dx, dy) || 1
        if (d < 34) { projectiles.splice(i, 1); continue }   // caught → despawn
        const rs = p.retractSpeed || 15
        p.vx = (dx / d) * rs; p.vy = (dy / d) * rs
      }
    }

    // Optional per-projectile TIME SCALE lease (XLR8 Flash Time slows opponent projectiles ×0.5): only while
    // timeScaleT > 0, refreshed every frame by the form that owns the effect, so it lapses by itself. Absent = unchanged.
    const _pts = p.timeScaleT > 0 ? (p.timeScaleT--, p.timeScale ?? 1) : 1
    p.x += (p.vx || 0) * _pts
    p.y += (p.vy || 0) * _pts
    p.age = (p.age || 0) + 1   // frames alive — used by `hitDelay` (a projectile that must play a startup, e.g. a ground spike rising, before it can strike)
    // A returning boomerang despawns on pickup, not on a lifetime timeout, so it always makes it home.
    if (p.lifetime != null && !(p.boomerang && p.returning)) p.lifetime--

    if (
      p.x < -200 || p.x > stageWidth + 200 ||
      p.y < -400 || p.y > 2000 ||
      (p.lifetime != null && p.lifetime <= 0)
    ) {
      // onExpire: fired ONLY on this timeout/out-of-bounds path — i.e. the projectile MISSED (a
      // projectile that connects is removed by resolveProjectileHits, which never runs this). Minato's
      // Flying Raijin kunai uses it to convert a whiff into a teleport mark. Generic: no-op otherwise.
      if (typeof p.onExpire === "function") { try { p.onExpire(p) } catch (_) {} }
      projectiles.splice(i, 1)
    }
  }
}

// 1v1: unchanged signature/behavior — delegates to the array impl with the two fighters.
export function resolveProjectileHits(projectiles = [], p1, p2, hitEffects = [], damageNumbers = []) {
  resolveProjectileHitsMulti(projectiles, [p1, p2], hitEffects, damageNumbers)
}

// FREE-FOR-ALL: a projectile can hit ANY fighter except its owner (the 1v1 path above is
// just this with two fighters). Same collision/damage/block/DOT logic, generalized target set.
export function resolveProjectileHitsMulti(projectiles = [], fighters = [], hitEffects = [], damageNumbers = []) {
  if (!Array.isArray(projectiles)) return

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const proj = projectiles[i]
    if (!proj) continue
    if (proj.visualOnly) continue   // pure FX (e.g. AOE ring bloom) — never collides
    if (proj.returning) continue    // a retracting boomerang (Killua yo-yo) already hit — return trip is visual-only
    if (proj.persist && proj._struck) continue   // a lingering hazard (Hashirama tree) already dealt its one hit — now just stands
    if (proj.hitDelay && (proj.age || 0) < proj.hitDelay) continue   // startup: a stationary ground hazard (Madara Wood Spike) RISES for `hitDelay` frames before it can strike

    for (const fighter of (fighters || []).filter(Boolean)) {
      if (fighter.eliminated) continue
      if (proj.owner === fighter || proj.ownerId === fighter.side) continue
      // Friendly fire off (team mode): a projectile can't hit an owner's teammate. No-op
      // in 1v1/FFA where fighters carry no `team` property.
      if (proj.owner?.team && fighter.team && proj.owner.team === fighter.team) continue
      if ((fighter.invulnTimer || 0) > 0) continue
      // SCOPED MULTI-TARGET PIERCE (opt-in via piercesMulti; only Iron Man 2's 4* max-charge repulsor uses it):
      // a target already passed-through this frame/earlier is skipped so the bolt can't re-hit it every frame.
      if (Array.isArray(proj._pierceHits) && proj._pierceHits.includes(fighter.side)) continue

      const hurtbox = getHurtbox(fighter)
      // Prefer an explicit circle radius, but fall back to the sprite box so
      // projectiles authored with only {w,h} still collide at their true size.
      const r = proj.radius || proj.size ||
        (proj.w && proj.h ? Math.max(proj.w, proj.h) / 2 : 10)
      const pb = proj.rectHitbox ? { x: proj.x - proj.w / 2, y: proj.y - proj.h / 2, w: proj.w, h: proj.h } : { x: proj.x - r, y: proj.y - r, w: r * 2, h: r * 2 }

      if (kevinCapture(fighter, proj, pb)) { projectiles.splice(i, 1); break }

      const _benWeak = benAlienWeakHit(fighter, pb, { proj })   // READY Omnitrix form weak point (Goop projector); false for everyone else
      if (((!rectsOverlap(pb, hurtbox) && !rectsOverlap(pb, luffyLimbHurtbox(fighter))) || benAlienEvades(fighter, { proj }) || ninjaEvades(fighter, { proj })) && !_benWeak) continue   // + READY form low profile (Goop Puddle): false for everyone else
      if (proj.radial && !_benWeak && Math.hypot(hurtbox.x + hurtbox.w / 2 - proj.x, hurtbox.y + hurtbox.h / 2 - proj.y) > r) continue
      if (gsProjectileGate(fighter, proj) === 'remove') { projectiles.splice(i, 1); break }   // Satoru Gojo (Shinjuku): Infinity stops it at contact (L1/L2 supers pass) / Falling Blossom; gojo_shinjuku-gated
      if (omvProjectileGate(fighter, proj) === 'remove') { projectiles.splice(i, 1); break }   // Omni-Man (Viltrumite): UNIMPRESSED swats it away; gated
      if (fighter._gs?.blink?.inv) continue   // Satoru Gojo (Shinjuku): the long blink's travel frames are invulnerable (the projectile passes); gojo_shinjuku-gated
      if ((fighter._invPhase || 0) > 0 && fighter.rosterKey === 'invincible') continue   // Invincible: ZIP frames 1-4 are projectile-intangible (the projectile passes)
      if (fighter.isBlocking && isBenDevice(proj.owner) && benAlienGuardBreak(proj.owner, fighter, { proj })) fighter.isBlocking = false   // READY form guard-break (Eyeguy Unblinking); false for everyone else

      if (consumeBenGuard(fighter)) {
        if (proj.piercesMulti) { (proj._pierceHits ||= []).push(fighter.side); continue }
        if (proj.persist) proj._struck = true
        else projectiles.splice(i, 1)
        break
      }

      // VEGITO — Ultra Instinct evasion: phase past the shot while the UI meter holds (and NOT charging).
      // Grants brief i-frames (in shouldVegitoUIEvade) so a lingering bolt isn't re-dodged every frame; the
      // projectile is NOT consumed (it flies on past). No-op for everyone else. See VEGITO_UI.
      if (shouldVegitoUIEvade(fighter)) continue

      // GOKU — Ultra Instinct auto-dodge: phase past the shot (8 Ki) while in UI + neutral. Full-screen
      // ULTIMATE projectiles are NOT dodged (checked in shouldGokuUIEvade). Projectile flies on past.
      if (shouldGokuUIEvade(fighter, proj)) continue

      // MILES — Camouflage: phase past the shot while the stealth window holds (brief per-hit i-frames in
      // shouldMilesStealthEvade). The projectile is NOT consumed (flies on past). No-op for everyone else.
      if (shouldMilesStealthEvade(fighter)) continue

      // MADARA — Gunbai reflect: while the summoned war-fan stance is up (_gunbaiReflect), an incoming
      // projectile is TURNED BACK at its owner (the canonical Uchiwa reflect) instead of damaging Madara.
      // The projectile is NOT consumed — it reverses, Madara becomes its owner (so it can strike the
      // original caster), and _gunbaiReflected latches so it can't ping-pong forever. No-op for everyone
      // else / when the window is down. Checked before the damage/block path so it takes priority.
      if ((fighter._gunbaiReflect || 0) > 0 && !proj._gunbaiReflected) {
        proj.vx = -proj.vx; proj.vy = -(proj.vy || 0)
        proj.owner = fighter; proj.ownerId = fighter.side
        proj._gunbaiReflected = true
        proj.x += proj.vx > 0 ? 24 : -24            // nudge clear of Madara's hurtbox so it doesn't instantly re-collide
        fighter.parryFlash = Math.max(fighter.parryFlash || 0, 12)
        try { sound?.play?.(SFX?.BLOCK) } catch (_) {}
        break
      }

      // OBITO / TOBI — Kamui PORTAL-REFLECT: during the stance's ACTIVE window (`_portalActive`), an incoming
      // projectile is turned back through the portal at its owner as counter-damage (×PORTAL_REFLECT_MULT),
      // negated against the caster. PROJECTILE-PATH ONLY (melee never reaches here). Latched so it can't
      // ping-pong. No-op for everyone else / outside the active window. Mirrors the Gunbai reflect above.
      if ((fighter._portalActive || 0) > 0 && !proj._portalReflected && !proj._gunbaiReflected) {
        proj.vx = -proj.vx; proj.vy = -(proj.vy || 0)
        proj.owner = fighter; proj.ownerId = fighter.side
        proj._portalReflected = true
        proj.damage = Math.round((proj.damage || 30) * 1.25)   // PORTAL_REFLECT_MULT — the "counter" boost
        proj.x += proj.vx > 0 ? 28 : -28                       // clear the caster's hurtbox
        fighter.parryFlash = Math.max(fighter.parryFlash || 0, 14)
        fighter._portalReflectHit = 12                          // flash the portal on a successful reflect (render)
        try { sound?.play?.(SFX?.BLOCK) } catch (_) {}
        break
      }

      // BUGGY — Cape Flourish: one projectile stopped in the cape window, reflected (40) inside its first 8 frames.
      const _bgCape = buggyCape(fighter, proj)
      if (_bgCape === 'reflect') break
      if (_bgCape === 'block') { projectiles.splice(i, 1); break }
      // BUGGY — Bara Bara no Mi: a SLASH projectile (kunai, knives, cards, cutting waves) passes through and is spent.
      if (buggyNullifyProjectile(fighter, proj)) { projectiles.splice(i, 1); break }
      if (absorbSpdBlue(fighter, proj.owner, proj, true)) { projectiles.splice(i, 1); break }
      { const _vio = violetProjectile(fighter, proj); if (_vio === 'absorb') { projectiles.splice(i, 1); break } if (_vio === 'reflect') break }   // Violet: dome reflect ×1.2 / Force Ball armour; violet-gated
      if (absorbRaven(fighter, proj.owner, proj, true)) { projectiles.splice(i, 1); break }   // Raven Soul Shell: frontal projectile absorbed; raven-gated

      // Sasuke's Absolute Defense negates projectiles too (full invuln, per-block energy cost) —
      // the projectile is consumed and deals nothing. Checked BEFORE damage so it takes priority
      // over normal block. No-op for everyone else / when the toggle is off / when energy is short.
      if (shouldSasukeAbsoluteDefenseNegate(fighter)) {
        try { sound?.play?.(SFX?.BLOCK) } catch (_) {}
        projectiles.splice(i, 1)
        break
      }

      // FEEDBACK — Energy Absorption also eats projectiles (canonically its specialty): absorb the
      // incoming energy, consume the projectile, and stamp the amplified redirect scaled by proj damage.
      // READY Omnitrix form absorb (Heatblast HEAT ABSORB eats one projectile → +25 Heat). No-op otherwise.
      if (benAlienAbsorb(fighter, { proj, attacker: proj.owner })) {
        try { sound?.play?.(SFX?.BLOCK) } catch (_) {}
        projectiles.splice(i, 1)
        break
      }
      if (shouldFeedbackAbsorb(fighter, proj.damage || 40)) {
        try { sound?.play?.(SFX?.BLOCK) } catch (_) {}
        projectiles.splice(i, 1)
        break
      }

      // BORUTO — Momoshiki Karma Chakra Absorption eats the incoming projectile/energy attack (Karma-only,
      // window opened by borutoAbsorbAttempt which already charged the HP cost): full negate + energy refund.
      // Projectile-path ONLY → melee is never absorbed (the restriction). No-op otherwise.
      if (shouldBorutoAbsorb(fighter, proj.damage || 40)) {
        try { sound?.play?.(SFX?.BLOCK) } catch (_) {}
        projectiles.splice(i, 1)
        break
      }

      // DOMAIN "sure-hit" UNTOUCHABLE — a foe sealed inside Sukuna's Malevolent Shrine (domainUntouchable)
      // is immune to PROJECTILES too, mirroring the melee whiff (combat.js ~2743). The domain's auto-slashes
      // are its ONE intended damage source; previously Fuga bypassed this and stacked FREE damage on top of
      // the guaranteed sequence. The bolt is NOT consumed — it passes on past (same as the Vegito-UI / Miles-
      // stealth evades above). Scoped to domainUntouchable ONLY (the Sukuna-domain case); the melee guard
      // also lists _cubeTrapUntouchable/_banished, but those aren't part of this fix. No-op otherwise.
      if (fighter.domainUntouchable) continue

      // Combo damage decay applies to projectiles too (combo-flow Stage 3): a projectile landing mid-
      // combo is scaled by the owner's current combo count, exactly like a melee hit. A standalone
      // projectile (counter 0/1) scales by 1 → unchanged. Uses the PRE-increment counter; the owner's
      // combo bookkeeping (extend on clean hit / reset on block) is done just below, after damage.
      let dmg = (proj.damage ?? 30) * getComboScale(proj.owner)   // PRE-scale; GLOBAL_DAMAGE_SCALE applied at the write via applyScaledDamage

      // SUPERMAN / HOMELANDER — X-RAY VISION (passive): their beams/projectiles also gain +8% vs a
      // sub-25%-HP target. Gated on the OWNER; the damage write is at applyScaledDamage below.
      if (proj.owner && ["superman", "homelander"].includes((proj.owner.rosterKey || "").toLowerCase()) && (fighter.maxHealth || 0) > 0 && fighter.health * 4 < fighter.maxHealth) dmg = dmg * 1.08
      // SUPERMAN — SUPER ARMOR on Heavy also shrugs a PROJECTILE (no hitstun/knockback), still takes the
      // damage, consumes the armor → 8s cd. Ultimates pierce. Gated on superman; no-op for everyone else.
      const supArmoredProj = !fighter.isBlocking && (fighter.rosterKey || "").toLowerCase() === "superman" &&
        fighter.attacking && fighter.currentAttack && fighter.currentAttack.name === "heavy" &&
        (fighter._supArmorCd || 0) <= 0 && !proj.isUltimate
      // READY Omnitrix form super armor on a PROJECTILE (optional `armor` hook; Rath's Fury): no hitstun / knockback / move
      // cancel, damage still applies below. Ultimates and unblockables pierce it. benReadyForm-gated → false for everyone else.
      const benArmoredProj = !fighter.isBlocking && !proj.isUltimate && !proj.unblockable && !supArmoredProj && benAlienArmor(fighter, { proj, attacker: proj.owner })
      const kevinArmoredProj = !fighter.isBlocking && kevinArmor(fighter, proj, true)
      if (fighter.isBlocking) {
        dmg *= 0.15
        dmg = krybotProjectileChip(proj, dmg)
        dmg = kevinGuardChip(fighter, proj, dmg)
        fighter.blockstun = (isBenDevice(proj.owner) ? proj.blockstun : null) ?? 12   // Ben 10: authored projectile blockstun (ben10/albedo-gated)
        try { sound?.play?.(SFX?.BLOCK) } catch (_) {}
      } else if (supArmoredProj) {
        fighter.armorFlash = 8; fighter._supArmorCd = 480   // shrug the projectile; damage still applies below
      } else if (benArmoredProj) {
        fighter.armorFlash = 8   // READY form super armor: shrug the projectile; damage still applies below
      } else if (kevinArmoredProj) {
        fighter.armorFlash = 8
      } else {
        delete fighter._benVineHold
        invalidateBenAction(fighter)
        fighter.attacking = false; fighter.currentAttack = null; fighter.currentMove = null
        fighter.isCharging = false
        fighter.hitstun = Math.round((proj.hitstun ?? 18) * getComboHitstunScale(proj.owner))
        if (proj.timeSlow) fighter._timeSlowTimer = Math.max(fighter._timeSlowTimer || 0, proj.timeSlow)   // Clockwork Time Ray: stamp the slow debuff on hit
        // JUGGLE GRAVITY (Stage 1b): a projectile connecting on an AIRBORNE (juggled) target also ramps
        // their fall (read before this hit's knockback vy is applied → a grounded target never self-counts).
        if (!fighter.onGround && !fighter.grounded) fighter.juggleCount = (fighter.juggleCount || 0) + 1
        fighter.vx = (proj.vx >= 0 ? 1 : -1) * (proj.knockbackX ?? 5) * benKnockbackScale(fighter)
        fighter.vy = (proj.knockbackY ?? -3) * benKnockbackScale(fighter)
        if (proj.launcher) {
          fighter.isLaunched = true; fighter.airHits = 0
          fighter.onGround = false; fighter.grounded = false
          fighter.vy = (proj.launchVy ?? proj.knockbackY ?? -14) * benKnockbackScale(fighter)
        }
        benWaterKnockback(fighter)   // STORM TIDE: submerged non-waterborne → knockback ×0.8, launch ×0.75 (no-op without a flood)
        if (proj.connectHold) {
          fighter.vx = 0; fighter.vy = 0
          fighter.hitstun = Math.max(fighter.hitstun, Math.min(18, proj.connectHold + 2))
          if (Number.isFinite(proj.connectToX)) fighter._benVineHold = { frames: Math.min(8, proj.connectHold), destination: proj.connectToX - fighter.w / 2 }
        }
        fighter.colorFlash = 6
        // Projectile hit-stop — gives a connecting bolt/fireball impact weight (previously
        // projectiles applied none). Freezes the TARGET ONLY — NOT the owner: unlike a melee
        // swing (whose freeze is part of the attacker's own adjacent animation), a projectile
        // is decoupled from its thrower, who has already recovered and may be mid-other-action
        // or across the stage — freezing them stalls their cast animation and looks wrong
        // (regressed Beerus's nova pose + Naruto's cast/voice timing). Opt out per-projectile
        // via noHitstop (rapid barrages / DOT); tune magnitude via HITSTOP.projectile. Clean-hit only.
        applyHitstop(fighter, null, getProjectileHitstopFrames(proj))
        if (proj.isUltimate) fighter._ultLanded = true   // FEEL PASS (Phase 1): deterministic ultimate-connect pulse for the zoom-crop (read + cleared by game.js)
        try { sound?.play?.(SFX?.HIT_PROJECTILE) } catch (_) {}
      }

      // Combo bookkeeping — a projectile participates in the owner's combo string just like a melee hit
      // (combo-flow Stage 3): a CLEAN hit extends it (counter++ + refresh the 90f drop timer) so the next
      // hit decays; a BLOCK breaks it (counter → 0). Mirrors resolveAttackHit. DOT ticks resolve elsewhere
      // (game.js) so they don't double-count here. No-op for an owner-less projectile.
      if (proj.owner) {
        if (fighter.isBlocking) proj.owner.comboCounter = 0
        else { proj.owner.comboCounter = (proj.owner.comboCounter || 0) + 1; proj.owner.comboTimer = 90 }
      }
      krybotProjectileHit(proj, fighter)
      mmprPinkProjectileHit(proj, fighter, {armored:!!supArmoredProj})   // Pink Ranger arrows: Spotter Link / Thread the Needle / ultimate confirm; mmpr_pink-gated
      mmprBlackProjectileHit(proj, fighter)   // Falconzord Covering Volley shot (Pincer consume); mmpr_black-gated
      spdYellowProjectileHit(proj, fighter, {armored:!!supArmoredProj})   // S.P.D. Yellow shots: GUN coin / Breach confirm / ultimate confirm; spd_yellow-gated
      cyborgProjectileHit(proj, fighter, {armored:!!supArmoredProj})   // Cyborg: Sonic Resonance mark / missile conversion; weight when Cyborg is the target; cyborg-gated
      ravenProjectileHit(proj, fighter, {armored:!!supArmoredProj})   // Raven: orb / brick contact bookkeeping (hit flag, impact FX, ultimate confirm); raven-gated
      starfireProjectileHit(proj, fighter, {armored:!!supArmoredProj})   // Starfire: bolt / orb / burst contact → explosion, ultimate confirm; starfire-gated
      robinProjectileHit(proj, fighter, {armored:!!supArmoredProj})   // Robin: bomb contact → explosion; blast bookkeeping; robin-gated
      syndromeProjectileHit(proj, fighter, {armored:!!supArmoredProj})   // Syndrome: machine contact bookkeeping (Convergence, turret / Omnidroid confirms); syndrome-gated
      dseylProjectileHit(proj, fighter, {armored:!!supArmoredProj})   // Dseyl: machine contact bookkeeping (Convergence, turret / Omnidroid confirms); syndrome-gated
      frozoneProjectileHit(proj, fighter, {armored:!!supArmoredProj})   // Frozone: Lance / Black Ice contact → Chill (clean only), thaw; frozone-gated
      enochProjectileHit(proj, fighter, {armored:!!supArmoredProj})   // Enoch: blast / orb / hail contact → clean flag + meter; enoch-gated
      megumiProjectileHit(proj, fighter, {armored:!!supArmoredProj})   // Megumi: summon contact bookkeeping (route confirm, Toad pull, Totality confirm); megumi-gated
      zoroProjectileHit(proj, fighter)   // Roronoa Zoro Spirit on projectile hits (zoro-gated)
      buggyProjectileHit(proj, fighter)  // Buggy the Clown: +4 Chop per thrown knife (buggy-gated)
      sanjiProjectileHit(proj, fighter)  // Sanji: volleyed plate = a kick (+4 Heat, burn when lit) (sanji-gated)

      // MAHORAGA ADAPTATION — projectiles adapt per-move too (keyed by proj.name), same ladder + growth.
      if (fighter._mahoragaActive) dmg = tickMahoragaAdapt(fighter, { name: proj.name, unblockable: proj.unblockable }, "projectile", dmg)
      applyScaledDamage(fighter, dmg, { source: "projectile", attacker: proj.owner, move: proj.name })
      kevinDebris(proj)
      benAlienContact(proj.owner, fighter, { proj, blocked: !!fighter.isBlocking, dealDamage: applyScaledDamage, comboScale: getComboScale })   // READY Omnitrix form contact (Heatblast Heat / Scorch / Flashpoint / ult capture); no-op otherwise   // attacker+move → Brutality killing-blow-move stamp (projectile specials key off proj.name, not the owner's stale currentMove)
      benAlienStruck(fighter, { kind: "projectile", proj, attacker: proj.owner, blocked: !!fighter.isBlocking })   // READY form "struck by" log (Brainstorm Pattern Read); no-op otherwise
      trackSkillHunterUnlock(fighter, proj.owner, proj.name, fighter.isBlocking)   // Skill Hunter: a distinct opponent PROJECTILE landing on Chrollo also counts
      trackBanditEchoMark(fighter, proj.owner, proj, fighter.isBlocking, true)   // Bandit's Echo: any opponent PROJECTILE connect marks it (special-tier; independent of Skill Hunter)

      // Lingering damage-over-time (e.g. Naruto Rasenshuriken wind-chip). Only on a
      // clean (non-blocked) connect, and only if the hit didn't already KO. Ticked in
      // game.updateMiscTimers. `delay` starts one interval out so the first tick lands
      // after the initial hit, not on the same frame.
      if (!fighter.isBlocking && proj.dot && (fighter.health || 0) > 0) {
        const iv = Math.max(1, proj.dot.interval | 0)
        fighter._dot = { ticks: proj.dot.ticks | 0, interval: iv, dmg: proj.dot.dmg | 0, delay: iv }
      }

      // GENERIC PROJECTILE-CONNECT FLAG (Saiki's projectile rekka): a projectile carrying a `hitFlag`
      // string sets that named flag TRUE on its owner when it lands a CLEAN hit (not a block). This lets
      // a projectile-based cancel-chain gate its continue on the bolt actually connecting — the same
      // "cancel-on-hit, block/whiff ends the string" rule the melee rekkas use via _cmdHitLanded.
      if (!fighter.isBlocking && proj.hitFlag && proj.owner) proj.owner[proj.hitFlag] = true

      // ITACHI CROW CLONE (one-shot): a projectile carrying `onHitBlind` stamps the `obscured` blind debuff on a
      // cleanly-hit target — crows scatter into their eyes. game.js drawCrowBlindOverlay makes it visible.
      if (!fighter.isBlocking && proj.onHitBlind && (fighter.health || 0) > 0) { fighter.obscured = true; fighter.obscuredTimer = Math.max(fighter.obscuredTimer || 0, 90) }
      // GREEN ARROW trick-arrow on-hit status (gated on proj._gaArrow kind; only GA arrows set it).
      if (!fighter.isBlocking && proj._gaArrow === "ice" && (fighter.health || 0) > 0) { fighter._supFrozen = 42; fighter._supFrozenMax = 42; fighter.hitstun = Math.max(fighter.hitstun || 0, 42); fighter.vx = 0; fighter._timeSlowTimer = Math.max(fighter._timeSlowTimer || 0, 150); if (proj.owner) proj.owner._gaIceHookHit = fighter }   // LASTING ICE SLOW: 2.5s of half movement + sluggish attacks after the freeze
      if (!fighter.isBlocking && proj._gaArrow === "emp" && (fighter.health || 0) > 0) { fighter._gaDisabled = 180; if (proj.owner) proj.owner._gaEmpHit = fighter }
      if (!fighter.isBlocking && proj._gaArrow === "net" && (fighter.health || 0) > 0) { fighter._gaNetted = 90; if (fighter._flightCtl || fighter._flightActive) { try { _gaForceGround(fighter, 72) } catch (_) {} } if (proj.owner) proj.owner._gaNetHit = fighter }
      if (!fighter.isBlocking && proj._gaArrow === "flash" && (fighter.health || 0) > 0) { fighter.hitstun = Math.max(fighter.hitstun || 0, 30); fighter._gaFlash = 18 }

      if (fighter.health <= 0) {
        try { sound?.play?.(SFX?.KO) } catch (_) {}
      }

      if (Array.isArray(hitEffects)) {
        hitEffects.push(Object.assign(poolAcquire("spark"), {
          x: proj.x,
          y: proj.y,
          timer: 14,
          maxTimer: 14,
          category: "special",
          color: proj.color || "#ffd166",
          lines: 10,
          radius: 24,
          damage: Math.floor(dmg),
          // Telemetry tags (additive — read by the AI-vs-AI spectator log; no balance impact).
          moveName: proj.name || "projectile",
          attackerSide: proj.ownerId || proj.owner?.side || null,
          blocked: !!fighter.isBlocking
        }))
      }

      // NOTE: the floating damage NUMBER is spawned from the hit-SPARK above by game.js
      // spawnDamageNumber() (single authoritative producer). The direct push that used to live here
      // double-rendered every projectile connect; removed. The spark carries `damage`, so the
      // number still appears exactly once (tier-styled + combo-offset in spawnDamageNumber).

      // IMPACT-ON-CONNECT FX (e.g. Vegeta SSJ Final Flash's explosion sheet): a projectile carrying
      // an `impact` spawns a pure-visual sprite at the hit point ONLY when it actually connects (not
      // at cast, not on a block-negate). Pushed as a visualOnly projectile so it decays via lifetime
      // and never re-collides. Appended past the current index → not revisited by this backward loop.
      if (proj.impact && !fighter.isBlocking) {
        projectiles.push({
          x: proj.x, y: proj.y, vx: 0, vy: 0, visualOnly: true,
          lifetime: proj.impact.lifetime || 40, name: (proj.name || "proj") + "_impact",
          sheet: proj.impact.sheet, spriteFrames: proj.impact.frames,
          spriteW: proj.impact.w, spriteH: proj.impact.h,
          spriteSpeed: proj.impact.speed || 2, spriteScale: proj.impact.scale || 1
        })
      }

      // A boomerang (Killua yo-yo) RETRACTS on contact instead of despawning: mark it returning
      // (updateProjectiles homes it back to the owner) and stop it colliding. Ordinary projectiles
      // are consumed on hit as before.
      if (proj.boomerang) { proj.returning = true; break }
      if (proj.persist) { proj._struck = true; break }   // lingering hazard (Hashirama tree): hit once, keep standing for its lifetime
      // SCOPED MULTI-TARGET PIERCE (Iron Man 2 4* repulsor): pass THROUGH — record this target so it can't be
      // re-hit, keep flying (no despawn), and check the remaining fighters this frame. Only piercesMulti opts in.
      if (proj.piercesMulti) { (proj._pierceHits ||= []).push(fighter.side); continue }
      projectiles.splice(i, 1)
      break
    }
  }
}
