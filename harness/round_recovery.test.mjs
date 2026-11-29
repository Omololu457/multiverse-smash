import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { physics } from '../physics.js'
import { serve } from './ben10_test_utils.mjs'

const player = x => ({ rosterKey: 'goku', x, y: 400, w: 60, h: 100, vx: 0, vy: 0 })
for (const x of [physics.stageLeft, 1000, physics.stageWidth - 60]) {
  const bodies = Array.from({ length: 4 }, () => player(x))
  physics.resolveGroupCollisions(bodies)
  bodies.sort((a, b) => a.x - b.x)
  assert.ok(bodies[0].x >= physics.stageLeft && bodies[3].x + bodies[3].w <= physics.stageWidth)
  for (let i = 1; i < bodies.length; i++) {
    assert.ok(bodies[i].x - bodies[i - 1].x >= 59.75, `remaining overlap at ${x}`)
  }
}

const server = await serve()
let browser
try {
  browser = await chromium.launch()
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0 })
  await page.goto(server.base + '/index.html?harness=1&p1=goku&p2=yuji&seed=7')
  await page.waitForFunction(() => !!window.__harness, null, { polling: 25 })
  const recovery = await page.evaluate(() => {
    const h = __harness
    const step = frames => h.aiVsAi.step(frames)
    const keyboard = pressed => document.dispatchEvent(new KeyboardEvent(pressed ? 'keydown' : 'keyup', { key: 'w', bubbles: true }))
    const pad = {
      index: 0, id: 'DualSense Wireless Controller', connected: true, mapping: 'standard',
      axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
    }
    navigator.getGamepads = () => [pad]
    const padJump = pressed => { pad.buttons[0] = { pressed, value: pressed ? 1 : 0 } }

    return [keyboard, padJump].map((press, index) => {
      h.start()
      h.skipToBattle()
      h.setInputType(1, index === 0 ? 'keyboard' : 'controller')
      const a = h.gojoShinjukuTest.raw('p1'), b = h.gojoShinjukuTest.raw('p2')
      a.x = 800
      b.x = 1500
      step(8)
      press(true)
      step(95)
      const landed = a.onGround && a.jumpHeld

      a.hitstun = 12
      press(false)
      step(2)
      const released = !a.jumpHeld && a.hitstun > 0
      press(true)
      step(20)
      const jumped = a.hitstun === 0 && !a.onGround && a.vy < 0
      step(95)
      const noRepeat = a.onGround && a.jumpHeld
      press(false)
      step(2)
      return { landed, released, jumped, noRepeat }
    })
  })
  const expected = { landed: true, released: true, jumped: true, noRepeat: true }
  assert.deepEqual(recovery, [expected, expected], 'keyboard and pad recover the jump with a single re-press')

  // FFA has a bounded preload like standard matches. The cold roster includes
  // more than two slots and uses a non-starting form from each of two squads.
  let releaseImage
  const image = new Promise(resolve => { releaseImage = resolve })
  await page.route(/\/samurai_rangers\/earth_base_idle\.png(?:\?|$)/, async route => {
    await image
    await route.continue()
  })
  const duringPreload = await page.evaluate(() => {
    const h = __harness
    h.ffaStart(4, ['goku', 'yuji', 'samurai_rangers', 'dinothunder'], [], [], false)
    h.aiVsAi.step(h.ffaInfo().countdown)
    return { pending: !h.preloadReady(), countdown: h.ffaInfo().countdown }
  })
  releaseImage()
  assert.deepEqual(duringPreload, { pending: true, countdown: 1 })
  await page.waitForFunction(() => __harness.preloadReady(), null, { timeout: 30_000, polling: 25 })
  assert.equal(await page.evaluate(() => { __harness.aiVsAi.step(1); return __harness.ffaInfo().countdown }), 0)
  const failures = await page.evaluate(() => __harness.preloadFailures())
  assert.deepEqual(failures, [])
  assert.deepEqual(errors, [])
  console.log('Keyboard and pad jump recovery, four-body collision, and FFA preload passed.')
} finally {
  await browser?.close()
  server.close()
}
