// harness/naruto3d.test.mjs — NARUTO 3D (naruto3d): 3-D-model-rendered fighter on the REAL game loop.
//   node harness/naruto3d.test.mjs        Keyboard: a/d move, w jump, s down, j Light, k Heavy, l Special, u Ultimate, i Up-Attack, ; block
import fs from 'node:fs'
import { chromium } from 'playwright'
import { serve } from './ben10_test_utils.mjs'
const SHOTS = 'docs/naruto3d/screenshots'; fs.mkdirSync(SHOTS, { recursive: true })
let PASS = 0, FAIL = 0
const check = (n, c, d = '') => { (c ? PASS++ : FAIL++); console.log(`  ${c ? '✅' : '❌'} ${n}${d !== '' ? `  — ${typeof d === 'string' ? d : JSON.stringify(d)}` : ''}`) }
const server = await serve()
const browser = await chromium.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required'] })
const errors = [], failedReq = []
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
page.on('pageerror', e => errors.push(e.message))
page.on('requestfailed', r => failedReq.push(r.url()))
page.on('response', r => { if (r.status() >= 400 && /naruto3d/.test(r.url())) failedReq.push(r.status() + ' ' + r.url()) })
await page.addInitScript(() => { window.requestAnimationFrame = () => 0 })
await page.goto(`${server.base}/index.html?harness=1&p1=${process.env.P1 || 'naruto3d'}&p2=sasuke`, { waitUntil: 'load', timeout: 120000 })
await page.waitForFunction(() => !!window.__harness?.luffyTest && !!window.__harness?.ninjaTest, null, { timeout: 30000 })
await page.evaluate(() => { __harness.start({}); __harness.skipToBattle() })
const step = n => page.evaluate(n => __harness.luffyTest.step(n), n)
await step(2)
await page.waitForFunction(() => __harness.luffyTest.state('p1')?.ready && __harness.luffyTest.state('p2')?.ready, null, { timeout: 30000 })
for (let i = 0; i < 4; i++) { await step(5); await new Promise(r => setTimeout(r, 150)) }
const raw = (w = 'p1') => page.evaluate(w => { const f = __harness.ninjaTest.raw(w); return { key: f.rosterKey, hp: f.health, en: f.energy, x: f.x, y: f.y, w: f.w, h: f.h, att: !!f.attacking, move: f.currentMove || null, act: f.spriteHandler?.currentAction || f._lastAction || null, cast: f._spriteCastMove || null, form: f.currentForm, k: f._n3dKurama || 0, skin: f._skinAnim ? Object.keys(f._skinAnim).length : 0, dmg: f.damageMultiplier || 1, scale: f.spriteScale } }, w)
const shot = name => page.screenshot({ path: `${SHOTS}/${name}.png` })
const tap = async (keys, frames = 1) => { for (const k of [].concat(keys)) await page.keyboard.down(k); await step(frames); for (const k of [].concat(keys)) await page.keyboard.up(k) }
const settle = async (n = 90) => { for (let i = 0; i < n; i++) { await step(1); const s = await raw(); if (!s.att) break } await step(8) }
const place = (dx = 150) => page.evaluate(dx => { const T = __harness.ninjaTest, a = T.raw('p1'), z = T.raw('p2'); a.x = 600; z.x = 600 + dx; a.facing = 1; z.facing = -1; z.health = z.maxHealth; a.energy = a.maxEnergy; for (const f of [a, z]) { f.hitstun = 0; f.invulnTimer = 0; f.attackCooldown = 0 } z.aiDisabled = true }, dx)

console.log('\n── NARUTO 3D: boot ──')
let s = await raw()
check('p1 is naruto3d', s.key === 'naruto3d', s.key)
check('spriteScale from skins default (1.1)', Math.abs((s.scale || 0) - 1.1) < 1e-6, s.scale)
await place(); await step(10); await shot('01_idle')
const sheetsOk = await page.evaluate(() => { const f = __harness.ninjaTest.raw('p1'); return Object.values(f.animationData).every(a => !!a.sheet) })
check('every animation has a sheet', sheetsOk)

console.log('\n── normals ──')
for (const [name, keys] of [['light', 'j'], ['heavy', 'k'], ['up', 'i']]) {
  await place(110); const hp0 = (await raw('p2')).hp
  await tap(keys); await step(6); if (name === 'heavy') await shot('02_heavy')
  await settle(); const hp1 = (await raw('p2')).hp
  check(`${name} lands (p2 hp ${hp0}→${hp1})`, hp1 < hp0)
}
console.log('\n── special (Rasengan) ──')
await place(160); { const en0 = (await raw()).en; await tap('l'); await step(2); const r = await raw(); check('Rasengan special fires through the base Naruto kit', r.move === 'rasengan' && r.cast === 'rasengan_cast' && r.en < en0, { move: r.move, cast: r.cast }); await step(6); await shot('03_rasengan'); await settle(120) }

console.log('\n── ultimate: Nine-Tails Link → Kurama ──')
await place(260); await step(5)
await page.evaluate(() => { const a = __harness.ninjaTest.raw('p1'); a.ultimateCooldown = 0; a.energy = a.maxEnergy })
await tap('u'); await step(4)
s = await raw()
check('entered Kurama form', s.form === 'n3d_kurama' && s.k > 0 && s.skin > 0, { form: s.form, k: s.k })
check('damage x1.6 while Kurama', Math.abs(s.dmg - 1.6) < 1e-6, s.dmg)
await step(20); await shot('04_kurama_roar'); await settle(60); await shot('05_kurama_idle')
await place(110); await page.evaluate(() => { const a = __harness.ninjaTest.raw('p1'); a._n3dKurama = Math.max(a._n3dKurama, 400) })
{ const hp0 = (await raw('p2')).hp; await tap('j'); await step(5); await shot('06_kurama_claw'); await settle(); const hp1 = (await raw('p2')).hp; check(`Kurama claw lands (p2 ${hp0}→${hp1})`, hp1 < hp0) }
await place(300); await page.evaluate(() => { const a = __harness.ninjaTest.raw('p1'); a.energy = a.maxEnergy; a._n3dBombCd = 0 })
{ const hp0 = (await raw('p2')).hp; await tap('l'); await step(16); await shot('07_bomb_charge'); await step(14); await shot('08_bomb_fire')
  for (let i = 0; i < 60; i++) { await step(1); if ((await raw('p2')).hp < hp0) break }
  const hp1 = (await raw('p2')).hp; check(`Tailed Beast Bomb hits (p2 ${hp0}→${hp1})`, hp1 < hp0) }
await page.evaluate(() => { __harness.ninjaTest.raw('p1')._n3dKurama = 3 }); await step(6)
s = await raw(); check('auto-reverts to Naruto', s.form === 'base' && s.k === 0 && s.dmg === 1, { form: s.form, dmg: s.dmg })
await settle(); await shot('09_reverted')

console.log('\n── movement ──')
await place(400); await page.keyboard.down('d'); await step(20); await shot('10_walk'); await page.keyboard.up('d'); await step(4)
await tap('w'); await step(8); await shot('11_jump'); await step(40)

check('no page errors', errors.length === 0, errors.slice(0, 3))
check('no failed naruto3d requests', failedReq.filter(u => /naruto3d/.test(u)).length === 0, failedReq.slice(0, 3))
console.log(`\nNARUTO 3D: ${PASS} pass / ${FAIL} fail`)
await browser.close(); server.close?.(); process.exit(FAIL ? 1 : 0)
