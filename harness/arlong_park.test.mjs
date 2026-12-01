// harness/arlong_park.test.mjs — Arlong Park behind a real match (Luffy vs Arlong): fish-men + villagers react to who lands big hits, the sea cow, the cracking tower, the tower falls on the KO.
import { chromium } from "playwright"
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".png": "image/png", ".mp3": "audio/mpeg", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".ogg": "audio/ogg", ".wav": "audio/wav" }
const server = await new Promise(r => { const s = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split("?")[0]); const f = path.join(ROOT, u === "/" ? "/index.html" : u); fs.readFile(f, (e, d) => { if (e) { res.writeHead(404).end(); return } res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); res.end(d) }) }); s.listen(0, "127.0.0.1", () => r(s)) })
let pass = 0, fail = 0; const check = (n, c, e = "") => { console.log(`${c ? "✓" : "❌"} ${n}${e ? "  — " + e : ""}`); c ? pass++ : fail++ }
const browser = await chromium.launch({ headless: true, args: ["--autoplay-policy=no-user-gesture-required"] })
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
page.setDefaultTimeout(120000)   // screenshots of the busy layered stage can exceed 30s when the machine is loaded
const errors = []; page.on("pageerror", e => errors.push(String(e)))
const sleep = t => new Promise(r => setTimeout(r, t))
const STAGE = "Arlong Park", OUT = path.join(ROOT, "harness", "shots", "arlong_park"); fs.mkdirSync(OUT, { recursive: true })
try {
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?harness=1&p1=luffy&p2=arlong`, { waitUntil: "load" })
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
  const T = () => page.evaluate(async () => (await import("./stageLayers.js")).arlongState())
  const hold = (who, f) => page.evaluate(([who, src]) => { clearInterval(window.__h); const fn = eval(src); const H = window.__harness, q = H[who](); window.__h = setInterval(() => H.brutality.setHp(who, fn(q)), 5) }, [who, String(f)])
  const stop = () => page.evaluate(() => clearInterval(window.__h))
  await sleep(1500); await page.screenshot({ path: path.join(OUT, "park.png") })
  const a0 = await T()
  check("fish-men in the courtyard, villagers peeking over the wall", a0.fish >= 5 && a0.town >= 5, JSON.stringify({ fish: a0.fish, town: a0.town }))
  // the immersion rule: walk to both ends, the park never runs out
  await page.keyboard.down("KeyA"); await sleep(3500); await page.keyboard.up("KeyA"); await page.screenshot({ path: path.join(OUT, "edge_left.png") })
  await page.keyboard.down("KeyD"); await sleep(6000); await page.keyboard.up("KeyD"); await page.screenshot({ path: path.join(OUT, "edge_right.png") })
  await sleep(12000); const a1 = await T()
  check("the sea cow surfaces behind the wall", a1.cowRises >= 1, `cowRises ${a1.cowRises}`)
  { const b = await page.evaluate(() => window.__harness.p2().health); await hold("p2", new Function(`return () => ${b - 150}`)()) } await sleep(300); await stop()
  const a2 = await T()
  check("a hero (Luffy) lands a big hit: the villagers cheer, spray + tangerines fly", a2.cheersHero >= 1 && a2.fruit >= 1, JSON.stringify({ h: a2.cheersHero, fruit: a2.fruit, spray: a2.spray }))
  { const b = await page.evaluate(() => window.__harness.p1().health); await hold("p1", new Function(`return () => ${b - 150}`)()) } await sleep(300); await stop()
  const a3 = await T(); await page.screenshot({ path: path.join(OUT, "villain_hit.png") })
  check("a villain (Arlong) lands a big hit: the fish-men cheer", a3.cheersVillain >= 1, JSON.stringify({ v: a3.cheersVillain, shouting: a3.shouting }))
  await hold("p2", q => Math.round((q.maxHealth || q.maxHp || 1000) * 0.18)); await sleep(1500)
  const a4 = await T(); await page.screenshot({ path: path.join(OUT, "cracking.png") })
  check("a fighter close to losing: Arlong's tower cracks", a4.crack > 0.2, `crack ${a4.crack}`)
  await hold("p2", q => 0); await sleep(1200); await page.screenshot({ path: path.join(OUT, "topple.png") }); await sleep(2000)
  const a5 = await T(); await page.screenshot({ path: path.join(OUT, "fallen.png") }); await stop()
  check("the knockout: Arlong's tower topples into the lagoon", a5.fall === "sunk" && a5.fallen, JSON.stringify({ fall: a5.fall, fallen: a5.fallen }))
  check("no page errors", errors.length === 0, errors.slice(0, 2).join(" | "))
} catch (e) { check("run", false, String(e).slice(0, 300)) }
await browser.close(); server.close()
console.log(`arlong_park: ${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
