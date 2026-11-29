import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { serve } from './ben10_test_utils.mjs'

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
  const result = await page.evaluate(() => {
    const h = __harness, r = h.replay
    const pad = {
      index: 0, id: 'DualSense Wireless Controller', connected: true, mapping: 'standard',
      axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
    }
    navigator.getGamepads = () => [pad]
    const button = (i, pressed) => { pad.buttons[i] = { pressed, value: pressed ? 1 : 0 } }
    const step = n => h.aiVsAi.step(n)
    h.ffaStart(3, ['goku', 'yuji', 'naruto'])
    step(4)
    h.start({ stage: 'Planet Namek' })
    h.skipToBattle()
    h.setInputType(1, 'controller')
    h.ui.setJumpOnUp(1, false)
    step(8)
    const ground = h.p1().y
    button(12, true)
    step(8)
    const upOnly = h.p1().y
    button(12, false)
    step(14)
    button(0, true)
    step(35)
    const jump = h.p1().y
    button(0, false)
    step(75)
    const record = r.stopAndGet()
    const inputs = record.frames.map(frame => r.decode(frame.p1))

    // Change the local stage and pad preference. Keep the real pad connected
    // and held during playback to prove the replay ignores live pad buttons.
    h.start({ stage: 'Jujutsu High Courtyard' })
    h.ui.setJumpOnUp(1, true)
    button(0, true)
    const started = r.play(record)
    h.skipToBattle()
    step(130)
    return { ground, upOnly, jump, inputs, started, playback: r.playbackState() }
  })
  assert.equal(result.upOnly, result.ground)
  assert.ok(result.jump < result.ground - 30, JSON.stringify(result))
  assert.ok(result.inputs.some(input => input.recordedPad && !input.recordedJumpOnUp && input.up && !input.jump))
  assert.ok(result.inputs.some(input => input.recordedPad && input.jump && !input.up))
  assert.equal(result.started.ok, true)
  assert.equal(result.playback.desyncFrame, null)
  assert.equal(result.playback.checks, 3)
  assert.equal(result.playback.matched, 3)
  assert.deepEqual(errors, [])
  console.log('Controller Up and Jump record separately. Playback restored the stage and matched all three checkpoints.')
} finally {
  await browser?.close()
  server.close()
}
