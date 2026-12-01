// jesusBrawler.js — Jesus "DIVINE BRAWLER" (2026-11-30, owner: "add some god abilities for Jesus but make it more like a
// brawler fighter … you can just tell he's really powerful"). His Specials become CONTEXT moves: up close (the foe within
// JB.CLOSE px) each direction is a heavy hand-to-hand god move; at range the old projectile kit (lion / holy fire / roar …)
// stays exactly as it was.
//   close Special           DIVINE HAYMAKER     — one wind-up punch that sends them flying (wall-splat knockback)
//   close / mid → + Special  SEVENFOLD RUSH      — he surges in: six blessed jabs + a launching finisher
//   close ↓ + Special       EARTHSHAKER         — a stomp that cracks the stage: grounded foes bounce, airborne ones don't care
//   close ↑ + Special       HEAVEN'S UPPERCUT   — invulnerable rising uppercut, he rises with them
//   close ← + Special       JUDGMENT THROW      — unblockable command grab: lifts them overhead and slams them down behind him
//   close air Special       HAMMER OF HEAVEN    — dives fist-first; the landing shockwave hits around him
// Plus DIVINE BODY: his Heavy and Launcher carry super armor (characters.js), and every one of these lands with a big
// golden impact, a shake and a word. Simulation goes through abilities.js helpers passed in (no import cycle); deterministic
// (no Math.random). The FX list below is render-only.
import { registerCineScreen } from './cineRegistry.js'
import { camera } from './camera.js'

export const JB = {
  CLOSE: 150, MID: 330, CLOSE_Y: 140, AIR_Y: 720,
  haymaker: { cost: 20, AT: 10, CD: 34, DMG: 95, KX: 17, KY: -6, STUN: 34, CHIP: 0.25 },
  rush:     { cost: 30, CD: 44, STEP: 9, JABS: 6, EVERY: 4, FIRST: 6, JAB: 9, FIN: 45, FIN_AT: 34 },
  stomp:    { cost: 30, AT: 12, CD: 36, R: 270, DMG: 70, BOUNCE: -13 },
  uppercut: { cost: 25, AT: 4, CD: 30, DMG: 80, LAUNCH: -22, IFRAMES: 12, REACH: 120 },
  throw:    { cost: 30, AT: 6, CD: 52, REACH: 115, HOLD: 22, DMG: 110 },
  hammer:   { cost: 25, DIVE: 18, CD: 30, R: 200, DMG: 85 },
}
export const JB_FX = []                 // { kind, x, y, face, age, life, word } — render-only
const fx = (kind, x, y, face = 1, life = 22, word = '') => { JB_FX.push({ kind, x, y, face, age: 0, life, word }); if (JB_FX.length > 40) JB_FX.shift() }
const cx = o => o.x + (o.w || 60) / 2
const cy = o => o.y + (o.h || 100) / 2

// Close-range routing for executeJesusSpecial. Returns undefined when it doesn't apply (→ the old ranged kit runs).
export function castJesusBrawler(f, context, H) {
  const opp = H.getTargetResolver(context)(f)
  if (!opp || opp.eliminated) return undefined
  const dx = Math.abs(cx(opp) - cx(f)), dy = Math.abs(cy(opp) - cy(f)), grounded = !!(f.onGround ?? f.grounded)
  const dir = f._specialHeldDir || null
  if (!grounded) return dx <= JB.CLOSE + 60 && dy <= JB.AIR_Y ? hammer(f, opp, context, H) : undefined   // from above: a wider cone
  if (dy > JB.CLOSE_Y) return undefined
  if (dir === 'F' && dx <= JB.MID) return rush(f, opp, context, H)
  if (dx > JB.CLOSE) return undefined
  if (dir === 'U') return uppercut(f, opp, context, H)
  if (dir === 'D') return stomp(f, opp, context, H)
  if (dir === 'B') return judgment(f, opp, context, H)
  return haymaker(f, opp, context, H)
}

const face = (f, opp) => { const d = cx(opp) >= cx(f) ? 1 : -1; f.facing = d; return d }
const pose = (f, p, n) => { f._spriteCastMove = p; f._spriteCastTimer = n }
const hittable = o => o && !o.eliminated && !((o.invulnTimer || 0) > 0)
// one blow: blocked → chip + blockstun; clean → damage + stun + knockback. Returns true on a clean hit.
function strike(f, opp, H, dmg, { stun = 24, kx = 6, ky = -3, chip = 0.25, unblockable = false, move = 'jesus_brawler' } = {}) {
  if (!hittable(opp)) return false
  const d = cx(opp) >= cx(f) ? 1 : -1
  if (opp.isBlocking && !unblockable) { opp.blockstun = Math.max(opp.blockstun || 0, 18); opp.vx = d * 4; H.applyScaledDamage(opp, Math.floor(dmg * chip), { attacker: f, move, source: 'ability' }); return false }
  opp.isBlocking = false; opp.attacking = false; opp.currentAttack = null
  opp.hitstun = Math.max(opp.hitstun || 0, stun); opp.vx = d * kx; opp.vy = ky; opp.colorFlash = 12
  if (ky < 0) { opp.onGround = false; opp.grounded = false }
  H.applyScaledDamage(opp, dmg, { attacker: f, move, source: 'ability' })
  f.comboCounter = (f.comboCounter || 0) + 1; f.comboTimer = 90
  return true
}

function haymaker(f, opp, ctx, H) {
  const g = JB.haymaker; if (!H.spendEnergy(f, g.cost)) return false
  const d = face(f, opp); f.attackCooldown = H.getAttackDuration(g.CD, f); f.vx = 0; pose(f, 'heavy', g.CD)
  fx('charge', cx(f) + d * 20, cy(f), d, g.AT + 2)
  H.schedulePendingSpawn(g.AT, () => {
    const o = H.getTargetResolver(ctx)(f); if (!o) return
    const near = Math.abs(cx(o) - cx(f)) <= JB.CLOSE + 20 && Math.abs(cy(o) - cy(f)) <= JB.CLOSE_Y
    f.x += d * 14
    if (near && strike(f, o, H, g.DMG, { stun: g.STUN, kx: g.KX, ky: g.KY, chip: g.CHIP, move: 'divine_haymaker' })) { fx('impact', cx(o), cy(o), d, 26, 'SMITE!'); H.shakeCamera(ctx, 12, 14) }
    else fx('whoosh', cx(f) + d * 70, cy(f), d, 14)
  })
  return true
}

function rush(f, opp, ctx, H) {
  const g = JB.rush; if (!H.spendEnergy(f, g.cost)) return false
  const d = face(f, opp); f.attackCooldown = H.getAttackDuration(g.CD, f); pose(f, 'light', g.CD)
  for (let i = 1; i < g.FIRST + g.JABS * g.EVERY; i++) H.schedulePendingSpawn(i, () => {          // surge in, stay glued to them
    const o = H.getTargetResolver(ctx)(f); if (!o) return
    const gap = (cx(o) - cx(f)) * d; if (gap > 70) f.x += d * Math.min(g.STEP, gap - 70); f.vx = 0
  })
  for (let k = 0; k < g.JABS; k++) H.schedulePendingSpawn(g.FIRST + k * g.EVERY, () => {
    const o = H.getTargetResolver(ctx)(f); if (!o || Math.abs(cx(o) - cx(f)) > 130) return
    if (strike(f, o, H, g.JAB, { stun: 14, kx: 1, ky: 0, chip: 0.2, move: 'sevenfold_rush' })) { o.x += d * 2; fx('jab', cx(o) - d * 10, cy(o) - 16 + (k % 3) * 14, d, 10) }
    if (k % 2 === 0) H.shakeCamera(ctx, 2, 3)
  })
  H.schedulePendingSpawn(g.FIN_AT, () => {
    const o = H.getTargetResolver(ctx)(f); if (!o || Math.abs(cx(o) - cx(f)) > 140) return
    pose(f, 'up', 14)
    if (strike(f, o, H, g.FIN, { stun: 30, kx: 9, ky: -15, chip: 0.25, move: 'sevenfold_rush' })) { fx('impact', cx(o), cy(o), d, 24, 'SEVENFOLD!'); H.shakeCamera(ctx, 9, 10) }
  })
  return true
}

function stomp(f, opp, ctx, H) {
  const g = JB.stomp; if (!H.spendEnergy(f, g.cost)) return false
  const d = face(f, opp); f.attackCooldown = H.getAttackDuration(g.CD, f); f.vx = 0; pose(f, 'heavy', g.CD)
  H.schedulePendingSpawn(g.AT, () => {
    const fy = f.y + (f.h || 100)
    fx('quake', cx(f), fy, d, 30, 'EARTHSHAKER!'); H.shakeCamera(ctx, 14, 16)
    const o = H.getTargetResolver(ctx)(f); if (!o) return
    const grounded = !!(o.onGround ?? o.grounded)
    if (grounded && Math.abs(cx(o) - cx(f)) <= g.R) strike(f, o, H, g.DMG, { stun: 36, kx: 3, ky: g.BOUNCE, chip: 0.3, move: 'earthshaker' })
  })
  return true
}

function uppercut(f, opp, ctx, H) {
  const g = JB.uppercut; if (!H.spendEnergy(f, g.cost)) return false
  const d = face(f, opp); f.attackCooldown = H.getAttackDuration(g.CD, f); pose(f, 'up', g.CD)
  f.invulnTimer = Math.max(f.invulnTimer || 0, g.IFRAMES)
  H.schedulePendingSpawn(g.AT, () => {
    f.vy = -24; f.onGround = false; f.grounded = false; f.x += d * 10
    fx('pillar', cx(f) + d * 30, f.y + (f.h || 100), d, 22)
    const o = H.getTargetResolver(ctx)(f); if (!o) return
    if (Math.abs(cx(o) - cx(f)) <= g.REACH && Math.abs(cy(o) - cy(f)) <= JB.CLOSE_Y &&
      strike(f, o, H, g.DMG, { stun: 40, kx: 4, ky: g.LAUNCH, chip: 0.25, move: 'heavens_uppercut' })) { fx('impact', cx(o), cy(o) - 20, d, 24, "HEAVEN'S UPPERCUT!"); H.shakeCamera(ctx, 10, 12) }
  })
  return true
}

function judgment(f, opp, ctx, H) {
  const g = JB.throw; if (Math.abs(cx(opp) - cx(f)) > g.REACH) return undefined
  if (!H.spendEnergy(f, g.cost)) return false
  const d = face(f, opp); f.attackCooldown = H.getAttackDuration(g.CD, f); f.vx = 0; pose(f, 'heavy', g.CD)
  H.schedulePendingSpawn(g.AT, () => {
    const o = H.getTargetResolver(ctx)(f)
    if (!hittable(o) || Math.abs(cx(o) - cx(f)) > g.REACH + 80 || Math.abs(cy(o) - cy(f)) > JB.CLOSE_Y) { fx('whoosh', cx(f) + d * 50, cy(f), d, 12); return }   // in reach at the cast → he reaches out and takes them
    o._jbHeld = true; o.attacking = false; o.currentAttack = null; o.isBlocking = false
    fx('grip', cx(o), o.y + 10, d, g.HOLD, 'JUDGMENT')
    for (let i = 1; i <= g.HOLD; i++) H.schedulePendingSpawn(i, () => {                    // lifted overhead, arcing over him
      if (!o._jbHeld) return
      const k = i / g.HOLD, a = Math.PI * k
      o.hitstun = Math.max(o.hitstun || 0, 6); o.vx = 0; o.vy = 0; o.onGround = false; o.grounded = false
      o.x = cx(f) + d * Math.cos(a) * 60 - (o.w || 60) / 2
      o.y = f.y - Math.sin(a) * 90 - (o.h || 100) * 0.3
      pose(f, 'up', 4)
    })
    H.schedulePendingSpawn(g.HOLD + 1, () => {
      if (!o._jbHeld) return
      o._jbHeld = false
      o.y = f.y + (f.h || 100) - (o.h || 100); o.x = cx(f) - d * 70 - (o.w || 60) / 2
      strike(f, o, H, g.DMG, { stun: 44, kx: 6, ky: -6, unblockable: true, move: 'judgment_throw' })
      o.vx = -d * 6
      fx('quake', cx(o), o.y + (o.h || 100), -d, 26, 'JUDGMENT!'); H.shakeCamera(ctx, 16, 16)
      f.facing = -d
    })
  })
  return true
}

function hammer(f, opp, ctx, H) {
  const g = JB.hammer; if (!H.spendEnergy(f, g.cost)) return false
  const d = face(f, opp); f.attackCooldown = H.getAttackDuration(g.CD, f); pose(f, 'air', g.DIVE)
  let landed = false
  for (let i = 1; i <= g.DIVE + 20; i++) H.schedulePendingSpawn(i, () => {
    if (landed) return
    if (!(f.onGround ?? f.grounded)) { f.vy = 20; f.vx = d * 5; fx('trail', cx(f), cy(f), d, 8); return }
    landed = true; f.vx = 0
    fx('quake', cx(f), f.y + (f.h || 100), d, 28, 'HAMMER OF HEAVEN!'); H.shakeCamera(ctx, 13, 14)
    const o = H.getTargetResolver(ctx)(f)
    if (o && Math.abs(cx(o) - cx(f)) <= g.R && Math.abs((o.y + (o.h || 100)) - (f.y + (f.h || 100))) < 160) strike(f, o, H, g.DMG, { stun: 34, kx: 8, ky: -9, chip: 0.3, move: 'hammer_of_heaven' })
  })
  return true
}

export function clearJesusBrawler() { JB_FX.length = 0 }

// ── render (screen pass, world → screen like dnaScanFx) ───────────────────────────────────────────────────────────────
function W2S(wx, wy, W, H) {
  const z = camera.zoom || 1
  return { x: (wx - (camera.x || 0) - (camera.leadX || 0) + (camera.shakeX || 0)) * z + W / 2, y: (wy - (camera.y || 0) + (camera.shakeY || 0)) * z + H / 2, s: z }
}
function ring(c, x, y, r, col, w) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, Math.max(1, r), 0, Math.PI * 2); c.stroke() }
registerCineScreen('jesus_brawler', (c, cv) => {
  if (!JB_FX.length) return false
  const W = cv.width, H = cv.height
  for (let i = JB_FX.length - 1; i >= 0; i--) {
    const e = JB_FX[i], u = e.age / e.life, p = W2S(e.x, e.y, W, H), s = p.s * (W / 1280 > 1 ? W / 1280 : 1)
    c.globalAlpha = Math.max(0, 1 - u)
    if (e.kind === 'impact') {
      ring(c, p.x, p.y, (20 + u * 120) * s, '#fde68a', 8 * s * (1 - u) + 1); ring(c, p.x, p.y, (10 + u * 70) * s, '#ffffff', 4 * s)
      c.fillStyle = '#fff7d6'; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; c.fillRect(p.x + Math.cos(a) * (30 + u * 110) * s - 3, p.y + Math.sin(a) * (30 + u * 110) * s - 3, 7 * s, 7 * s) }
    } else if (e.kind === 'jab') { c.fillStyle = '#fde68a'; c.beginPath(); c.arc(p.x, p.y, (16 - u * 10) * s, 0, Math.PI * 2); c.fill(); ring(c, p.x, p.y, (18 + u * 26) * s, '#ffffff', 3 * s)
    } else if (e.kind === 'charge') { ring(c, p.x, p.y, (60 - u * 50) * s, '#fde68a', 4 * s); c.fillStyle = 'rgba(255,240,180,0.6)'; c.beginPath(); c.arc(p.x, p.y, 12 * s * u + 4, 0, Math.PI * 2); c.fill()
    } else if (e.kind === 'quake') {
      const w = (60 + u * 320) * s
      c.fillStyle = '#fde68a'; c.fillRect(p.x - w, p.y - 6 * s, w * 2, 6 * s)
      c.strokeStyle = '#78350f'; c.lineWidth = 3 * s
      for (let k = -5; k <= 5; k++) { if (!k) continue; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + k * 30 * s * (0.5 + u), p.y + Math.abs(k) * 2 * s); c.lineTo(p.x + k * 48 * s * (0.5 + u), p.y - 4 * s); c.stroke() }
      for (let k = 0; k < 14; k++) { const sd = k % 2 ? 1 : -1; c.fillStyle = k % 3 ? '#a16207' : '#fde68a'; c.fillRect(p.x + sd * (20 + k * 18) * s * (0.4 + u), p.y - (Math.sin((k / 14) * Math.PI) * 70 * (1 - u) + 10) * s, 8 * s, 8 * s) }
    } else if (e.kind === 'pillar') { c.fillStyle = 'rgba(254,243,199,0.75)'; c.fillRect(p.x - 26 * s * (1 - u), p.y - 420 * s, 52 * s * (1 - u), 420 * s)
    } else if (e.kind === 'grip') { ring(c, p.x, p.y, (24 + Math.sin(e.age / 2) * 4) * s, '#fde68a', 5 * s)
    } else if (e.kind === 'trail') { c.fillStyle = '#fde68a'; c.fillRect(p.x - 8 * s, p.y - 8 * s, 16 * s, 16 * s)
    } else if (e.kind === 'whoosh') { c.strokeStyle = '#ffffff'; c.lineWidth = 3 * s; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(p.x - e.face * 50 * s, p.y + (k - 1) * 14 * s); c.lineTo(p.x + e.face * (10 + u * 30) * s, p.y + (k - 1) * 14 * s); c.stroke() } }
    if (e.word && u < 0.85) {
      c.globalAlpha = Math.min(1, (1 - u) * 1.6); c.textAlign = 'center'; c.font = `900 ${Math.round(22 * s)}px "Arial Black", Impact, sans-serif`
      c.lineWidth = 5 * s; c.strokeStyle = '#3b1d00'; c.strokeText(e.word, p.x, p.y - (70 + u * 30) * s); c.fillStyle = '#fde68a'; c.fillText(e.word, p.x, p.y - (70 + u * 30) * s)
    }
    c.globalAlpha = 1
    if (++e.age >= e.life) JB_FX.splice(i, 1)
  }
  return false
})
