// Real keyboard inputs, frame-stepped through the standard and Free-for-All match paths.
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
  const tap = async key => {
    await page.keyboard.down(key)
    await page.evaluate(() => __harness.aiVsAi.step(2))
    await page.keyboard.up(key)
    await page.evaluate(() => __harness.aiVsAi.step(2))
  }

  for (const key of ['ben10', 'albedo']) {
    await page.goto(server.base + `/index.html?harness=1&p1=${key}&p2=yuji&seed=7`)
    await page.waitForFunction(() => !!window.__harness)
    await page.evaluate(() => {
      __harness.start({ p1Aliens: ['xlr8'] })
      __harness.skipToBattle()
      __harness.aiVsAi.step(8)
    })

    const human = await page.evaluate(() => __harness.p1())
    assert.equal(human.transformed, false, key)
    assert.equal(human.activeAlien, null, key)
    assert.equal(human.maxHealth, 2447, key)
    assert.equal(human.health, human.maxHealth, key)

    await tap('j')
    assert.equal(await page.evaluate(() => __harness.benCmd().attacking), true, key)
    await page.evaluate(() => __harness.aiVsAi.step(70))

    await tap('l')
    await page.evaluate(() => __harness.aiVsAi.step(10))
    assert.equal(await page.evaluate(() => __harness.benCmd().form), 'human', key)
    assert.ok(await page.evaluate(() => __harness.projectiles().some(p => p.name === 'ben_energy_shot')), key)
    await page.evaluate(() => __harness.aiVsAi.step(70))

    await tap('s')
    await tap('s')
    await tap('j')
    await page.evaluate(() => __harness.aiVsAi.step(44))
    const alien = await page.evaluate(() => __harness.p1())
    assert.equal(alien.activeAlien, 'xlr8', key)
    assert.equal(alien.maxHealth, human.maxHealth, key)
    console.log(`${key} starts human, fires Energy Shot, and transforms with shared HP.`)
  }

  await page.evaluate(() => __harness.ffaStart(4, ['ben10', 'albedo', 'goku', 'yuji']))
  const initial = await page.evaluate(() => __harness.ffaInfo().fighters.slice(0, 2))
  assert.deepEqual(initial.map(f => [f.key, f.activeAlien, f.maxHealth]), [['ben10', null, 2447], ['albedo', null, 2447]])
  await tap('l')
  await tap('4')
  await page.evaluate(() => __harness.aiVsAi.step(8))
  assert.equal(await page.evaluate(() => __harness.projectiles().filter(p => p.name === 'ben_energy_shot').length), 2)

  await page.evaluate(() => __harness.ffaStart(4, ['ben10', 'albedo', 'goku', 'yuji']))
  await page.evaluate(() => __harness.aiVsAi.step(35))

  for (const [down, light] of [['s', 'j'], ['ArrowDown', '1']]) {
    await tap(down)
    await tap(down)
    await tap(light)
  }
  await page.evaluate(() => __harness.aiVsAi.step(44))
  const after = await page.evaluate(() => __harness.ffaInfo().fighters.slice(0, 2))
  assert.deepEqual(after.map(f => [f.activeAlien, f.maxHealth]), [['swampfire', 2447], ['swampfire', 2447]])
  for (const special of ['l', '4']) {
    await tap(special)
    const spawned = await page.evaluate(() => {
      for (let n = 0; n < 19; n++) {
        __harness.aiVsAi.step(1)
        if (__harness.projectiles().some(p => /^sf_flame_\d+$/.test(p.name))) return true
      }
      return false
    })
    assert.equal(spawned, true, special)
    await page.evaluate(() => __harness.aiVsAi.step(40))
  }
  assert.deepEqual(errors, [])
  console.log('Both devices fire Energy Shot and Flame Jet in Free-for-All and keep the 2447 HP pool.')
} finally {
  await browser?.close()
  server.close()
}
