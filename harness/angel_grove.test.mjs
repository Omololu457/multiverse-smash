// harness/angel_grove.test.mjs — Angel Grove behind a real match (Pink Ranger vs SPD Red): Megazords vs giant monsters downtown, the Falconzord, Rangers vs Krybots, civilians, stray blasts, the finisher.
import { chromium } from "playwright"
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".png": "image/png", ".mp3": "audio/mpeg", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".ogg": "audio/ogg", ".wav": "audio/wav" }
const server = await new Promise(r => { const s = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split("?")[0]); const f = path.join(ROOT, u === "/" ? "/index.html" : u); fs.readFile(f, (e, d) => { if (e) { res.writeHead(404).end(); return } res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); res.end(d) }) }); s.listen(0, "127.0.0.1", () => r(s)) })
let pass = 0, fail = 0; const check = (n, c, e = "") => { console.log(`${c ? "✓" : "❌"} ${n}${e ? "  — " + e : ""}`); c ? pass++ : fail++ }
const browser = await chromium.launch({ headless: true, args: ["--autoplay-policy=no-user-gesture-required"] })
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
const errors = []; page.on("pageerror", e => errors.push(String(e)))
const sleep = t => new Promise(r => setTimeout(r, t))
const STAGE = "Angel Grove", OUT = path.join(ROOT, "harness", "shots", "angel_grove"); fs.mkdirSync(OUT, { recursive: true })
try {
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?harness=1&p1=mmpr_pink&p2=spd_red`, { waitUntil: "load" })
  await page.waitForFunction(() => !!window.__harness?.boot, null, { timeout: 30000 })
  await page.mouse.click(640, 360)
  await page.evaluate(n => window.__harness.selectStageByName(n), STAGE)
  await page.evaluate(() => window.__harness.start())
  const idx0 = await page.evaluate(n => window.__harness.selectStageByName("__none__").have.indexOf(n), STAGE)
  await page.evaluate(i => window.__harness.showMenu("SELECT_STAGE", i), idx0); await sleep(300)
  // the stage grid adapts its columns / card size to the number of stages, so ask the game where the card is
  const { cx, cy } = await page.evaluate(i => { const r = window.__harness.ui.currentHoverRects()[i], cv = document.querySelector("canvas"), b = cv.getBoundingClientRect()
    return { cx: b.left + (r.x + r.w / 2) * b.width / cv.width, cy: b.top + (r.y + r.h / 2) * b.height / cv.height } }, idx0)
  await page.mouse.move(cx, cy); await sleep(150); await page.mouse.click(cx, cy); await sleep(2500)
  await page.evaluate(() => window.__harness.skipToBattle()); await sleep(4000)
  const T = () => page.evaluate(async () => (await import("./stageLayers.js")).angelGroveState())
  const hold = (who, f) => page.evaluate(([who, src]) => { clearInterval(window.__h); const fn = eval(src); const H = window.__harness, q = H[who](); window.__h = setInterval(() => H.brutality.setHp(who, fn(q)), 5) }, [who, String(f)])
  const stop = () => page.evaluate(() => clearInterval(window.__h))
  await sleep(2500); const a0 = await T(); await page.screenshot({ path: path.join(OUT, "street.png") })
  check("real sprites load: Thunder + Ninja Megazord, Falconzord, Krybots, Rangers", a0.sprites && a0.sprites.thunder && a0.sprites.ninja && a0.sprites.falcon && a0.sprites.krybot && a0.sprites.ready >= 6, JSON.stringify(a0.sprites))
  check("civilians running, Rangers fighting Krybots in the street", a0.civilians >= 6 && a0.fighting >= 3, JSON.stringify({ c: a0.civilians, f: a0.fighting }))
  await page.keyboard.down("KeyA"); await sleep(3500); await page.keyboard.up("KeyA"); await page.screenshot({ path: path.join(OUT, "edge_left.png") })
  await page.keyboard.down("KeyD"); await sleep(6000); await page.keyboard.up("KeyD"); await page.screenshot({ path: path.join(OUT, "edge_right.png") })
  await sleep(17000)
  // The background battle runs on game frames; under machine load 17s of wall-clock can be far fewer frames.
  // Keep polling (up to 90s more) until the scripted beats have had time to happen — same assertions below.
  { const ok = a => a.zordHits >= 4 && a.zordHurt >= 1 && a.monstersDown >= 1 && a.grows >= 1 && a.falconRuns >= 1 && a.falconShots >= 1 && a.krybotsDown >= 2 && a.rangerHits >= 1
    for (let t = 0; t < 180 && !ok(await T()); t++) await sleep(500) }
  const a1 = await T(); await page.screenshot({ path: path.join(OUT, "battle.png") })
  check("the Megazords land hits on the giant monsters (and take some)", a1.zordHits >= 4 && a1.zordHurt >= 1, JSON.stringify({ h: a1.zordHits, hurt: a1.zordHurt }))
  check("a monster goes down and Rita makes the next one grow", a1.monstersDown >= 1 && a1.grows >= 1, JSON.stringify({ down: a1.monstersDown, grows: a1.grows, m: a1.monsters }))
  check("the Falconzord streaks over and fires", a1.falconRuns >= 1 && a1.falconShots >= 1, JSON.stringify({ runs: a1.falconRuns, shots: a1.falconShots }))
  check("Rangers knock Krybots apart (and take hits)", a1.krybotsDown >= 2 && a1.rangerHits >= 1, JSON.stringify({ k: a1.krybotsDown, r: a1.rangerHits }))
  { const b = await page.evaluate(() => window.__harness.p2().health); await hold("p2", new Function(`return () => ${b - 150}`)()) } await sleep(400); await stop()
  const a2 = await T(); await page.screenshot({ path: path.join(OUT, "stray.png") })
  check("a big hit: a stray blast hits the street, civilians knocked flat", a2.strays >= 1 && a2.knocked >= 1, JSON.stringify({ s: a2.strays, k: a2.knocked }))
  await hold("p2", q => Math.round((q.maxHealth || q.maxHp || 1000) * 0.18)); await sleep(1500)
  const a3 = await T(); await page.screenshot({ path: path.join(OUT, "rage.png") })
  check("a fighter close to losing: the monsters go berserk on the city", a3.rage, `rage ${a3.rage}`)
  await hold("p2", q => 0); await sleep(1300); await page.screenshot({ path: path.join(OUT, "finisher.png") }); await sleep(1500)
  const a4 = await T(); await page.screenshot({ path: path.join(OUT, "after.png") }); await stop()
  check("the knockout: Megazord finishers, the monsters explode", a4.final && a4.finishers >= 1 && a4.monsters.every(m => m.phase === "down" || m.phase === "gone"), JSON.stringify({ f: a4.final, m: a4.monsters }))
  check("no page errors", errors.length === 0, errors.slice(0, 2).join(" | "))
} catch (e) { check("run", false, String(e).slice(0, 300)) }
await browser.close(); server.close()
console.log(`angel_grove: ${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
