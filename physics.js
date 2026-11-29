/**
 * PHYSICS ENGINE — unified version
 * Movement, gravity, dash (ground + air), collision, knockback, bounds.
 *
 * BEN 10: This file auto-drives the Omnitrix so you DON'T need to edit game.js.
 *  - First frame a "ben10" fighter moves, setupBen10() runs automatically.
 *  - updateOmnitrix() ticks the transform cooldown every frame.
 *  - Pressing the "charge" button (default: C for P1, 8 for P2) cycles aliens.
 *
 * Triple jump: only TRIPLE_JUMP_CHARACTERS get a 3rd jump; Ben 10 speed aliens
 * carry their own maxJumps. Air ceiling raised for triple jumps / air combos.
 */

import { ogSpeedMult } from "./rosterParity.js"   // OG roster speed buff (2026-11-23)
import { setupBen10, updateOmnitrix } from "./fighters.js"
import { benReadyForm, benAlienPhasing } from "./ben10State.js"   // READY Omnitrix forms (lunge / glide / power commit); null for everyone else
import { effectiveFloorFor, getPlatforms } from "./platforms.js"   // Wood Release climbable terrain: highest standable surface under a fighter
import { zoroPhasing, zoroNoJump } from './zoroState.js'   // Roronoa Zoro dash-through + Shishi Sonson ↗ (zoro-gated)
import { sanjiPhasing, sanjiNoJump } from './sanjiState.js'   // Sanji: handstand / super pass-through + special jump lock (sanji-gated)
import { rangerWalkMul } from './rangers.js'   // Ranger framework: run after a ground blink (1 for everyone else)
import { arlongWalkMul, arlongDashMul } from './arlongState.js'   // Arlong: 4.4 px/f walk, ×1.25 in his water; foes slide 10% further back in it (arlong-gated, 1 for everyone else)
// ROSTER FEEL (2026-11-21, owner: "buff speed for everyone, not too much" + "give every character a back-dash"):
//  WALK_FEEL scales every fighter's ground walk (6 → 6.9 px/f for the common speed 84).
//  BACKDASH: double-tap AWAY retreats — a real, visible dash (not a blink) that covers ~2× the forward dash. The away
//  direction is read from the held input on the dash frame (replay / LAN-safe). Before this, double-tap away dashed
//  TOWARD the foe for everyone.
export const WALK_FEEL = 1.15
export const BACKDASH = Object.freeze({ frames: 18, speedMul: 1.4, cooldown: 40 })
import { elWalkVx, elFriction, elDashMul } from './elements.js'   // element patches (Enoch's ICE): slippery walk / friction / 20 % longer backdash — identity for anyone not on an ICE patch
import { dashParrWalkMul, dashParrPhasing } from './dashParrState.js'   // Dash Parr: Momentum speed tiers + pass-through (dash_parr-gated; 1 / false for everyone else)
import { ninjaPhasing } from './ninja.js'   // MSV1 streak / burrow / vanish pass-through (false for everyone else)
import { enochPhasing } from './enochState.js'   // Enoch: an ICE glide skates past the opponent (enoch-gated; false for everyone else)
import { invPhasing } from './invincibleState.js'   // Invincible: Zip / ≥ 70 % flight speed pass through the foe (invincible-gated; false for everyone else)
import { buggyWalkMul } from './buggyState.js'   // Buggy the Clown: Festival walks at 60% (buggy-gated, 1 for everyone else)
import { stepFlight, isFlying } from "./flight.js"   // FLIGHT MODULE (Homelander + future flyers): richer data-driven flyer, gated on fighter._flightCtl (no-op for everyone else, incl. the separate _flightActive Omni-Man/Superman system)

// Characters that get a third jump. Keyed by rosterKey / id / name (lowercase).
const TRIPLE_JUMP_CHARACTERS = new Set(["gojo", "sukuna"])

// Ride-vs-fall slack for a fighter resting on a platform: the "stick" branch keeps the fighter glued to a
// support within this many px, but RELEASES to gravity if the support has dropped further away (walked off
// an edge, or a platform receded below the feet) — so stepping off a pillar FALLS instead of teleporting to
// the distant ground. Kept ≥ the platform landTol (12) so a still-caught platform never flickers a release.
const PLATFORM_STICK_TOL = 16

export const physics = {
  gravity: 0.85,
  groundY: 520,
  friction: 0.72,
  airFriction: 0.88,
  // Combo momentum preservation (combo-flow Stage 4): the gentler ground friction used while a fighter
  // is mid-combo-string attacking, so inbound velocity CARRIES through the swing instead of braking to a
  // stop — combos read as one continuous forward motion. Closer to 1 = more glide. TUNE HERE.
  attackMomentumFriction: 0.90,
  maxFallSpeed: 22,
  stageWidth: 3200,
  stageLeft: 0,
  // Omni-Man FLIGHT (Stage 3): free 8-directional hover speed while _flightActive. Set NOTICEABLY
  // above his ground movement (walk clamps ≤9, dash ≈10) so Flight reads as genuinely quick — a
  // dash-tier airborne mover (Fix #5). This is a real movement VELOCITY (sets vx/vy directly), not an
  // animation-speed change. Gated on _flightActive → zero effect on any other fighter.
  flightSpeed: 13,

  moveFighter(fighter, keys = {}, controls = {}, camera = null) {
    if (!fighter) return
    // Release the consumed jump even if hitstop or a committed move blocks movement.
    const U = !!(keys[controls.jump] || keys[controls.up])
    if (!(keys._jumpDown ?? U)) fighter.jumpHeld = false
    if (fighter.hitstop > 0) return
    if ((fighter._benPinT || 0) > 0) fighter._benPinT--   // READY-form PIN (Alien X Gravity): no jump + ×0.5 walk while > 0; field-gated, self-clearing
    { const _sf = fighter._benShortFuse; if (_sf) { if (_sf.left > 0) _sf.left--; else if (_sf.imm > 1) _sf.imm--; else delete fighter._benShortFuse } }   // READY-form SHORT FUSE stamp (Water Hazard): 240f active → 360f immunity → gone; field-gated, self-clearing (plain data)
    // READY-form SLOW status (ADD_ALIEN.md; Arcticguana Frost Cloud): a ready form's tick stamps its OPPONENT with
    // `_benSlow = { ttl, k }` each frame it lasts (ttl lapses on its own here) → walk / run and dash / air dash ×k. Input polling
    // and the clock are untouched. Absent for everyone else → ×1 → byte-identical.
    const _benSlowK0 = (fighter._benSlow && fighter._benSlow.ttl > 0) ? (fighter._benSlow.ttl--, fighter._benSlow.k) : 1
    // READY-form WATER (ADD_ALIEN.md; Ripjaws STORM TIDE, benFlood.js): while a flood exists it stamps every fighter with
    // `_benWater = { ttl, depth, wb }` each frame (ttl lapses here). A NON-waterborne fighter WADING: walk / run ×0.9;
    // SUBMERGED: walk ×0.75 on the floor, ×0.8 swimming, Jump = a SWIM STROKE (no jump spent / refilled), no air dash or air
    // jump. Absent (no flood, or waterborne) → ×1 → byte-identical.
    const _benW = (fighter._benWater && fighter._benWater.ttl > 0) ? (fighter._benWater.ttl--, fighter._benWater) : null
    const _benSub = !!(_benW && !_benW.wb && _benW.depth === "submerged")
    const _benSlowK = _benSlowK0 * (!_benW || _benW.wb ? 1 : _benW.depth === "wading" ? 0.9 : _benSub ? (fighter.onGround ? 0.75 : 0.8) : 1)

    // ── BEN 10 OMNITRIX (self-driving setup) ──────────
    // Auto-setup on first frame from the player's chosen 5-alien loadout, then
    // tick the transform cooldown. The actual SWITCH input (charge + direction /
    // number keys) is handled in game.js, where the full input state is known.
    // Ben 10 and his clone Albedo (Ultimatrix) share the same transform device.
    if (fighter.rosterKey === "ben10" || fighter.rosterKey === "albedo") {
      if (!fighter.omnitrix) setupBen10(fighter, fighter.selectedAliens || undefined)
      updateOmnitrix(fighter)
    }

    if (fighter.rosterKey === 'luffy' && fighter.attacking &&
        fighter.currentAttack?.lf?.kind && fighter.currentAttack.lf.kind !== 'anchor') {
      fighter.vx = 0
      return // grounded paid cast / Snapback / landing recovery; gravity remains shared
    }

    // Bounded Swampfire connecting hold / lunge; numeric simulation state, never draw geometry.
    if (fighter._benVineHold?.frames > 0 && fighter.health > 0) {
      const h = fighter._benVineHold
      fighter.x += (h.destination - fighter.x) / h.frames
      fighter.x = clamp(fighter.x, this.stageLeft, this.stageWidth - (fighter.w || 60))
      fighter.vx = 0; fighter.vy = 0
      if (--h.frames <= 0) delete fighter._benVineHold
      return
    }
    // READY-form GLIDE (Heatblast Blaze Flight / Pyronite Meteor): the form's tick sets a per-frame velocity; position is
    // integrated here (stage-clamped, never above minY) and gravity is skipped while it holds. Gated on the field.
    if (fighter._benGlide && benReadyForm(fighter) && fighter.health > 0 && !(fighter.hitstun > 0)) {
      const g = fighter._benGlide
      fighter.x = clamp(fighter.x + (g.vx || 0), this.stageLeft, this.stageWidth - (fighter.w || 60))
      fighter.y = Math.max(g.minY ?? -Infinity, fighter.y + (g.vy || 0))
      const floor = (fighter.groundY != null ? fighter.groundY : this.groundY) - (fighter.h || 110)
      if (fighter.y > floor) fighter.y = floor
      fighter.vx = 0; fighter.vy = 0; fighter.onGround = false; fighter.grounded = false
      return
    }
    if (fighter._benLunge?.frames > 0 && benReadyForm(fighter) && !(fighter.hitstun > 0)) {
      fighter.x = clamp(fighter.x + fighter._benLunge.speed, this.stageLeft, this.stageWidth - (fighter.w || 60))
      fighter.vx = 0
      if (--fighter._benLunge.frames <= 0) delete fighter._benLunge
      return
    }

    if (fighter._benPowerCommit > 0 && benReadyForm(fighter)) {
      fighter.vx = 0
      return // paid cast/recovery: no walk, jump or charge cancel; gravity still updates separately
    }

    // ── INIT ─────────────────────────────────────────
    const rawSpeed = fighter.baseSpeed || fighter.speed || 9
    // MK-feel Stage 4a: real SPEED-TIER spread. The old `rawSpeed*0.09` gave only ~7.0–8.8 across the
    // 78–98 stat band (~18% spread). This maps the band linearly to a true 2× spread: 78→4.5, 98→9.5.
    // The clamp is KEPT (and widened to [4.5, 9.5]) — it is load-bearing, NOT cosmetic:
    //   • it preserves the intended endpoints for the 78–98 roster band (every in-band value is unchanged
    //     from the bare formula), AND
    //   • it protects the out-of-band cases the old [4,9] clamp caught — buff forms that SET fighter.speed
    //     to raw-scale values (Godspeed 120→cap 9.5, Gon-adult 40→floor 4.5 "lumber"), plus the low
    //     placeholders (Ben10 human 5, Morty 72) which would otherwise go negative / below-floor.
    const kevinSpeed = fighter.rosterKey === "kevin_levin" && fighter._kevin?.formUntil > 0 ? 1.12 : 1
    const speed = kevinSpeed * (fighter.rosterKey === "mr_incredible" && fighter._mrIncredible?.remaining > 0 ? (fighter.onGround ? 1.15 : 1.10) : 1) * ((["ben10", "albedo"].includes(fighter.rosterKey) && Number.isFinite(fighter._benWalkSpeed)) ? fighter._benWalkSpeed : clamp(4.5 + (rawSpeed - 78) / 20 * 5, 4.5, 9.5)) * ((fighter._timeSlowTimer > 0) ? 0.5 : 1) * _benSlowK * (fighter._sksSpeed || 1) * (fighter._invSpeed || 1) * (fighter._rickSpd || 1)   // ×_rickSpd: Rick / Rick Prime (characters.js) · ×_sksSpeed: MSV1-SUKUNA Ryomen Sukuna (Shinjuku) ×1.5 (1 for everyone else) · Mr. Incredible boost × (Ben 10 human walk | the speed-tier band) × Clockwork Time Ray × Ben-form slow (1 unless stamped)

    const defaults = {
      vx: 0, vy: 0,
      h: fighter.height || 80,
      w: fighter.width || 50,
      maxJumps: fighter.stats?.maxJumps || 2,
      jumpForce: -(fighter.stats?.jumpPower || 22),
      jumpCount: 0,
      jumpHeld: false,
      dashTimer: 0,
      dashCooldown: 0,
      airDashCount: 0,
      airDashing: false,
      airDashTimer: 0
    }
    for (const k in defaults) if (fighter[k] == null) fighter[k] = defaults[k]

    // ── TRIPLE JUMP ALLOWLIST ────────────────────────
    const _key = (fighter.rosterKey || fighter.id || fighter.name || "").toLowerCase()
    if (TRIPLE_JUMP_CHARACTERS.has(_key)) {
      fighter.maxJumps = Math.max(fighter.maxJumps || 0, 3)
    }

    // External forces
    if (Array.isArray(fighter.externalForces) && fighter.externalForces.length) {
      fighter.externalForces.forEach(f => {
        fighter.vx += f.x || 0
        fighter.vy += f.y || 0
      })
      fighter.externalForces = []
    }

    const L = !!keys[controls.left]
    const R = !!keys[controls.right]
    const D = !!keys[controls.down]   // Omni-Man flight: down = descend
    // Persistent crouch flag (telemetry only): true while holding Down, grounded, and stationary. Read
    // ONLY by the sprite resolver's gated crouch branch (renders a crouch strip if the char ships one —
    // a no-op for every char without an animationData.crouch). Cleared below when not crouching.
    fighter._crouching = !!(D && fighter.onGround && !L && !R && !fighter._flightActive)
    // Dash = double-tap A/D (game.js sets _dashTap; there is no dash KEY anymore).
    // Six Eyes Focus binding vow disables dashing.
    // Ben 10 Ghostfreak TERROR (a 2-frame lease on the VICTIM, refreshed by his form tick while it runs): no dash / run /
    // jump / double jump, walk ×0.6. Undefined for everyone else → unchanged.
    const _benTerror = fighter._benTerrorT > 0
    if (_benTerror) fighter._benTerrorT--
    // Ben 10 ROOT (Wildvine Snare Vine / ROOTED; a 2-frame lease on the VICTIM, re-stamped by the owner's form tick): no walk /
    // run / dash / jump — joins canMove below; guard, normals and specials are untouched. Undefined for everyone else → unchanged.
    const _benRoot = fighter._benRootT > 0
    if (_benRoot) fighter._benRootT--
    const dash = (!!keys[controls.dash] || !!fighter._dashTap) && !fighter.noDash && !_benTerror
    fighter._dashTap = false   // one-shot: consume the double-tap this frame

    if (fighter.dashCooldown > 0) fighter.dashCooldown--
    if (fighter.airDashTimer > 0 && --fighter.airDashTimer <= 0) { fighter.airDashing = false; fighter._dashDirIdx = null }

    const canMove = !(
      fighter.stun > 0 ||
      fighter.hitstun > 0 ||
      fighter.blockstun > 0 ||
      fighter.isGrabbed ||
      fighter._rooted ||          // opt-in root (e.g. Sasuke's lightning handseals) — defaults falsy → no effect
      _benRoot ||                 // Ben 10 ready-form ROOT lease (Wildvine) — undefined for everyone else → no effect
      fighter.isCharging ||       // UNIVERSAL: holding a charge = fully committed → no walk/jump/dash (every char)
      fighter._forcedDescent ||   // Omni-Man crashing out of the sky (Smart Atoms depleted) — no control
      (fighter._descentLandTimer > 0) ||   // …and the crash-landing recovery window — fully vulnerable
      fighter._tauntPlaying       // committed taunt = fully locked (Rick's channel-payoff)
    )

    const air = !fighter.onGround

    // ── FLIGHT MODULE (Homelander & future flyers) ───────────────────────────────
    // A richer, data-driven flyer (flight.js) that OWNS x AND y while airborne — velocity
    // with real acceleration/drag, 8-way air dashes, energy, pose selection. ENTIRELY separate
    // from the simple _flightActive snap-velocity system below (Omni-Man / Superman), and gated
    // on fighter._flightCtl + isFlying → a strict no-op for every fighter without a flight PROFILE,
    // so their movement stays byte-identical. flight.js clamps to the arena walls/floor/ceiling; we
    // still apply the camera clamp. Returns early: the generic X-integration/bounds below are skipped.
    if (fighter._flightCtl && isFlying(fighter) && canMove) {
      const baseFloor = fighter.groundY != null ? fighter.groundY : this.groundY
      const env = { floorY: baseFloor, ceilingY: -360, leftWall: this.stageLeft, rightWall: this.stageWidth }
      stepFlight(fighter, { left: L, right: R, up: U, down: D, dashEdge: dash, holdDown: D && !U, faceTarget: fighter._flightOpponentX }, env)
      fighter._flightInputX = (R ? 1 : 0) - (L ? 1 : 0)
      if (camera && !fighter.ignoreCameraBounds) this.clampToCamera(fighter, camera)
      return
    }

    // ── OMNI-MAN FLIGHT ──────────────────────────────
    // Toggleable movement MODE that REPLACES the jump: free 8-directional hover instead of a jump arc.
    // Sets velocities directly (gravity is skipped for him in applyGravity); x/y integrate below/there.
    if (fighter._flightActive && canMove) {
      const fs = this.flightSpeed
      if (L && !R)      { fighter.vx = -fs; fighter.facing = -1 }
      else if (R && !L) { fighter.vx =  fs; fighter.facing =  1 }
      else              { fighter.vx *= 0.65; if (Math.abs(fighter.vx) < 0.15) fighter.vx = 0 }   // hover-glide to a stop
      if (U && !D)      fighter.vy = -fs
      else if (D && !U) fighter.vy =  fs
      else            { fighter.vy *= 0.65; if (Math.abs(fighter.vy) < 0.15) fighter.vy = 0 }
      fighter.jumpHeld = !!U   // consume the jump key so disengaging doesn't insta-jump
    }
    // ── MOVEMENT ─────────────────────────────────────
    else if (canMove) {
      // `very_high` mobility = a DOUBLE air-dash. The mobility tag lives in traits (that's where every
      // character declares it); the older `fighter.stats?.mobility` read was always undefined (stats has
      // no mobility key), so this cap silently stayed 1 for EVERY "very_high" char — the double air-dash
      // was dead. Read traits first (stats kept as a defensive fallback). Realizes the intended double
      // air-dash for EVERY very_high char: zenitsu, shinobu, nezuko, killua, flash, maki, toji (+ Saitama).
      const mobility = fighter.omnitrix?.formState?.mobility ?? fighter.traits?.mobility ?? fighter.stats?.mobility   // READY Omnitrix form may set it (XLR8 = very_high, Killua's double air-dash)
      // BEN 10 GROUNDED status (ADD_ALIEN.md; Jetray Neuroshock): `_benGrounded = { ttl, air }` stamped on the OPPONENT each
      // frame it lasts → no air dash, no double jump, air drift ×air. Absent for everyone else → byte-identical.
      const _benGr = fighter._benGrounded && fighter._benGrounded.ttl > 0
      const maxAirDash = _benGr ? 0 : _benSub ? 0 : (mobility === "very_high") ? 2 : 1   // submerged in a STORM TIDE flood: no air dash

      if (air && dash && fighter.airDashCount < maxAirDash && fighter.dashCooldown <= 0) {
        const adSpd = (fighter.dashSpeed || 14) * 0.8 * _benSlowK0   // × Ben-form slow (1 unless stamped)
        // ICHIGO 8-WAY AERIAL DASH (traits.directionalDash): the air-dash follows the HELD direction
        // (up / down / diagonals), not just facing. Diagonals are length-normalized so a diagonal dash
        // isn't faster than a cardinal one. _dashDirIdx maps to the ichigo_dash_But_in_different_directions
        // strip (sprite.js pins that frame). Everyone else keeps the plain horizontal air-dash below.
        if (fighter.traits?.directionalDash) {
          const fwd = fighter.facing || 1   // capture BEFORE any change — facing stays toward the opponent
          let hx = (R ? 1 : 0) - (L ? 1 : 0)
          const hy = (D ? 1 : 0) - (U ? 1 : 0)
          if (hx === 0 && hy === 0) hx = fwd   // no direction held → dash forward
          const norm = (hx && hy) ? Math.SQRT1_2 : 1
          fighter.vx = hx * adSpd * norm       // world-space velocity; a back-dash retreats without turning
          fighter.vy = hy * adSpd * norm
          // strip order: 0 up · 1 down · 2 down-fwd · 3 up-fwd · 4 level-fwd · 5 back (relative to facing)
          fighter._dashDirIdx =
            (hx === 0 && hy < 0) ? 0 :
            (hx === 0 && hy > 0) ? 1 :
            (hy > 0 && hx === fwd) ? 2 :
            (hy < 0 && hx === fwd) ? 3 :
            (hx === -fwd) ? 5 : 4
        } else {
          const _awayAir = (fighter.facing || 1) === 1 ? (L && !R) : (R && !L)   // BACKDASH: holding away → air dash backward
          fighter.vx = (fighter.facing || 1) * adSpd * (_awayAir ? -1 : 1)
          fighter.vy = 0
        }
        fighter.airDashCount++
        fighter.airDashing = true
        fighter.airDashTimer = 10
        fighter.dashCooldown = 22
      }
      else if (!air && dash && fighter.dashCooldown <= 0) {
        fighter.dashTimer = fighter.dashDuration || 8
        fighter.dashCooldown = fighter.dashCooldownMax || 28
        fighter._backDash = (fighter.facing || 1) === 1 ? (L && !R) : (R && !L)   // BACKDASH: away still held on the dash frame
        if (fighter._backDash) { fighter.dashTimer = BACKDASH.frames; fighter.dashCooldown = Math.max(fighter.dashCooldown, BACKDASH.cooldown) }
        // Optional binding-vow effect: i-frames at dash start (set via fighter.dashInvuln).
        if (fighter.dashInvuln) fighter.invulnTimer = Math.max(fighter.invulnTimer || 0, fighter.dashDuration || 8)
      }

      if (!air && fighter.dashTimer > 0) {
        fighter.dashTimer--
        const dashSpeed = clamp((fighter.dashSpeed || 14) * 0.55, 8, 16) * ogSpeedMult(fighter) * arlongDashMul(fighter) * dashParrWalkMul(fighter) * elDashMul(fighter) * _benSlowK * (fighter._sksSpeed || 1) * (fighter._invSpeed || 1) * (fighter._rickSpd || 1)   // ×_sksSpeed: MSV1-SUKUNA ×1.5 · Arlong swim-dash ×1.25 (1 for everyone else) × Ben-form slow (1 unless stamped)
        fighter.vx = fighter._backDash ? -(fighter.facing || 1) * dashSpeed * BACKDASH.speedMul : (fighter.facing || 1) * dashSpeed
        fighter.vy = 0
        if (fighter.dashTimer <= 0) fighter._backDash = false
      } else if (!fighter.airDashing) {
        // FLASH TIME (Flash's ultimate): he moves too fast to stop on a dime. While active he ZIPS at a
        // raised top speed (past the normal clamp) and, on release, KEEPS his momentum and skids to a stop
        // over many frames (a much gentler ground friction) — the "overshoot / momentum imprecision on stop"
        // the design calls for. Gated on _flashTimeActive → zero effect on every other fighter / normal play.
        const flashTime = !!fighter._flashTimeActive
        const FT_ZIP = 14, FT_SKID_FRIC = 0.90
        // AMBER identity: slightly higher ground movement speed (skin modifier; see GHOSTFACE_SKIN_MODS).
        // (This engine ties facing to the walk direction, so the bonus applies to ground walk speed.)
        // SOLDIER BOY — Armed Mode slows ground movement by 10% (loadout weight). No-op for everyone else.
        const _sbArmedMul = (fighter._sbArmed ? 0.9 : 1) * ((fighter._benPinT || 0) > 0 ? 0.5 : 1) * buggyWalkMul(fighter) * arlongWalkMul(fighter, (L && !R) ? -1 : (R && !L) ? 1 : 0) * rangerWalkMul(fighter, (L && !R) ? -1 : (R && !L) ? 1 : 0) * dashParrWalkMul(fighter) * (_benTerror ? 0.6 : 1)
        const walkSpeed = (fighter._gfSkinMod?.fwdSpeedScale ? speed * fighter._gfSkinMod.fwdSpeedScale : speed) * _sbArmedMul * WALK_FEEL * ogSpeedMult(fighter)   // ROSTER FEEL (× OG roster speed buff, rosterParity.js): everyone walks 15% faster
        if (L && !R) {
          fighter.vx = flashTime ? -FT_ZIP : elWalkVx(fighter, -walkSpeed)
          fighter.facing = -1
        } else if (R && !L) {
          fighter.vx = flashTime ? FT_ZIP : elWalkVx(fighter, walkSpeed)
          fighter.facing = 1
        } else {
          // Combo momentum preservation (combo-flow Stage 4): while ATTACKING AND MOVING FORWARD (velocity
          // in the facing direction — "stepping into" the attack), use a GENTLER ground friction so the
          // inbound velocity carries through the swing — a forward combo reads as one continuous motion
          // instead of braking to a dead stop. Only FORWARD momentum is preserved: a retreating / back-input
          // attack (e.g. a Back+Light rekka opener) brakes normally, so it can't drift the attacker out of
          // its own range. A STANDING attack has vx≈0 → unchanged. Idle (not attacking) keeps the 0.72 brake.
          const steppingIn = fighter.attacking && (fighter.vx * (fighter.facing || 1)) > 0
          const fric = fighter.onGround
            ? (flashTime ? FT_SKID_FRIC : (steppingIn ? this.attackMomentumFriction : this.friction))
            : this.airFriction
          fighter.vx *= elFriction(fighter, fric)
          if (Math.abs(fighter.vx) < (flashTime ? 0.25 : 0.08)) fighter.vx = 0
        }
      }

      // Jump
      if (fighter.onGround) fighter.jumpCount = 0

      // Up and Jump share a key. If the player holds an ATTACK button while
      // grounded, treat Up as an UP-ATTACK (launcher) instead of a jump — this
      // keeps the launcher reachable. Combat reads onGround to start the up
      // attack, so we must NOT leave the ground in that case.
      const attackHeld = !!(keys[controls.light] || keys[controls.heavy])
      // LAUNCHER JUMP-CANCEL (MK-feel Stage 1b): a connected up-attack (launcher) is in its recovery
      // and no longer self-lifts the attacker. A deliberate jump press CANCELS that recovery and leaps
      // up to start the juggle — the follow-up is now a player input, not an automatic carry. Allow the
      // jump even while an attack button is held (the launcher already fired) so the cancel is reliable.
      const launcherJC = !!(fighter.attacking && fighter.currentAttack &&
                            fighter.currentAttack.launcher && fighter.currentAttack.hasHit)
      const suppressJumpForUpAttack = fighter.onGround && attackHeld && !launcherJC
      const canJump = fighter.canJump !== false && !((fighter._benPinT || 0) > 0) && fighter.jumpCount < fighter.maxJumps && !zoroNoJump(fighter) && !sanjiNoJump(fighter) && !_benTerror && !(_benGr && fighter.jumpCount >= 1) && !_benSub   // Ben 10 Grounded: first jump only · Roronoa Zoro: ↗ after a QCF completes Shishi Sonson

      // SUBMERGED (STORM TIDE, non-waterborne): Jump is a SWIM STROKE — +3 px/f up for 12f (applyGravity), spends no jump,
      // no double jump, refills nothing (landing refills as normal). canJump is false while submerged.
      if (_benSub && U && !fighter.jumpHeld) { fighter._benStrokeT = 12; fighter.jumpHeld = true; fighter.onGround = false; fighter.grounded = false }
      if (U && !fighter.jumpHeld && canJump && !suppressJumpForUpAttack) {
        if (launcherJC) {
          // Cancel the launcher's recovery into this pursuit jump.
          fighter.attacking     = false
          fighter.currentAttack = null
          fighter.currentMove   = null
          fighter.attackCooldown = 0
        }
        fighter.vy = fighter.jumpForce
        fighter.jumpCount++
        fighter.onGround = false
        fighter.isLaunched = true
        fighter.jumpHeld = true
        fighter.airHits = 0
      }
    } else {
      fighter.vx *= fighter.onGround ? elFriction(fighter, this.friction) : this.airFriction
      if (Math.abs(fighter.vx) < 0.08) fighter.vx = 0
    }

    // Apply X movement
    // BEN 10 MOVEMENT DRAG status (ADD_ALIEN.md; Terraspin Gale Drag): a ready Omnitrix form's tick stamps its OPPONENT with
    // `_benDrag = { x, ground, air, ttl, pvx }` while the status lasts (re-stamped each frame, ttl lapses on its own). Movement
    // AWAY from x is scaled (×ground on the ground, the same on airborne momentum) and airborne control that pushes further away
    // gets only ×air of its change. Input polling and the clock are untouched. Absent for everyone else → byte-identical.
    const _bgr = fighter._benGrounded
    const _grK = (_bgr && _bgr.ttl > 0) ? (_bgr.ttl--, (!fighter.onGround && !((fighter.hitstun || 0) > 0)) ? _bgr.air : 1) : 1   // Grounded: air drift ×air
    const _bd = fighter._benDrag
    if (_bd && _bd.ttl > 0) {
      _bd.ttl--
      const _awayDir = Math.sign((fighter.x + (fighter.w || 60) / 2) - _bd.x) || 0
      if (!fighter.onGround && _awayDir !== 0 && (fighter.vx - (_bd.pvx || 0)) * _awayDir > 0)
        fighter.vx = (_bd.pvx || 0) + (fighter.vx - (_bd.pvx || 0)) * _bd.air   // air control away from him: its change halved
      _bd.pvx = fighter.vx
      fighter.x += (_awayDir !== 0 && Math.sign(fighter.vx) === _awayDir) ? fighter.vx * _bd.ground : fighter.vx   // (one Ben form at a time: Gale Drag and Grounded never overlap)
    } else fighter.x += fighter.vx * _grK

    // ── STAGE / CAMERA BOUNDS ────────────────────────
    const stageW = this.stageWidth
    let boundL = this.stageLeft
    let boundR = stageW

    // GIANT-SUMMON HALF-ARENA CONFINEMENT (e.g. Sasuke's Susanoo): while active,
    // restrict THIS fighter to the half of the stage it activated in — a body that
    // size shouldn't roam the whole map. The anchor half is latched once on the
    // first frame (based on where the fighter stood at activation) so it never
    // teleports across. Opponent is untouched (flag is per-fighter). Cleared by the
    // ability on revert.
    if (fighter._susanooActive) {
      const mid = this.stageLeft + (stageW - this.stageLeft) * 0.5
      if (fighter._arenaHalfLock == null) {
        fighter._arenaHalfLock = (fighter.x + fighter.w / 2) < mid ? "left" : "right"
      }
      if (fighter._arenaHalfLock === "left") boundR = mid
      else boundL = mid
    }

    if (fighter.x < boundL) {
      fighter.x = boundL
      fighter.vx = Math.max(0, fighter.vx)
    }
    if (fighter.x + fighter.w > boundR) {
      fighter.x = boundR - fighter.w
      fighter.vx = Math.min(0, fighter.vx)
    }

    if (camera && !fighter.ignoreCameraBounds) {
      this.clampToCamera(fighter, camera)
    }
  },

  clampToCamera(fighter, camera) {
    const padding = 30
    const zoom = camera.zoom || 1
    // Online match: every device uses the SAME fixed arena width (game.js NET_ARENA) — a phone and a laptop
    // must clamp identically or the lockstep sims drift apart. null (offline) = the old window width.
    const viewW = (this.viewWidthOverride || (typeof window !== "undefined" ? window.innerWidth : 1280)) / zoom
    const camX = camera.x || 0

    const left = camX - viewW / 2 + padding
    const right = camX + viewW / 2 - fighter.w - padding

    if (fighter.x < left) {
      fighter.x = left
      fighter.vx = 0
    } else if (fighter.x > right) {
      fighter.x = right
      fighter.vx = 0
    }
  },

  applyGravity(fighter) {
    if (!fighter || fighter.hitstop > 0 || fighter.dashTimer > 0) return

    // SPIDER-MAN TRAVERSAL: while swinging (pendulum), zipping (straight pull) or ceiling-hanging, the
    // Spider-Man driver (abilities.updateSpidermanWebSwing / WebZip / Hang) OWNS position — skip gravity so
    // it isn't fought by the fall. All three fields are spiderman-only → no-op for every other fighter.
    if (fighter._swinging || fighter._zipT || fighter._hangT) return
    if (fighter._benGlide && fighter.transformed && !(fighter.hitstun > 0)) return   // READY-form glide owns y (physics.moveFighter); field-gated

    // FLIGHT MODULE: while airborne, flight.js already integrated y (in moveFighter) and clamped
    // to floor/ceiling — skip gravity entirely. Gated on _flightCtl → no-op for every other fighter.
    if (fighter._flightCtl && isFlying(fighter)) {
      fighter.onGround = false; fighter.grounded = false; fighter.isLaunched = false
      fighter._prevFeetY = fighter.y + fighter.h
      return
    }

    const baseFloor = fighter.groundY != null ? fighter.groundY : this.groundY

    // OMNI-MAN FLIGHT (Stage 3): while flying, NO gravity — integrate the flight-controlled vy directly
    // and clamp to the arena's vertical bounds (can't hover through the floor or past the ceiling). He
    // stays airborne (onGround false) even at floor level, so toggling off drops him cleanly. Platforms
    // don't apply to a free flyer → he clamps against the base ground only.
    if (fighter._flightActive) {
      fighter.y += fighter.vy || 0
      if (fighter.y + fighter.h > baseFloor) { fighter.y = baseFloor - fighter.h; if (fighter.vy > 0) fighter.vy = 0 }
      if (fighter.y < -360)                  { fighter.y = -360;                  if (fighter.vy < 0) fighter.vy = 0 }
      fighter.onGround = false; fighter.grounded = false; fighter.isLaunched = false
      fighter._prevFeetY = fighter.y + fighter.h
      return
    }

    // Ceiling cap — raised so triple jumps + air combos have headroom.
    if (fighter.y < -360) {
      fighter.y = -360
      fighter.vy = 0
    }

    // PLATFORM-AWARE FLOOR (Wood Release climbable terrain): the highest standable surface under the
    // fighter — the base ground, or any active one-way platform its feet are descending onto / resting on.
    // With no platforms active this returns baseFloor unchanged → identical to the old single-floor path.
    const floor = effectiveFloorFor(fighter, baseFloor)

    // STICK — a grounded, non-launched fighter rests on its floor. BUT if the support has dropped away
    // (walked off a platform edge, or the platform receded below the feet) release to gravity instead of
    // snapping down to the distant ground, so stepping off a pillar FALLS naturally.
    // ROSTER-SAFE: the release path is gated on there being ACTIVE platforms. With none (every normal match
    // that isn't using a Wood pillar), this is the ORIGINAL unconditional snap → byte-for-byte identical
    // ground collision for every other character; the new fall-off behavior only engages once a platform exists.
    if ((fighter.onGround || fighter.grounded) && fighter.vy >= 0 && !fighter.isLaunched) {
      const platformsActive = getPlatforms().length > 0
      if (!platformsActive || floor <= fighter.y + fighter.h + PLATFORM_STICK_TOL) {
        fighter.y = floor - fighter.h
        fighter.vy = 0
        fighter._prevFeetY = fighter.y + fighter.h
        return
      }
      fighter.onGround = false          // support gone → fall through to gravity below
      fighter.grounded = false
    }

    // JUGGLE GRAVITY (MK-feel Stage 1b): each air hit landed on a juggled opponent bumps their
    // juggleCount (combat.js), which RAMPS gravity here — every successive air hit drops the target
    // faster, so juggles self-terminate instead of floating forever. Reset to 0 on ground contact below.
    // SUBMERGED in a STORM TIDE flood (non-waterborne, benFlood.js): gravity becomes a slow sink (≤ 3 px/f; they still stand
    // on the floor) and a swim stroke rises 3 px/f for its 12f. Field-gated → byte-identical without a flood.
    const _benSubG = !!(fighter._benWater && fighter._benWater.ttl > 0 && !fighter._benWater.wb && fighter._benWater.depth === "submerged")
    if (!_benSubG && fighter._benStrokeT) delete fighter._benStrokeT
    if (_benSubG && (fighter._benStrokeT || 0) > 0) { fighter._benStrokeT--; fighter.vy = -3 }
    else if (_benSubG) fighter.vy = Math.min(fighter.vy + this.gravity * (1 + (fighter.juggleCount || 0) * 0.12), 3)
    else fighter.vy += this.gravity * (1 + (fighter.juggleCount || 0) * 0.12)
    if (fighter.vy > this.maxFallSpeed) fighter.vy = this.maxFallSpeed
    // Anchor Heel caps actual displacement as well as the saved velocity.
    if (fighter.rosterKey === 'luffy' && fighter.currentAttack?.lf?.kind === 'anchor') fighter.vy = Math.min(fighter.vy, 18)
    fighter.y += fighter.vy

    if (fighter.y + fighter.h >= floor) {
      fighter.y = floor - fighter.h
      fighter.vy = 0
      fighter.onGround = true
      fighter.grounded = true
      fighter.isLaunched = false
      fighter.jumpCount = 0
      fighter.airDashCount = 0
      fighter.juggleCount = 0        // landed → the juggle is over, gravity ramp resets
    } else {
      fighter.onGround = false
      fighter.grounded = false
    }
    fighter._prevFeetY = fighter.y + fighter.h
  },

  resolvePlayerCollision(p1, p2, group = false, damp = true) {
    if (!p1 || !p2) return
    if (sanjiPhasing(p1, p2)) return   // Sanji spinning THROUGH on his hands (handstand spin / Party Table Kick Course)
    if (zoroPhasing(p1, p2)) return   // Roronoa Zoro dashing THROUGH the opponent (Oni Giri / Shishi Sonson / Ashura)
    if (dashParrPhasing(p1, p2)) return   // Dash Parr passing THROUGH (Blur Dash cross-up / Laps / Sidestep / Panic Run / Incredi-Rush)
    if (ninjaPhasing(p1, p2)) return   // MSV1
    if (benAlienPhasing(p1, p2)) return   // READY Omnitrix form passing THROUGH (Megawhatt Live Wire cross-up); false for everyone else
    if (enochPhasing(p1, p2)) return   // Enoch skating PAST on an ICE glide (fire glides and everything else still collide)
    if (invPhasing(p1, p2)) return   // Invincible ZIPPING through / flying past at ≥ 70 % top speed

    const dx = (p1.x + p1.w / 2) - (p2.x + p2.w / 2)
    const minX = p1.w / 2 + p2.w / 2
    const dy = Math.abs((p1.y + p1.h / 2) - (p2.y + p2.h / 2))
    const minY = p1.h / 2 + p2.h / 2

    const overlap = minX - Math.abs(dx)
    if (!(overlap > (group ? 0.25 : 0) && dy < minY)) return false
    const dir = dx > 0 ? 1 : -1
    if (group) {
      const left = dir < 0 ? p1 : p2
      const right = dir < 0 ? p2 : p1
      const mid = (this.stageLeft + this.stageWidth) / 2
      const leftBound = left._susanooActive && left._arenaHalfLock === "right" ? mid : this.stageLeft
      const rightBound = right._susanooActive && right._arenaHalfLock === "left" ? mid : this.stageWidth
      const roomLeft = Math.max(0, left.x - leftBound)
      const roomRight = Math.max(0, rightBound - right.x - right.w)
      const pushLeft = Math.min(roomLeft, Math.max(overlap / 2, overlap - roomRight))
      const pushRight = Math.min(roomRight, overlap - pushLeft)
      if (pushLeft + pushRight === 0) return false
      left.x -= pushLeft
      right.x += pushRight
    } else {
      p1.x += (overlap / 2) * dir
      p2.x -= (overlap / 2) * dir
    }
    if (damp) {
      p1.vx *= 0.5
      p2.vx *= 0.5
    }
    return true
  },

  resolveGroupCollisions(fighters) {
    // Later pairs can overlap earlier pairs again. Keep the work bounded to 6 pairs
    // per pass and stop as soon as every movable pair is separated to subpixel precision.
    for (let pass = 0; pass < 24; pass++) {
      let moved = false
      for (let i = 0; i < fighters.length; i++) {
        for (let j = i + 1; j < fighters.length; j++) {
          if (this.resolvePlayerCollision(fighters[i], fighters[j], true, pass === 0)) moved = true
        }
      }
      if (!moved) return
    }
  },

  checkHit(a, b) {
    if (!a || !b) return false
    return a.x < b.x + b.w &&
           a.x + a.w > b.x &&
           a.y < b.y + b.h &&
           a.y + a.h > b.y
  },

  updateAttackBox(fighter) {
    if (!fighter) return
    if (!fighter.attackBox) fighter.attackBox = { x: 0, y: 0, w: 90, h: 40 }

    const w = fighter.attackBox.w || 90
    fighter.attackBox.x = fighter.facing === 1
      ? fighter.x + fighter.w
      : fighter.x - w
    fighter.attackBox.y = fighter.y + 20
  },

  viewWidthOverride: null,
  setStageBounds(left, right) {
    this.stageLeft = left || 0
    this.stageWidth = right || 3200
  },

  setGroundY(y) {
    this.groundY = y
  },

  launcherAttack(attacker, target, launchY = -28, selfLift = -16, opts = {}) {
    if (!attacker || !target) return

    // ── Launch the TARGET into the air for a juggle (Combo-room pass: RAISED launch height + LIVE archetypes) ──
    // History: a -17 floor for un-tuned launchers → then a single -26 floor for EVERY launcher (Stage 2a).
    // The -26 flat floor MASKED the per-archetype launchVy spread (Fast -11 / Balanced -12 / Heavy -13 /
    // Heavy-tank -14 were ALL less negative than -26, so every one got lifted to -26 — the roster launched
    // dead-flat, and the Maki/Toji "reference points" were identical in the air). This pass restores a live
    // spread AND raises everyone for real air-combo room: the floor drops to -30 (= the new Fast/lightest
    // tier & the un-tuned baseline), and per-char launchVy values are re-tuned MORE negative than the floor
    // (Fast -30 / Balanced -32 / Heavy & Heavy-tank -33) so they are HONORED exactly — heavier chars launch
    // visibly higher than lighter ones again. -33 is the roster max: it keeps the un-ramped apex clear of the
    // -360 arena ceiling (a -34 pop would kiss the cap), so super-heavies share the -33 top. JUGGLE GRAVITY
    // (Stage 1b) still ramps the fall each air hit, so the higher pops don't sail out of reach, and
    // maxAirHits=3 + fall-faster still cap the juggle.
    //
    // FLOOR = DEFAULT, NOT A HARD CLAMP (opts.exact): a launcher with an EXPLICITLY tuned launchVy
    // (combat.js passes opts.exact for those) is honored EXACTLY — the -30 floor is only the DEFAULT for
    // un-tuned launchers (which pass knockbackY, a generic hit value, NOT a real launch height). Honoring
    // exact tuning in BOTH directions lets a char launch LOWER than the baseline when their juggle route
    // needs it. Tobirama's air→down_air spike is the case that forced this: his down_air hitbox sits BELOW
    // him (y+30), so the spike only connects when he's ABOVE the opponent. His jump out-climbs a -26 pop
    // (→ he lands above → spike connects), but the -30 floor pop out-climbs HIM (→ he ends up below →
    // spike whiffs). A pure Math.min floor could only ever RAISE him, never restore his -26, so the floor
    // had to become a default that an explicit launchVy overrides.
    const LAUNCH_FLOOR = -30
    let targetLaunch = opts.exact ? (launchY ?? LAUNCH_FLOOR) : Math.min(launchY ?? LAUNCH_FLOOR, LAUNCH_FLOOR)
    // GIANT TARGET resist (Susanoo, Adult Gon — anyone with the universal `_canvasHeightFrac`
    // giant marker): a towering body is far harder to pop, so its launch velocity is halved. Their tall
    // hurtbox already makes the standard pop read wrong (a child-height hop on a giant); this scales the
    // vy "to their larger size" per the Up-Attack spec's giant note, shared across the whole roster.
    if (target._canvasHeightFrac) targetLaunch = Math.round(targetLaunch * 0.5)
    target.vy = targetLaunch
    target.onGround = false
    target.isLaunched = true
    target.jumpCount = 0

    // ── PLANTED GIANT attacker: do NOT self-pop ──
    // A giant/planted fighter (canJump === false, e.g. Adult Gon / a Susanoo mode) must stay grounded —
    // hopping a giant into the air on its own Up-Attack contradicts the planted-giant identity. It still
    // launches the ENEMY above; it just doesn't leave the floor itself (so there's no self-juggle it
    // can't follow up on anyway, since it can't jump). airHits still resets for any air hits it can land.
    const plantedGiant = !!attacker._canvasHeightFrac || attacker.canJump === false
    if (plantedGiant) {
      attacker.airHits = 0
      attacker.jumpHeld = true
      return
    }

    // ── The ATTACKER stays GROUNDED — NO auto-lift, NO auto-drift (MK-feel Stage 1b) ──
    // The launcher used to self-pop the attacker up WITH the target and drift them toward it,
    // auto-carrying them into the juggle with zero input. That automatic system-driven juggle is
    // GONE: the attacker keeps their feet on the floor. To convert, the player must JUMP-CANCEL the
    // launcher's recovery (a deliberate jump press — see moveFighter's jump block) and pursue with a
    // real air normal. selfLift / opts.exact selfVy are intentionally no longer applied to the attacker.
    // We STILL refresh jumps + reset the air-combo counter here so the jump-cancel + follow-up work.
    attacker.jumpCount   = 0        // refresh jumps so the jump-cancel / double-jump chase is available
    attacker.airHits     = 0        // reset air-combo counter for the follow-up
    attacker.airDashCount = 0
    // Latch the jump as "held" so a shared/held Up doesn't instantly auto-jump the frame the launcher
    // connects — the player must make a fresh, deliberate jump press to convert (the jump-cancel).
    attacker.jumpHeld = true
  },

  // AERIAL FOLLOW-UP in a juggle. Counts the hit toward the attacker's air-combo
  // limit (maxAirHits, default 3, shared roster-wide). UNDER the limit: re-loft the
  // target a touch (small negative vy) so they stay airborne and the string can
  // continue — returns true. AT/OVER the limit: do NOT re-loft; instead push the
  // target DOWNWARD so they fall out of the juggle faster ("fall faster after the
  // air-combo limit") — returns false. The hit still lands & deals damage (resolved
  // by the caller before this); this only governs the launch/float behavior.
  // The counter resets on landing (applyGravity) and on the next launcher opener.
  airCombo(attacker, target, launchY = -6) {
    if (!attacker || !target) return false
    attacker.airHits = attacker.airHits || 0
    attacker.maxAirHits = attacker.maxAirHits || 3

    if (attacker.airHits >= attacker.maxAirHits) {
      // Limit reached — knock them out of the air. Ensure a downward velocity so
      // gravity + this push drop them noticeably faster than a fresh re-loft would.
      target.vy = Math.max(target.vy || 0, 6)
      target.onGround = false
      target.isLaunched = true
      return false
    }

    target.vy = launchY
    target.onGround = false
    target.isLaunched = true
    attacker.airHits++
    return true
  },

  downAirSpike(attacker, target, force = 24) {
    if (!attacker || !target) return
    target.vy = force
    target.onGround = false
    target.isLaunched = true
  }
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}
