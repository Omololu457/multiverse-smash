import { isSamuraiTheme, samuraiThemeBody, samuraiThemeZord } from './samuraiThemes.js'
// ui.js
import { drawLayeredStageBack } from "./stageLayers.js"
import { dinoHudPortrait } from './dinoHud.js'   // MSV1-DINO Dino Thunder team-skin HUD portrait (render-only)
import { drawZoroHud } from './zoroFx.js'
import { drawSanjiHud, drawSanjiHeatFill } from './sanjiFx.js'   // Sanji — glass badge, warming Heat bar, Course pips (render-only)
import { noteSupermanEnergyPanel } from './supermanLaser.js'   // Superman Heat Vision laser bar (render-only)
import { drawSpdRedHud } from './spdRedFx.js'
import { drawNinjaHud } from './nsFx.js'   // MSV1 Ninja Power bar
import { drawNinjaStormHud } from './ninjaStormFx.js'   // MSv2 Vanish pips / stance tag / clone + Mode bars
import { drawHeatblastHud } from './heatblast.js'   // Heatblast — Heat gauge under the Omnitrix bar + Scorch pips (render-only)   // S.P.D. Red — gem-badged Delta bar + teleport pips + JUDGMENT meter (render-only)
import { drawArlongHud } from './arlongFx.js'   // Arlong — Tide badge + teeth counter + Kiribachi icon (render-only)
import { drawBuggyHud } from './buggyFx.js'   // Buggy the Clown — Chop badge + part pips (render-only)   // Roronoa Zoro — Going Merry Spirit badge (render-only)
// Shared UI rendering and menu layout helpers.
// HUD LAYOUT: Health bars → TOP of screen | Energy bars → BOTTOM of screen

import { drawCharacter } from "./fighters.js"
import { characters } from "./characters.js"
import { squadFormChar } from "./squadCore.js"   // squad forms (e.g. Thunder Megazord) carry their own portrait
import { isFullyUnlocked } from "./progression.js"
import { artistLineForCharacter, CREDITS } from "./credits.js"
import { isFileApiSupported, saveFileStatus } from "./account.js"
import { countShadowClones } from "./summons.js"
import { COMBO_BREAKER } from "./combat.js"   // universal combo-break resource — HUD pips read stocksPerRound
import { padGlyphs, padHelpRows, jumpOnUp } from "./input.js"   // Part 3 #26: connected-controller glyphs + rows generated from padLayout.js
import * as theme from "./theme.js"           // live-swappable UI theme (accents, particle palette, backdrops)
import { HERO_ART, heroArtImage, heroArtColor, spotlightKey, fighterUsage, isVillain } from "./heroArt.js"   // menu spotlight art + the player's main
import { juiceSettings } from "./juiceSettings.js"   // HIT FEEL (Phase B): gate the projectile trail on Hit Effects
import { elementFor, elementColor } from "./juice_elements.js"   // HIT FEEL (Phase D): element-tint the projectile trail
import { getSpriteSheets } from "./spritesheets.js"   // THEMED HUD: idle-sprite head-crop fallback portrait
import { hudBarPath, hudPlatePath, hudFramePanel, hudFrameOverlay, drawUniverseTile, universeDisplayName } from "./hudFrames.js"   // universe-shaped HUD frames (scroll / katana / talisman / morpher …; presentation-only)
import { fillThemedBar } from "./hudBars.js"             // every character's own life + energy bar (themed HUD; presentation-only)
import { fighterBio } from "./fighterBios.js"   // select-screen one-line bios (fills fighters with no bio / tagline)
import { STAGE_CARDS } from "./stageCards.js"   // stage-select card pictures (tools/stage_cards.mjs)
import { getHudAccent } from "./hud_theme.js"          // THEMED HUD: per-character accent colour (presentation-only)
import { getPortraitOverride } from "./portrait_overrides.js"   // THEMED HUD: manual portrait source/crop overrides
import { isBenDevice, benReadyForm } from "./ben10State.js"   // Controls box: Omnitrix transform hint for Ben (render-only)
import { drawBenBreathHud } from "./benFlood.js"   // Ripjaws STORM TIDE breath bar (render-only; shown only while a flood exists and breath < 100)
import { animeMeterRatio } from "./animeJuice.js"   // ANIME JUICE: displayed ultimate-meter fill (render-only)
import { getAlienPortrait } from "./alienPortraits.js"   // Ben 10 alien profile pictures: alien-select cards + Ben's HUD while transformed (render-only)

// Universe-specific in-UI energy resource names, keyed by characters.js traits.energyType.
// Display-only (HUD energy-bar label) — no mechanics/costs read from this. Rick keeps his explicit
// energyConfig.label; Ben/Albedo are relabeled OMNITRIX/ULTIMATRIX by the transform-device HUD block.
const ENERGY_TYPE_LABELS = {
  ki:               "Ki",                       // Dragon Ball (Goku, Vegeta, Goku Black, Piccolo, Frieza, Cell)
  chakra:           "Chakra",                   // Naruto (Naruto, Sasuke)
  sand:             "Sand",                      // Naruto (Gaara) — his gourd sand is the resource; fuels the sand throw/specials + Sabaku Taisou + Shukaku
  cursed_energy:    "Cursed Energy",            // Jujutsu Kaisen (Gojo, Sukuna)
  nen:              "Nen",                       // Hunter x Hunter (Gon, Killua, …) — "Nen" over "Aura": matches the energyType field + is the series' proper term
  bullshit_science: "Bullshit Science Energy",  // Rick & Morty (Rick) — mirrors his energyConfig.label; kept here as a fallback
  portal_tech:      "Portal Tech",              // Rick & Morty (Morty, Evil Morty, Rick Prime)
  spd_energy:       "SPD Energy",               // Power Rangers SPD
  symbol_power:     "Symbol Power",             // Power Rangers Samurai (Red Ranger) — Mojikara/kanji power; fuels Mega Mode + specials
  psi:              "Psi",                       // The Disastrous Life of Saiki K. (Saiki) — psychic power
  speed_force:      "Speed Force",               // DC (The Flash) — the Flash Time meter
  gadget:           "Gadgets",                    // DC (Batman) — utility-belt gadget meter (specials + Ultimate)
  smart_atoms:      "Smart Atoms",              // Invincible (Omni-Man) — Viltrumite power reserve; ONE shared pool fuels flight AND specials
  tech:             "Tech",                     // DC (Green Arrow) — the drone/trick-arrow meter
  solar_energy:     "Solar Energy",             // DC (Superman) — yellow-sun charge; ONE shared pool fuels flight + specials + modes + ultimate
  stamina:          "Stamina",                  // original roster (Omololu)
  omnitrix:         "Omnitrix",                 // Ben 10 (fallback; device HUD block overrides live)
  ultimatrix:       "Ultimatrix",               // Albedo (fallback; device HUD block overrides live)
  dread:            "Dread",                    // Horror (Ghostface) — the stalker's meter; fuels specials + Ultimate
  reiatsu:          "Reiatsu",                  // Bleach (Ichigo) — spiritual pressure; fuels Getsuga specials + Ultimate
  bloodlust:        "Bloodlust",                // Horror (Jason Voorhees) — the slasher's meter; builds through combat, fuels his lone Relentless Slash special
  karma:            "Karma",                    // Naruto/Boruto (Isshiki Otsutsuki) — Otsutsuki dimensional power; fuels Sukunahikona/Daikokuten/Gokashin specials + ultimate
  particle:         "Particle",                 // Naruto (Onoki) — Kekkei Tota Dust Release / Particle Style; ONE shared pool fuels flight + Dust-Release specials + golem ultimate
  kira:             "Kira",                      // Death Note (Light Yagami) — the Kira meter; fuels his Ryuk/L call-ins, notebook specials + both ultimates
  deduction:        "Deduction",                // Death Note (L "Ryuuzaki") — the detective's meter; fuels his capoeira/call-in special kit
  web_fluid:        "Web Fluid",                // Marvel (Spider-Man) — his web-shooter reserve; fuels Web Impact/Web Throw specials + the cinematic Ultimate
  nuclear_charge:   "Nuclear Charge",           // Marvel (Soldier Boy) — Compound V reserve; passive 3/s + builds in combat; every special spends it, the Nuclear Burst ult needs the full meter
  repulsor:         "Repulsor",                 // Marvel (Iron Man) — the arc-reactor charge powering the suit; fuels the Charge→Blast repulsor + Spider-legs special kit + the Proton Cannon Ultimate
  venom:            "Venom",                     // Marvel (Miles Morales) — his bio-electric venom-strike charge; fuels the venom punch/beam specials + the ring-burst Ultimate
  adrenaline:       "Adrenaline",               // DC (Deathstroke) — the enhanced merc's combat reserve; fuels sword/gun/martial specials + the promoted spin-finish Ultimate
  intellect:        "Intellect",                // DC (Brainiac) — the Coluan's 12th-level computational reserve; fuels his beam/tentacle/shield zoner kit + the Energy-Pillar Ultimate
  willpower:        "Willpower",                 // DC (Green Lantern) — the green light of will powering the ring; fuels the fixed-slot construct kit + the multi-construct Ultimate
  boogie:           "Boogie",                    // Jujutsu Kaisen (Aoi Todo) — the Boogie Woogie rhythm meter; gates the Clap swap system (self/cameo/enemy), Yuji+Gojo cameo call-ins, co-op combos + the Black Flash ultimate
  core:             "Core",                       // One Punch Man (Genos) — the cyborg's power-core reserve; fuels the Incineration Cannon charge-tiers, Machine Gun Blows, jet/afterimage dashes + the Overdrive ultimate
  fury:             "Fury",                        // DC (Batman NEW VARIANT / "dark_knight") — escalating rage reserve; fuels the Rage Mode transformation + the Mech-Suit ultimate
  guts:             "Guts",                        // Hajime no Ippo (Ippo Makunouchi) — the boxer's fighting-spirit / stamina meter; fuels the Gazelle Punch + Dempsey Roll signature techniques (later stages)
}

// UNIVERSE-level energy-label override — every character in a listed universe shows this label
// REGARDLESS of their individual energyType, present AND future. Power Rangers all draw on the Morphin
// Grid via their Morphers (spd_energy / symbol_power / morphin_grid all read as one resource to players),
// so the whole universe shows "MORPHER ENERGY". Display-only; overrides the energyType name below but
// still yields to an explicit per-character energyConfig.label.
const UNIVERSE_ENERGY_LABELS = {
  power_rangers: "MORPHER ENERGY",
}

// Single source of truth for the energy-bar resource name. Explicit energyConfig.label wins (Rick);
// else a whole-universe override (Power Rangers → "MORPHER ENERGY"); else the per-universe name derived
// from traits.energyType; else generic "ENERGY". Display-only.
export function resolveEnergyLabel(fighter) {
  return fighter?.energyConfig?.label || UNIVERSE_ENERGY_LABELS[fighter?.universe] || ENERGY_TYPE_LABELS[fighter?.traits?.energyType] || "ENERGY"
}

// NO-METER FLAVOR LABEL: a fighter with energyType "none" has no energy pool, so instead of an empty
// generic "ENERGY" panel we show a lore-appropriate resource name keyed by universe. Maki (JJK)
// canonically has no cursed energy → "HEAVENLY RESTRICTION"; Rengoku/Zenitsu (Demon Slayer) fight on
// breathing, not an energy meter → "TOTAL CONCENTRATION". A universe absent here (or a fighter that DOES
// have energy — Omni-Man's "Smart Atoms" etc.) returns null and keeps the normal meter. Display-only.
const NO_METER_FLAVOR = {
  jujutsu_kaisen: "HEAVENLY RESTRICTION",
  demon_slayer:   "TOTAL CONCENTRATION",   // universe fallback (any DS char not named in NO_METER_FLAVOR_BY_KEY)
}
// PER-CHARACTER no-meter flavor override — a Demon Slayer fights on their OWN canonical Breathing Style,
// so each shows their style name instead of the shared generic "TOTAL CONCENTRATION". Checked BEFORE the
// universe fallback. Display-only. Nezuko is a DEMON, not a Demon Slayer — she practises no Breathing
// Style, so she gets her canonical demon-blood technique "BLOOD DEMON ART" (Kekkijutsu) — confirmed with
// the maintainer, NOT a guessed breathing style (matches the game's existing Blood-Demon-Art references).
const NO_METER_FLAVOR_BY_KEY = {
  zenitsu: "THUNDER BREATHING",
  shinobu: "INSECT BREATHING",
  rengoku: "FLAME BREATHING",
  inosuke: "BEAST BREATHING",
  nezuko:  "BLOOD DEMON ART",
}
export function noMeterFlavor(fighter) {
  if (fighter?.traits?.energyType !== "none") return null
  return NO_METER_FLAVOR_BY_KEY[fighter?.rosterKey] || NO_METER_FLAVOR[fighter?.universe] || null
}
// Kept for the existing harness hook (game.js __harness.heavenlyRestriction) — the JJK-specific query.
export function isHeavenlyRestriction(fighter) {
  return fighter?.traits?.energyType === "none" && fighter?.universe === "jujutsu_kaisen"
}

const startScreenImage = new Image()
startScreenImage.src = "./start-screen.png"

const stageBackgroundImages = new Map()

function resolveStageImagePath(path) {
  if (!path) return ""
  if (
    path.startsWith("./")   ||
    path.startsWith("../")  ||
    path.startsWith("/")    ||
    path.startsWith("http://") ||
    path.startsWith("https://")
  ) return path
  return `./${path}`
}

const stageCardImages = new Map()
function getStageCardImage(stage) {
  const src = STAGE_CARDS[stage?.name]
  if (!src) return null
  if (!stageCardImages.has(src)) { const img = new Image(); img.src = "./" + src; stageCardImages.set(src, img) }
  return stageCardImages.get(src)
}
function getStageBackgroundImage(stage) {
  const key = stage?.backgroundImage
  if (!key) return null
  if (!stageBackgroundImages.has(key)) {
    const img = new Image()
    img.src   = resolveStageImagePath(key)
    stageBackgroundImages.set(key, img)
  }
  return stageBackgroundImages.get(key)
}

// ─────────────────────────────────────────────
// CHARACTER PORTRAITS (per-rosterKey, lazily loaded + cached)
// Files: ./<rosterKey>_portrait.png. Never blocks: callers must check
// _imageReady() and fall back to their existing rendering if not loaded/404.
// ─────────────────────────────────────────────
const portraitImages = new Map()

function getPortraitImage(rosterKey) {
  // Prefer the character's EXPLICIT `portrait` field (exact on-disk filename incl.
  // extension + case — GitHub is case-sensitive). Falls back to the legacy
  // ./<rosterKey>_portrait.png convention for any character without the field.
  const key = String(rosterKey || "").trim()
  if (!key) return null
  if (!portraitImages.has(key)) {
    // the HUD resolver lower-cases rosterKey ('rickPrime' -> 'rickprime'), so look the character up case-insensitively too
    const ch = characters?.[key] || characters?.[Object.keys(characters || {}).find(k => k.toLowerCase() === key.toLowerCase())]
    const src = ch?.portrait || squadFormChar(key)?.portrait || `./${key}_portrait.png`
    const img = new Image()
    img.src = src
    portraitImages.set(key, img)
  }
  return portraitImages.get(key)
}

function _imageReady(img) {
  return !!(img && img.complete && img.naturalWidth > 0)
}

// Fit an image into a FIXED rect [x,y,w,h] while PRESERVING its own aspect ratio
// (never stretches/squashes — the container is fixed, the image scales to fit it).
//   fit "cover"   → scale to FILL the rect, center-crop the overflow (biased toward
//                   the TOP so a headshot's face stays in frame). Good for decorative
//                   background fills where slight cropping is fine.
//   fit "contain" → scale so the WHOLE image is visible inside the rect, letterboxing
//                   any leftover space (centered). Good for previews where nothing
//                   should be cropped (e.g. full-body skin sprites of varied aspect).
export function drawImageFit(ctx, img, x, y, w, h, { fit = "cover", topBias = 0.30 } = {}) {
  const iw = img.naturalWidth, ih = img.naturalHeight
  if (!iw || !ih) return
  const scale = fit === "contain" ? Math.min(w / iw, h / ih) : Math.max(w / iw, h / ih)
  const dw = iw * scale, dh = ih * scale
  const oy = fit === "contain" ? (h - dh) / 2 : (h - dh) * topBias   // contain: center; cover: top-biased
  ctx.drawImage(img, x + (w - dw) / 2, y + oy, dw, dh)
}
// Back-compat alias — character-select's cover-fit background fill.
function _coverDrawImage(ctx, img, x, y, w, h, topBias = 0.30) {
  drawImageFit(ctx, img, x, y, w, h, { fit: "cover", topBias })
}

// ─────────────────────────────────────────────
// BASIC HELPERS
// ─────────────────────────────────────────────
function getCanvasSize(canvas) {
  return {
    width:  canvas?.width  || canvas?.clientWidth  || window.innerWidth,
    height: canvas?.height || canvas?.clientHeight || window.innerHeight
  }
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

// Local hit-test (input.js owns the exported pointInRect; ui.js stays
// dependency-light and just needs this for hover highlighting).
function _inRect(x, y, r) {
  return !!r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h
}

function normalizeToArray(value) {
  return Array.isArray(value) ? value : []
}

function roundRect(ctx, x, y, w, h, r = 18) {
  const radius = Math.min(r, w * 0.5, h * 0.5)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + w - radius, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius)
  ctx.lineTo(x + w, y + h - radius)
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
  ctx.lineTo(x + radius, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

function fillRoundRect(ctx, x, y, w, h, r = 18) {
  roundRect(ctx, x, y, w, h, r)
  ctx.fill()
}

function strokeRoundRect(ctx, x, y, w, h, r = 18) {
  roundRect(ctx, x, y, w, h, r)
  ctx.stroke()
}

function drawPanel(ctx, x, y, w, h, options = {}) {
  const {
    radius    = 18,
    fill      = "rgba(10, 16, 36, 0.72)",
    stroke    = "rgba(255,255,255,0.16)",
    lineWidth = 2,
    bevel     = false,          // MK-feel angular corner-cut shape (character-select cards)
    bevelCut  = 12
  } = options
  ctx.save()
  ctx.fillStyle = fill
  if (bevel) { _bevelPath(ctx, x, y, w, h, bevelCut); ctx.fill() }
  else       fillRoundRect(ctx, x, y, w, h, radius)
  ctx.strokeStyle = stroke
  ctx.lineWidth   = lineWidth
  if (bevel) { _bevelPath(ctx, x, y, w, h, bevelCut); ctx.stroke() }
  else       strokeRoundRect(ctx, x, y, w, h, radius)
  ctx.restore()
}

// MK-feel character-select helpers ─────────────────────────────────────────
// Per-character accent = the SAME value the HUD energy panel reads: `energyConfig.color || "#38bdf8"`
// (accentFor is passed from game.js, which has `characters`). Only a couple of characters (Rick/Beerus)
// define a custom energyConfig.color; every other character reads the HUD's default #38bdf8 — so the
// cursor glow matches the in-match energy bar exactly. Used for the cursor/hover glow.
function _cardAccent(fighter, accentFor) {
  const key = fighter?.rosterKey || fighter?.id || fighter?.key
  const c = (typeof accentFor === "function" ? accentFor(key) : null) || fighter?.energyConfig?.color
  return c || "#38bdf8"
}
// #rrggbb → rgba() at alpha a (accent tints/glows). Non-hex input passes through unchanged.
function _withAlpha(hex, a) {
  if (typeof hex !== "string" || hex[0] !== "#" || hex.length < 7) return hex
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},${a})`
}

// Per-card select animation state (render-only): eased hover scale/glow + Stage-3 confirm flourish,
// keyed by fighterId. Advanced once per card per frame in drawCharacterSelectScreen. A plain Map (ids
// are strings, not objects) — stale entries just idle at rest.
const _cardAnim = new Map()
let _selTick = 0                 // frame counter driving the glow-pulse phase
let _selPrevPick = null          // { p1, p2 } previous confirmed picks → Stage-3 confirm edge-detect
function _cardState(id) {
  let s = _cardAnim.get(id)
  if (!s) { s = { hover: 0, confirm: 0 }; _cardAnim.set(id, s) }
  return s
}
// Stage-3 confirm zoom-punch: a quick scale bump that rises then settles as `confirm` decays 1→0.
function _confirmZoom(confirm) { return confirm > 0 ? Math.sin(confirm * Math.PI) * 0.10 : 0 }

// ═════════════════════════════════════════════════════════════════════════════
// SHARED MK-FEEL UI LANGUAGE (menus / select screens) — ONE consistent system:
// angular beveled metallic panels, dark backing + thin bright accent edge, eased
// hover scale + accent glow-pulse, snappy timing. Reused by every polished screen.
// ═════════════════════════════════════════════════════════════════════════════
// THEMED colour knobs — reassigned from the active theme (theme.js). These stay `let`
// so a theme switch live-recolours every menu on the very next draw. _THEME is the full
// active palette; _MK_ACCENT / _VOID_PALETTE are the hot-path caches most code reads.
// MENU TYPEFACES (OFL, bundled in ./fonts, @font-face in index.html): Anton for poster titles, Rajdhani for menus/body.
// Only the menu/front-end primitives use them; the in-match HUD keeps its own fonts. Arial is the fallback.
export const UI_FONT = '"Rajdhani", Arial, sans-serif'
export const TITLE_FONT = '"Anton", Impact, Arial, sans-serif'
function _uiFont(weight, size, italic = false) { return `${italic ? "italic " : ""}${weight} ${Math.round(size)}px ${UI_FONT}` }
function _titleFont(weight, size) { return `${weight} ${Math.round(size)}px ${TITLE_FONT}` }
// Shrink a font size until `text` fits `maxW` (keeps long value rows like "P1 FIGHTER: …" inside their button).
function _fitFontSize(ctx, text, weight, size, maxW, min = 11, italic = false) {
  let sz = size
  ctx.save(); ctx.font = _uiFont(weight, sz, italic)
  while (sz > min && ctx.measureText(text).width > maxW) { sz -= 1; ctx.font = _uiFont(weight, sz, italic) }
  ctx.restore(); return sz
}
// Soft rounded glass button shape. Stays INSIDE the rect, so hitboxes are unchanged.
function _btnPath(ctx, x, y, w, h, r) { roundRect(ctx, x, y, w, h, r) }
function _btnSkew(rect) { return Math.round(clamp(rect.h * 0.30, 8, 16)) }   // corner radius
// Thin HUD corner brackets just outside a rect (the "targeting reticle" accent on the lit button).
function _hudBrackets(ctx, x, y, w, h, len, color, alpha = 1, gap = 5) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.lineCap = "round"
  ctx.shadowBlur = 8; ctx.shadowColor = color
  const L = x - gap, T = y - gap, Rr = x + w + gap, B = y + h + gap
  ctx.beginPath()
  ctx.moveTo(L, T + len); ctx.lineTo(L, T); ctx.lineTo(L + len, T)
  ctx.moveTo(Rr - len, T); ctx.lineTo(Rr, T); ctx.lineTo(Rr, T + len)
  ctx.moveTo(Rr, B - len); ctx.lineTo(Rr, B); ctx.lineTo(Rr - len, B)
  ctx.moveTo(L + len, B); ctx.lineTo(L, B); ctx.lineTo(L, B - len)
  ctx.stroke(); ctx.restore()
}
export function btnPath(ctx, rect) { _btnPath(ctx, rect.x, rect.y, rect.w, rect.h, _btnSkew(rect)) }
let _THEME       = theme.getTheme()
let _MK_ACCENT   = _THEME.accent              // standard UI accent (non-character screens)
let _MK_ACCENT2  = _THEME.accent2             // secondary accent (gradients / pink+blue blends)
let _VOID_PALETTE = _THEME.particles          // drifting-mote palette
function _syncTheme(t) {
  _THEME = t || theme.getTheme()
  _MK_ACCENT = _THEME.accent; _MK_ACCENT2 = _THEME.accent2; _VOID_PALETTE = _THEME.particles
}
theme.onThemeChange(_syncTheme)               // instant recolour the moment the player picks a theme
// themed rgba(): accent/secondary at an alpha, without re-parsing hex on the draw path.
function _accentRGBA(a) { return theme.rgba(_THEME.accentRGB, a) }
function _accent2RGBA(a) { return theme.rgba(_THEME.accent2RGB, a) }
let _mkFrame = 0                              // shared animation clock for menu screens
function _mkAdvance() { _mkFrame++; _syncTheme() }  // call ONCE at the top of each redesigned screen (also keeps theme cache fresh)
export function mkFrame() { return _mkFrame }  // harness read-out
// ACCESSIBILITY — colorblind-safe HUD accents. OFF by default (game.js owns the persisted setting and
// pushes it here via setColorblindHud). When ON, the two player-side HUD identity colors shift from the
// default blue/RED pair to a blue/ORANGE pair (CVD-safe — avoids the red/green confusion axis).
let _colorblindHud = false
export function setColorblindHud(on) { _colorblindHud = !!on }
export function getColorblindHud() { return _colorblindHud }   // harness read-out

// THEMED HUD style. Default ON ("Themed" = portrait + per-character accent trim + name plate).
// game.js owns the persisted setting (ms_hud_style) and pushes it here. "Classic" (false) restores
// the EXACT previous look — the renderer branches to the untouched legacy panel. Presentation-only.
let _hudThemed = true
export function setHudThemed(on) { _hudThemed = !!on }
export function getHudThemed() { return _hudThemed }   // harness read-out
// Exposed so sibling modules (matchflow.js results/round screens) draw in the exact SAME language.
export function mkAdvance() { _mkFrame++ }
export function bevelPath(ctx, x, y, w, h, cut) { return _bevelPath(ctx, x, y, w, h, cut) }
export function metalPanel(ctx, x, y, w, h, accent, cut, flash) { return _metalPanel(ctx, x, y, w, h, accent, cut, flash) }
export function mkButton(ctx, rect, opts) { return drawMkButton(ctx, rect, opts) }
export function menuHeader(ctx, canvas, title, subtitle) { return drawHeader(ctx, canvas, title, subtitle) }
export function menuFont(weight, size, italic) { return _uiFont(weight, size, italic) }
export function menuTitleFont(weight, size) { return _titleFont(weight, size) }
export function mkAmbientBackdrop(ctx, canvas, opts) { return drawMkAmbientBackdrop(ctx, canvas, opts) }
export function withAlpha(hex, a) { return _withAlpha(hex, a) }

// Subtle entrance fade keyed by a value (e.g. selected index) — restarts when the value changes, then
// eases 0→1. For calm/reading screens (Move List) where a gentle content fade beats hover motion.
const _fadeState = new Map()
function _entranceFade(id, value, dur = 10) {
  let s = _fadeState.get(id)
  if (!s || s.value !== value) { s = { value, t: 0 } }
  s.t = Math.min(dur, s.t + 1)
  _fadeState.set(id, s)
  return s.t / dur
}

// Eased per-item hover (snappy, matches character-select cards). Keyed by a string id.
function _mkHover(id, active) {
  const st = _cardState(id)
  const target = active ? 1 : 0
  st.hover += (target - st.hover) * 0.35
  if (Math.abs(st.hover - target) < 0.01) st.hover = target
  return st.hover
}

// Themed selector glyph (Part 1 #6) — a small angular "Anchor shard" (crystalline diamond with a
// fracture line) that marks the active menu row, replacing the plain left accent bar. Purely
// cosmetic and drawn INSIDE the row rect, so it never affects click/selection hitboxes. `t` is the
// hover amount (0..1); it fades + pulses in with the rest of the button's hover animation.
function _drawSelectorShard(ctx, cx, cy, h, accent, t) {
  if (t <= 0.02) return
  const pulse = 0.72 + 0.28 * Math.sin(_mkFrame * 0.18)
  const half  = h * 0.5
  const wide  = h * 0.30
  ctx.save()
  ctx.globalAlpha = Math.min(1, t)
  ctx.translate(cx, cy)
  // Outer shard (tall diamond)
  ctx.beginPath()
  ctx.moveTo(0, -half); ctx.lineTo(wide, 0); ctx.lineTo(0, half); ctx.lineTo(-wide, 0); ctx.closePath()
  ctx.fillStyle = _withAlpha(accent, 0.9)
  ctx.shadowBlur = 10 * pulse * t; ctx.shadowColor = accent
  ctx.fill()
  ctx.shadowBlur = 0
  // Bright inner core
  ctx.beginPath()
  ctx.moveTo(0, -half * 0.5); ctx.lineTo(wide * 0.5, 0); ctx.lineTo(0, half * 0.5); ctx.lineTo(-wide * 0.5, 0); ctx.closePath()
  ctx.fillStyle = "rgba(255,255,255,0.92)"
  ctx.fill()
  // Fracture line down the middle
  ctx.strokeStyle = _withAlpha(accent, 0.55); ctx.lineWidth = 1
  ctx.beginPath(); ctx.moveTo(0, -half); ctx.lineTo(0, half); ctx.stroke()
  ctx.restore()
}

// Angular metallic menu button — the shared primitive for every list/menu screen. `id` enables the
// eased hover animation; `accent` is the highlight color (character accent where a character is shown,
// else _MK_ACCENT). Matches the HUD/character-select shape + glow language exactly.
function drawMkButton(ctx, rect, opts = {}) {
  const { label = "", subLabel = "", active = false, locked = false, id = null } = opts
  const accent = opts.accent || menuSpotlight().accent
  const hv  = locked ? 0 : (id ? _mkHover(id, active) : (active ? 1 : 0))
  const { x, y, w, h } = rect
  const { width: cw } = getCanvasSize(ctx.canvas)
  const align = opts.align || (x < cw * 0.2 ? "left" : "center")
  const r = Math.min(12, h * 0.28)
  ctx.save()
  if (locked) ctx.globalAlpha *= 0.45
  // body: barely-there glass at rest, lit glass + accent glow when selected
  ctx.save()
  if (hv > 0.01) { ctx.shadowBlur = 22 * hv; ctx.shadowColor = _withAlpha(accent, 0.35) }
  roundRect(ctx, x, y, w, h, r)
  ctx.fillStyle = `rgba(${hv > 0.01 ? "255,255,255" : "255,255,255"},${0.04 + 0.08 * hv})`; ctx.fill()
  ctx.restore()
  ctx.save(); roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, r)
  ctx.strokeStyle = `rgba(255,255,255,${0.07 + 0.10 * hv})`; ctx.lineWidth = 1; ctx.stroke(); ctx.restore()
  if (hv > 0.01) {
    // accent wash from the left + inset accent bar
    ctx.save(); roundRect(ctx, x, y, w, h, r); ctx.clip()
    const wg = ctx.createLinearGradient(x, 0, x + w * 0.7, 0)
    wg.addColorStop(0, _withAlpha(accent, 0.22 * hv)); wg.addColorStop(1, _withAlpha(accent, 0))
    ctx.fillStyle = wg; ctx.fillRect(x, y, w, h)
    ctx.shadowBlur = 12; ctx.shadowColor = accent; ctx.fillStyle = accent
    ctx.fillRect(x, y + h * 0.18, 3.5 * hv, h * 0.64)
    ctx.restore()
  }
  // labels
  const showSub = subLabel && h >= 48
  const maxW = w - 40
  const labelSize = _fitFontSize(ctx, label, 700, clamp(h * (showSub ? 0.36 : 0.42), 16, 30), maxW, 11)
  const subSize   = _fitFontSize(ctx, subLabel, 500, clamp(h * 0.21, 12, 16), maxW, 10)
  const tx = align === "left" ? x + 20 + 6 * hv : x + w / 2
  const labelY = showSub ? y + h * 0.40 : y + h * 0.53
  ctx.textAlign = align === "left" ? "left" : "center"; ctx.textBaseline = "middle"
  try { ctx.letterSpacing = `${(labelSize * 0.1).toFixed(1)}px` } catch (_) {}
  ctx.font = _uiFont(700, labelSize)
  if (hv > 0.01) { ctx.shadowBlur = 14 * hv; ctx.shadowColor = _withAlpha(accent, 0.7) }
  ctx.fillStyle = hv > 0.5 ? "#ffffff" : "rgba(255,255,255,0.72)"
  ctx.fillText(label, tx, labelY)
  if (showSub) {
    ctx.shadowBlur = 0; try { ctx.letterSpacing = "0.3px" } catch (_) {}
    ctx.font = _uiFont(500, subSize)
    ctx.fillStyle = hv > 0.5 ? "rgba(255,255,255,0.80)" : "rgba(255,255,255,0.48)"
    ctx.fillText(subLabel, tx, y + h * 0.72)
  }
  ctx.restore()
}

// ── SHARED SELECT-CARD ANIMATION (exported) ─────────────────────────────────────────────────────
// The SAME hover/confirm language the character-select cards use (Stage 2 eased hover scale-up +
// accent glow-pulse; Stage 3 punchy confirm flash + zoom-punch), exposed so OTHER card grids (the
// skin-select screen) animate identically instead of reimplementing it. Reuses the per-id _cardAnim
// state + the _selTick glow clock, so the feel is byte-for-byte the same as drawCharacterSelectScreen.
export function selectCardAdvance() { _selTick++ }   // call ONCE per frame at the top of a select screen (drives the glow pulse)
export function selectCardAnim(id, hovered, confirmKick = false) {
  const st = _cardState(id)
  const target = hovered ? 1 : 0
  st.hover += (target - st.hover) * 0.35                 // fast/snappy ease (matches char-select)
  if (Math.abs(st.hover - target) < 0.01) st.hover = target
  st.confirm = Math.max(0, st.confirm - 0.085)          // lock-in flourish decay (~0.2s beat)
  if (confirmKick) st.confirm = 1                        // fresh confirm → kick the flourish
  return { hover: st.hover, confirm: st.confirm, scale: 1 + st.hover * 0.06 + _confirmZoom(st.confirm) }
}
// Lay the selection LANGUAGE (hover tint + accent border + glow-pulse + confirm flash) over a card rect.
// The caller draws the card CONTENT (portrait/label) first; this matches renderCard in the char-select.
export function drawSelectCardFrame(ctx, rect, opts = {}) {
  const { accent = "#38bdf8", hover = 0, confirm = 0, locked = false, cut = 12, baseFill = "rgba(255,255,255,0.06)" } = opts
  let fill = baseFill, stroke = "rgba(255,255,255,0.16)"
  if (hover > 0.01) { fill = _withAlpha(accent, 0.30 * hover); stroke = accent }
  drawPanel(ctx, rect.x, rect.y, rect.w, rect.h, { fill, stroke: locked ? "rgba(120,130,150,0.45)" : stroke, lineWidth: 2, bevel: true, bevelCut: cut })
  if (hover > 0.01 && !locked) {
    const pulse = 0.62 + 0.38 * Math.sin(_selTick * 0.18)
    ctx.save(); ctx.globalAlpha = hover; ctx.shadowBlur = (9 + 15 * pulse) * hover; ctx.shadowColor = accent
    ctx.strokeStyle = accent; ctx.lineWidth = 2.5; _bevelPath(ctx, rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2, cut - 1); ctx.stroke(); ctx.restore()
  }
  if (confirm > 0.01 && !locked) {
    ctx.save(); _bevelPath(ctx, rect.x, rect.y, rect.w, rect.h, cut); ctx.fillStyle = _withAlpha(accent, 0.5 * confirm); ctx.fill()
    ctx.shadowBlur = 26 * confirm; ctx.shadowColor = accent; ctx.strokeStyle = accent; ctx.lineWidth = 3
    _bevelPath(ctx, rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2, cut - 1); ctx.stroke(); ctx.restore()
  }
}

// Holographic panel overlay (Stage 12) — OPT-IN, used only on "information being displayed" screens
// (Move List, Universe Select). Very subtle: slow-drifting scanlines + a faint accent top sheen + an
// infrequent 1px chromatic-flicker line. Deterministic (_mkFrame). Clipped to the panel's bevel shape.
// Meant to read as a nice detail on close inspection, NOT a distracting flicker during normal use.
function _holoPanelOverlay(ctx, x, y, w, h, opts = {}) {
  const accent = opts.accent || _MK_ACCENT
  const cut = opts.cut != null ? opts.cut : 12
  ctx.save()
  _bevelPath(ctx, x, y, w, h, cut); ctx.clip()
  // Scanlines — 4px pitch, slow downward drift, barely-there alpha.
  const off = (_mkFrame * 0.3) % 4
  ctx.globalAlpha = 0.05; ctx.fillStyle = "#bfe6ff"
  for (let yy = y - 4 + off; yy < y + h; yy += 4) ctx.fillRect(x, yy, w, 1)
  // Faint accent sheen down from the top edge (the "projected light" cue).
  const sh = ctx.createLinearGradient(0, y, 0, y + h)
  sh.addColorStop(0, accent); sh.addColorStop(0.14, "transparent")
  ctx.globalAlpha = 0.07; ctx.fillStyle = sh; ctx.fillRect(x, y, w, h)
  // Chromatic flicker — a brief, infrequent 1px cyan/magenta split line (holographic glitch).
  if ((_mkFrame % 19) < 2) {
    const fy = y + ((_mkFrame * 37) % Math.max(1, h - 6))
    ctx.globalAlpha = 0.11
    ctx.fillStyle = "#38e0ff"; ctx.fillRect(x, fy, w, 1)
    ctx.fillStyle = "#ff5ea8"; ctx.fillRect(x, fy + 2, w, 1)
  }
  ctx.restore()
}

// MULTIVERSAL RIFT ambient background (Stage 13) — a shared, reusable animated backdrop: a faint slowly-
// swirling rift/portal (rotating spiral arms + soft core glow + drifting concentric rings) plus slow
// particle motes, all LOW-opacity so it never competes with foreground content. Deterministic (_mkFrame).
// Applied ONLY to the two "about the multiverse" screens (Main Menu, Universe Select) — NOT info-dense ones.
// Shared "arena" layer for menu backdrops: two slow light beams + a perspective grid floor that scrolls toward
// the viewer, tinted with the theme accent. Deterministic (_mkFrame), low alpha so it never fights the content.

// ═════════════════════════════════════════════════════════════════════════════
// MENU SPOTLIGHT — the player's main (most-played fighter, Gojo by default) fills the right of every menu.
// The art has NO frame or hard edge: it is masked to a soft ellipse and sits on a background tinted from the
// picture's own colour, with a slow blurred aura behind it, so picture and background read as one.
// Everything heavy (blurred aura, masked art) is rendered once into cached offscreen canvases.
// ═════════════════════════════════════════════════════════════════════════════
const SPOT_BASE = "#07060c"
function _hexRgb(hex) { return theme.hexToRgb(hex) }
function _mixHex(a, b, t) {   // a→b by t (0..1)
  const A = _hexRgb(a), B = _hexRgb(b)
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("")
}
// A display-safe accent from a sampled art colour: keep its hue, force it bright + saturated enough to glow.
function _accentFrom(hex) {
  const [hh, ss, ll] = theme.hexToHsl(hex)
  return theme.hslToHex(hh, Math.max(0.55, Math.min(0.9, ss * 1.4)), Math.max(0.62, Math.min(0.74, ll + 0.2)))
}
function _mkCanvas(w, h) {
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(Math.max(1, w | 0), Math.max(1, h | 0))
  const c = document.createElement("canvas"); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c
}
const _auraCache = new Map()
function _auraCanvas(hex) {
  let c = _auraCache.get(hex); if (c) return c
  const S = 384, raw = _mkCanvas(S, S), g = raw.getContext("2d")
  const a = _accentFrom(hex)
  if (g.createConicGradient) {
    const cg = g.createConicGradient(3.7, S / 2, S / 2)
    cg.addColorStop(0, a); cg.addColorStop(0.33, _mixHex(a, "#ff5fd2", 0.5)); cg.addColorStop(0.66, _mixHex(a, "#4aa0ff", 0.5)); cg.addColorStop(1, a)
    g.fillStyle = cg
  } else g.fillStyle = a
  g.beginPath(); g.arc(S / 2, S / 2, S * 0.3, 0, Math.PI * 2); g.fill()
  c = _mkCanvas(S, S); const g2 = c.getContext("2d")
  g2.filter = "blur(38px)"; g2.drawImage(raw, 0, 0); g2.filter = "none"
  _auraCache.set(hex, c); return c
}
// Masked hero art, cached per (key, size). `cutout` art (transparent PNG) is anchored bottom and faded at the
// floor; rectangular art is cover-fitted and melted out with a soft elliptical mask.
const _heroCache = new Map()
function _heroCanvas(key, tw, th) {
  const img = heroArtImage(key); if (!_imageReady(img)) return null
  tw = Math.round(tw); th = Math.round(th)
  const ck = `${key}|${tw}|${th}`
  let c = _heroCache.get(ck); if (c) return c
  if (_heroCache.size > 24) _heroCache.clear()
  c = _mkCanvas(tw, th); const g = c.getContext("2d")
  const iw = img.naturalWidth, ih = img.naturalHeight, cut = !!HERO_ART[key]?.cutout
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"
  if (cut) {
    const sc = Math.min(tw * 0.9 / iw, (th * 0.94) / ih), dw = iw * sc, dh = ih * sc   // contain: never cropped
    g.drawImage(img, Math.max(0, Math.min(tw - dw, tw * 0.6 - dw / 2)), th - dh, dw, dh)
    g.globalCompositeOperation = "destination-in"
    const lg = g.createLinearGradient(0, 0, 0, th)
    lg.addColorStop(0, "#000"); lg.addColorStop(0.72, "#000"); lg.addColorStop(1, "rgba(0,0,0,0)")
    g.fillStyle = lg; g.fillRect(0, 0, tw, th)
    const sg = g.createLinearGradient(0, 0, tw, 0)
    sg.addColorStop(0, "rgba(0,0,0,0)"); sg.addColorStop(0.22, "#000"); sg.addColorStop(1, "#000")
    g.fillStyle = sg; g.fillRect(0, 0, tw, th)
  } else {
    const sc = Math.min(tw / iw, th / ih), dw = iw * sc, dh = ih * sc               // contain: whole picture shown
    g.drawImage(img, tw - dw, (th - dh) * 0.35, dw, dh)
    g.globalCompositeOperation = "destination-in"
    const _sc = Math.min(tw / iw, th / ih), _dw = iw * _sc, _dh = ih * _sc
    g.save(); g.translate(tw - _dw / 2, (th - _dh) * 0.35 + _dh * 0.45); g.scale(_dw * 0.75, _dh * 0.8)
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    rg.addColorStop(0, "#000"); rg.addColorStop(0.38, "#000"); rg.addColorStop(0.58, "rgba(0,0,0,0.55)"); rg.addColorStop(0.78, "rgba(0,0,0,0)"); rg.addColorStop(1, "rgba(0,0,0,0)")
    g.fillStyle = rg; g.fillRect(-2, -2, 4, 4); g.restore()
    const sg = g.createLinearGradient(0, 0, tw, 0)            // melt the picture's left edge into the tint
    sg.addColorStop(0, "rgba(0,0,0,0)"); sg.addColorStop(Math.min(0.95, 1 - _dw / tw + 0.25), "#000"); sg.addColorStop(1, "#000")
    g.fillStyle = sg; g.fillRect(0, 0, tw, th)
    const tg = g.createLinearGradient(0, 0, 0, th)            // …and its bottom edge into the floor (full-height fill:
    tg.addColorStop(0, "#000"); tg.addColorStop(0.55, "#000"); tg.addColorStop(1, "rgba(0,0,0,0)")   // destination-in clears outside the rect)
    g.fillStyle = tg; g.fillRect(0, 0, tw, th)
  }
  _heroCache.set(ck, c); return c
}
// The current spotlight fighter + its colours (re-read each frame; cheap).
export function menuSpotlight() {
  const key = spotlightKey(), color = heroArtColor(key)
  return { key, color, accent: _accentFrom(color) }
}
// Full spotlight backdrop. opts.heroAlpha dims the fighter (busy grid screens), opts.heroW = share of width.
function drawSpotlightBackdrop(ctx, canvas, opts = {}) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const sp = opts.key ? { key: opts.key, color: heroArtColor(opts.key) } : menuSpotlight()
  const hc = sp.color, heroAlpha = opts.heroAlpha ?? 1, portrait = h > w * 1.05
  ctx.save()
  ctx.fillStyle = SPOT_BASE; ctx.fillRect(0, 0, w, h)
  // colour tint centred on the fighter
  const cx = portrait ? w * 0.5 : w * 0.72, cy = h * 0.5, R = Math.max(w, h) * 0.75
  const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R)
  bg.addColorStop(0, _mixHex(SPOT_BASE, hc, 0.34 * (0.4 + 0.6 * heroAlpha))); bg.addColorStop(0.45, _mixHex(SPOT_BASE, hc, 0.12)); bg.addColorStop(0.8, SPOT_BASE)
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h)
  // slow rotating aura
  const aura = _auraCanvas(hc), asz = Math.max(w * 0.62, h * 0.95)
  ctx.save(); ctx.globalAlpha = 0.5 * (0.35 + 0.65 * heroAlpha); ctx.globalCompositeOperation = "lighter"
  ctx.translate(cx, h * 0.42); ctx.rotate(_mkFrame * 0.0045); ctx.drawImage(aura, -asz / 2, -asz / 2, asz, asz)
  ctx.restore()
  // the fighter, melted into the tint
  if (heroAlpha > 0.01) {
    const hw = portrait ? w : w * (opts.heroW || 0.62), hh = portrait ? h * 0.72 : h
    const hero = _heroCanvas(sp.key, hw, hh)
    if (hero) {
      const drift = Math.sin(_mkFrame * 0.006) * w * 0.004
      ctx.globalAlpha = heroAlpha
      ctx.drawImage(hero, (portrait ? 0 : w - hw) + drift, portrait ? h * 0.04 : 0, hw, hh)
      ctx.globalAlpha = 1
    }
  }
  // fade to the base on the left (where text sits) and at the floor
  if (!portrait) {
    const lg = ctx.createLinearGradient(0, 0, w * 0.55, 0)
    lg.addColorStop(0, SPOT_BASE); lg.addColorStop(0.45, _withAlpha(SPOT_BASE, 0.85)); lg.addColorStop(1, _withAlpha(SPOT_BASE, 0))
    ctx.fillStyle = lg; ctx.fillRect(0, 0, w * 0.55, h)
  } else {
    ctx.fillStyle = _withAlpha(SPOT_BASE, 0.35); ctx.fillRect(0, 0, w, h)
  }
  const fg = ctx.createLinearGradient(0, h * 0.62, 0, h)
  fg.addColorStop(0, _withAlpha(SPOT_BASE, 0)); fg.addColorStop(0.85, SPOT_BASE); fg.addColorStop(1, SPOT_BASE)
  ctx.fillStyle = fg; ctx.fillRect(0, h * 0.62, w, h * 0.38)
  ctx.restore()
  return sp
}
// Frosted glass panel (#5): blurs what's already drawn behind it, then a dark tint + hairline edge.
function _frost(ctx, x, y, w, h, r = 16, tint = 0.38) {
  ctx.save()
  roundRect(ctx, x, y, w, h, r); ctx.clip()
  try { ctx.filter = "blur(16px) saturate(1.3)"; ctx.drawImage(ctx.canvas, x, y, w, h, x, y, w, h) } catch (_) {}
  ctx.filter = "none"
  ctx.fillStyle = `rgba(12,10,22,${tint})`; ctx.fillRect(x, y, w, h)
  const gl = ctx.createLinearGradient(0, y, 0, y + h)
  gl.addColorStop(0, "rgba(255,255,255,0.06)"); gl.addColorStop(1, "rgba(255,255,255,0)")
  ctx.fillStyle = gl; ctx.fillRect(x, y, w, h)
  ctx.restore()
  ctx.save(); ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.lineWidth = 1; roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, r); ctx.stroke(); ctx.restore()
}
// Poster title (#8): slanted Anton, white with the spotlight accent; `parts` = [{t, style: "outline"|"accent"|"solid"}] per line.
function _posterTitle(ctx, lines, x, y, size, accent, align = "left") {
  ctx.save()
  ctx.font = _titleFont(400, size); ctx.textBaseline = "alphabetic"; ctx.textAlign = "left"
  try { ctx.letterSpacing = `${(size * 0.01).toFixed(1)}px` } catch (_) {}
  const lh = size * 0.9
  lines.forEach((parts, li) => {
    const total = parts.reduce((a, p) => a + ctx.measureText(p.t).width, 0)
    let px = align === "center" ? x - total / 2 : x
    const by = y + li * lh
    parts.forEach(p => {
      const pw = ctx.measureText(p.t).width
      ctx.save(); ctx.translate(px, by); ctx.transform(1, 0, -0.12, 1, 0, 0)
      if (p.style === "outline") {
        ctx.strokeStyle = "rgba(255,255,255,0.92)"; ctx.lineWidth = Math.max(1.5, size * 0.025); ctx.strokeText(p.t, 0, 0)
      } else if (p.style === "accent") {
        const g = ctx.createLinearGradient(0, 0, pw, 0); g.addColorStop(0, "#ffffff"); g.addColorStop(1, accent)
        ctx.shadowBlur = size * 0.3; ctx.shadowColor = _withAlpha(accent, 0.6); ctx.fillStyle = g; ctx.fillText(p.t, 0, 0)
      } else {
        ctx.shadowBlur = size * 0.2; ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.fillStyle = "#ffffff"; ctx.fillText(p.t, 0, 0)
      }
      ctx.restore()
      px += pw
    })
  })
  ctx.restore()
  return { bottom: y + (lines.length - 1) * lh + size * 0.12 }
}
// Sidebar list screens: getVerticalMenuLayout marks the frame so the backdrop/header (drawn first) switch to the
// frosted-sidebar layout. One frame of lag on a screen change is invisible.
// Each list-screen rect getter stamps the current render tick (game.js calls menuRenderTick() once per frame);
// the backdrop/header read last frame's stamp, so the first frame after a screen change may draw the old layout.
let _renderTick = 0, _sidebarTick = -10
export function menuRenderTick() { _renderTick++ }
function _markSidebar() { _sidebarTick = _renderTick }
function _sidebarOn() { return _sidebarTick >= _renderTick - 1 }
function _sidebarMetrics(canvas) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const narrow = w < 700 || h > w
  const sw = narrow ? w : clamp(w * 0.36, 330, 500)
  return { narrow, sw, pad: narrow ? 20 : clamp(w * 0.04, 28, 56) }
}

function drawRiftAmbientBackdrop(ctx, canvas, opts = {}) {
  drawSpotlightBackdrop(ctx, canvas, { heroAlpha: opts.heroAlpha ?? (_sidebarOn() ? (_sidebarMetrics(canvas).narrow ? 0.45 : 1) : 0.35) })
  drawVignette(ctx, canvas, 0.35)
}

// Subtle animated menu backdrop: dark gradient + slow-drifting accent glows (parallax) + faint drifting
// motes. Deterministic (driven by _mkFrame — no Math.random/Date.now), so it's replay/test-safe.
function drawMkAmbientBackdrop(ctx, canvas, opts = {}) {
  drawSpotlightBackdrop(ctx, canvas, { heroAlpha: opts.heroAlpha ?? (_sidebarOn() ? (_sidebarMetrics(canvas).narrow ? 0.45 : 1) : 0.3) })
  drawVignette(ctx, canvas, 0.35)
}

function drawCenteredText(ctx, text, x, y, options = {}) {
  const {
    font        = "700 24px Arial",
    fill        = "#ffffff",
    align       = "center",
    baseline    = "middle",
    shadowBlur  = 0,
    shadowColor = "transparent"
  } = options
  ctx.save()
  ctx.font         = font
  ctx.fillStyle    = fill
  ctx.textAlign    = align
  ctx.textBaseline = baseline
  ctx.shadowBlur   = shadowBlur
  ctx.shadowColor  = shadowColor
  ctx.fillText(text, x, y)
  ctx.restore()
}

function drawSubText(ctx, text, x, y, options = {}) {
  drawCenteredText(ctx, text, x, y, {
    font:     options.font     || "16px Arial",
    fill:     options.fill     || "rgba(220,230,255,0.82)",
    align:    options.align    || "center",
    baseline: options.baseline || "middle"
  })
}

function drawBackdrop(ctx, canvas, top = "#070d1b", bottom = "#17243f") {
  const { width: w, height: h } = getCanvasSize(canvas)
  const bg = ctx.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, top)
  bg.addColorStop(1, bottom)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  ctx.save()
  ctx.globalAlpha = 0.22
  const glow1 = ctx.createRadialGradient(w * 0.22, h * 0.18, 10, w * 0.22, h * 0.18, w * 0.34)
  glow1.addColorStop(0, "#5d89ff")
  glow1.addColorStop(1, "transparent")
  ctx.fillStyle = glow1
  ctx.fillRect(0, 0, w, h)

  const glow2 = ctx.createRadialGradient(w * 0.78, h * 0.28, 10, w * 0.78, h * 0.28, w * 0.30)
  glow2.addColorStop(0, "#ff6fb7")
  glow2.addColorStop(1, "transparent")
  ctx.fillStyle = glow2
  ctx.fillRect(0, 0, w, h)
  ctx.restore()
}

// ── SCROLLABLE CARD GRIDS ───────────────────────────────────────────────────
// Card grids (character / FFA / Edo-Tensei-vessel select) can hold more rows than fit on screen.
// We keep a per-grid vertical scroll offset (keyed, so different screens don't share a position) and
// subtract it from every card's y in getGridLayout — so the SAME rects feed BOTH drawing and hit-testing
// and can never drift out of sync. The offset is always clamped to the REAL content height (derived from
// the roster count — no hardcoded visible-row count), so it self-corrects as the roster grows/shrinks.
// Canonical layout opts for the shared character-card grid (char select, Edo vessel pick, FFA pick).
export const CHAR_GRID_OPTS = { cols: 4, cardW: 220, cardH: 110, gap: 18, startY: 148, bottomMargin: 88, scrollKey: "chars" }
// Universe-select grid — SAME scroll-aware system as the char grid (scrollKey → getGridLayout applies the
// clamped offset; activeScrollGrid()/wheel/drag/scrollbar wire in game.js). The roster of universes grew past
// one screen, so the fixed 3-col grid now overflows → scroll (mirrors CHAR_GRID_OPTS, wider cards).
export const UNIVERSE_GRID_OPTS = { cols: 3, cardW: 300, cardH: 110, gap: 24, startY: 150, bottomMargin: 70, scrollKey: "universe" }

// SELECT-DEPTH detail panel (Stage 23) — ONE source of truth for its rect so the draw AND the grid's
// scroll math agree on where it sits. Fixed band near the lower-middle, clamped up on short screens.
const SELECT_DETAIL_H = 216, SELECT_DETAIL_GAP = 14
export function getSelectDetailRect(canvas) {
  const { width: w, height: h } = getCanvasSize(canvas)
  // Tall (portrait phone) screens: sit at the bottom so the card grid gets the space above it.
  return { x: 40, y: h > w ? h - SELECT_DETAIL_H - 90 : Math.min(410, h - 250), w: w - 80, h: SELECT_DETAIL_H }
}
// Grid opts for the MAIN character-select. When the detail panel is showing it overlays the lower half
// of the screen, so the grid must reserve that band: without this the scroll math counts the panel's
// area as visible, wrongly concludes "everything fits" (maxOffset 0 → no scrollbar), and the bottom
// rows render behind the panel UNREACHABLE — the bug once the roster grows past 2 rows. Reserving the
// band shrinks the viewport so those rows scroll up into the clear area above the panel. Pass
// withDetail=false (Edo vessel-pick / anything without the panel) to get the full-height opts unchanged.
export function charSelectGridOpts(canvas, withDetail) {
  if (!withDetail) return CHAR_GRID_OPTS
  const { height: h } = getCanvasSize(canvas)
  const d = getSelectDetailRect(canvas)
  return { ...CHAR_GRID_OPTS, bottomMargin: h - d.y + SELECT_DETAIL_GAP }   // viewBottom = panel top − gap
}

const _gridScroll = new Map()   // scrollKey -> offset px (>= 0; scrolls content UP)

// Geometry of a grid: how tall the content is, the visible band, and the max scrollable offset.
// Columns that actually FIT the screen width (phones: a 4-wide grid of 220px cards would run off both edges).
function _fitCols(opts, w) {
  const cols = opts.cols || 3, cardW = opts.cardW || 300, gap = opts.gap || 24
  return Math.max(1, Math.min(cols, Math.floor((w - 24 + gap) / (cardW + gap))))
}
function _gridMetrics(count, canvas, opts = {}) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const cols   = _fitCols(opts, w)
  const cardH  = opts.cardH  || 120
  const gap    = opts.gap    || 24
  const startY = opts.startY || 150
  const rows     = Math.ceil(Math.max(0, count) / cols)
  const contentH = rows > 0 ? rows * cardH + (rows - 1) * gap : 0
  const viewTop    = startY
  const viewBottom = h - (opts.bottomMargin ?? 84)     // keep clear of the footer hint
  const viewH      = Math.max(0, viewBottom - viewTop)
  const maxOffset  = Math.max(0, contentH - viewH)
  return { rows, cols, cardH, gap, startY, contentH, viewTop, viewBottom, viewH, maxOffset }
}

// Current CLAMPED offset for a grid; also writes the clamped value back so stale offsets self-correct
// (e.g. after the roster shrank or the window was resized).
function _gridOffset(key, count, canvas, opts) {
  if (!key) return 0
  const { maxOffset } = _gridMetrics(count, canvas, opts)
  const o = clamp(_gridScroll.get(key) || 0, 0, maxOffset)
  _gridScroll.set(key, o)
  return o
}

// Scroll a grid by a delta (wheel/trackpad/drag). Returns the clamped offset.
export function scrollGridBy(key, delta, count, canvas, opts) {
  _gridScroll.set(key, (_gridScroll.get(key) || 0) + delta)
  return _gridOffset(key, count, canvas, opts)
}
// Set a grid's offset absolutely (scrollbar thumb drag / track-jump). Returns the clamped offset.
export function setGridScroll(key, offset, count, canvas, opts) {
  _gridScroll.set(key, offset)
  return _gridOffset(key, count, canvas, opts)
}
// Reset a grid to the top (call on screen entry so you always start at the first row).
export function resetGridScroll(key) { if (key) _gridScroll.set(key, 0) }

// The visible band [top, bottom] a grid's cards are clipped/hit-tested against.
export function getGridViewport(canvas, opts = {}) {
  const m = _gridMetrics(0, canvas, opts)
  return { top: m.viewTop, bottom: m.viewBottom }
}

// Scrollbar geometry (track + thumb rects) for drawing AND drag hit-testing. null when nothing to scroll.
export function getGridScrollbar(count, canvas, opts = {}) {
  const m = _gridMetrics(count, canvas, opts)
  if (m.maxOffset <= 0 || m.contentH <= 0) return null
  const { width: w } = getCanvasSize(canvas)
  const offset = _gridOffset(opts.scrollKey, count, canvas, opts)
  const barW = 8, pad = 8
  const trackX = w - barW - pad
  const track = { x: trackX, y: m.viewTop, w: barW, h: m.viewH }
  const thumbH = Math.max(40, m.viewH * (m.viewH / m.contentH))
  const thumbY = m.viewTop + (offset / m.maxOffset) * (m.viewH - thumbH)
  const thumb = { x: trackX, y: thumbY, w: barW, h: thumbH }
  return { track, thumb, offset, maxOffset: m.maxOffset }
}

// Hit-test a point against a grid's cards, but ONLY cards whose visible portion is inside the viewport
// band — so a card scrolled ABOVE the fold can't be clicked through the header. Returns index or -1.
export function pickGridCard(canvas, roster, mx, my, opts = CHAR_GRID_OPTS) {
  roster = normalizeToArray(roster)
  const { top, bottom } = getGridViewport(canvas, opts)
  if (my < top || my > bottom) return -1
  const rects = getGridLayout(roster.length, canvas, opts)
  return rects.findIndex(r => mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h)
}

function getGridLayout(count, canvas, options = {}) {
  const { width: w } = getCanvasSize(canvas)
  const cols   = _fitCols(options, w)
  const cardW  = options.cardW || 300
  const cardH  = options.cardH || 120
  const gap    = options.gap   || 24
  const startY = options.startY || 150
  const offset = _gridOffset(options.scrollKey, count, canvas, options)   // 0 unless this grid scrolls

  const totalW = cols * cardW + (cols - 1) * gap
  const startX = (w - totalW) / 2
  const rects  = []

  for (let i = 0; i < count; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    rects.push({
      x: startX + col * (cardW + gap),
      y: startY + row * (cardH + gap) - offset,
      w: cardW,
      h: cardH
    })
  }
  return rects
}

function getVerticalMenuLayout(canvas, labels = []) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const n = Math.max(1, labels.length)
  const sm = _sidebarMetrics(canvas)
  const menuWidth  = sm.narrow ? clamp(w - 40, 260, 520) : sm.sw - sm.pad - 28
  // Fit the rows between the header and the footer at any screen size / item count.
  const topMargin    = 158
  const bottomMargin = 64
  const avail        = Math.max(140, h - topMargin - bottomMargin)
  const gap          = n > 6 ? 6 : 10
  let buttonHeight   = (avail - (n - 1) * gap) / n
  buttonHeight       = clamp(buttonHeight, 44, 78)
  const totalHeight  = n * buttonHeight + (n - 1) * gap
  const startX       = sm.narrow ? w / 2 - menuWidth / 2 : sm.pad
  const startY       = topMargin + Math.max(0, Math.min(avail - totalHeight, 24))

  return labels.map((label, index) => ({
    ...label,                            // pass through extra fields (e.g. slot, count)
    id:       label.id       || String(index),
    label:    label.label    || String(label),
    subLabel: label.subLabel || "",
    locked:   !!label.locked,            // carried through for greyed/disabled rendering
    lockNote: label.lockNote || "",
    x: startX,
    y: startY + index * (buttonHeight + gap),
    w: menuWidth,
    h: buttonHeight
  }))
}

function drawButton(ctx, rect, options = {}) {
  const { label = "", subLabel = "", active = false, accent = "#8fb3ff" } = options

  const fill   = active ? "rgba(82, 119, 230, 0.34)" : "rgba(255,255,255,0.08)"
  const stroke = active ? "#dbe8ff" : "rgba(255,255,255,0.18)"

  ctx.save()
  drawPanel(ctx, rect.x, rect.y, rect.w, rect.h, { radius: 22, fill, stroke, lineWidth: active ? 3 : 2 })

  if (active) {
    ctx.shadowBlur  = 26
    ctx.shadowColor = accent
    ctx.strokeStyle = accent
    ctx.lineWidth   = 1
    strokeRoundRect(ctx, rect.x + 6, rect.y + 6, rect.w - 12, rect.h - 12, 18)
    ctx.shadowBlur  = 0
  }

  // Scale text to the row height so labels never clip on a compact menu.
  const labelSize = Math.round(clamp(rect.h * 0.34, 16, 26))
  const subSize   = Math.round(clamp(rect.h * 0.18, 11, 15))
  const showSub   = subLabel && rect.h >= 58
  const labelY    = showSub ? rect.y + rect.h * 0.40 : rect.y + rect.h * 0.52
  drawCenteredText(ctx, label, rect.x + rect.w / 2, labelY, {
    font: `700 ${labelSize}px Arial`,
    fill: "#ffffff"
  })
  if (showSub) {
    drawSubText(ctx, subLabel, rect.x + rect.w / 2, rect.y + rect.h * 0.74, {
      font: `${subSize}px Arial`,
      fill: "rgba(220,230,255,0.76)"
    })
  }
  ctx.restore()
}

function drawHeader(ctx, canvas, title, subtitle = "") {
  const { width: w, height: h } = getCanvasSize(canvas)
  const accent = menuSpotlight().accent
  const side = _sidebarOn(), sm = _sidebarMetrics(canvas)
  if (side && !sm.narrow) {
    // frosted sidebar (#5) the list sits in; fades out at its right edge so there's no hard border
    ctx.save()
    const g = ctx.createLinearGradient(0, 0, sm.sw, 0)
    g.addColorStop(0, "rgba(10,8,20,0.78)"); g.addColorStop(0.75, "rgba(10,8,20,0.45)"); g.addColorStop(1, "rgba(10,8,20,0)")
    ctx.fillStyle = g; ctx.fillRect(0, 0, sm.sw, h)
    ctx.restore()
  }
  const left = side && !sm.narrow
  const x = left ? sm.pad : w / 2
  // shrink to fit (clears the corner BACK button on narrow screens)
  ctx.save(); ctx.font = _titleFont(400, 46)
  const k = canvas && canvas.clientWidth ? canvas.width / canvas.clientWidth : 1
  const avail = left ? sm.sw - sm.pad * 2 : w - 2 * (64 * k + 104 + 12)
  const tw0 = ctx.measureText(title).width; ctx.restore()
  const size = Math.max(22, Math.min(46, Math.floor(46 * avail / Math.max(1, tw0 * 1.05))))
  _posterTitle(ctx, [[{ t: String(title).toUpperCase(), style: "solid" }]], x, 104, size, accent, left ? "left" : "center")
  // accent underline
  ctx.save()
  const uw = Math.min(120, w * 0.12), ux = left ? x : x - uw / 2
  const ug = ctx.createLinearGradient(ux, 0, ux + uw, 0); ug.addColorStop(0, accent); ug.addColorStop(1, _withAlpha(accent, 0))
  ctx.fillStyle = ug; ctx.shadowBlur = 10; ctx.shadowColor = accent; ctx.fillRect(ux, 116, uw, 3)
  ctx.restore()
  if (subtitle) {
    ctx.save()
    ctx.font = _uiFont(600, 14); ctx.textAlign = left ? "left" : "center"; ctx.textBaseline = "middle"
    try { ctx.letterSpacing = "4px" } catch (_) {}
    ctx.fillStyle = "rgba(255,255,255,0.58)"
    ctx.fillText(String(subtitle).toUpperCase(), x, 136)
    ctx.restore()
  }
}

// Soft dark edge vignette — cheap depth cue layered over any menu backdrop. Deterministic.
function drawVignette(ctx, canvas, strength = 0.5) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.72)
  g.addColorStop(0, "transparent"); g.addColorStop(1, `rgba(0,0,0,${strength})`)
  ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.restore()
}

function drawFooterHint(ctx, canvas, text) {
  if (!text) return
  const { width: w, height: h } = getCanvasSize(canvas)
  ctx.save()
  const size = _fitFontSize(ctx, text, 600, 14, w - 80, 10)
  ctx.font = _uiFont(600, size); ctx.textAlign = "center"; ctx.textBaseline = "middle"
  try { ctx.letterSpacing = "0.6px" } catch (_) {}
  const sm = _sidebarMetrics(canvas), left = _sidebarOn() && !sm.narrow
  const tw = ctx.measureText(text).width, pw = tw + 36, ph = 28, px = left ? sm.pad : w / 2 - pw / 2, py = h - 34 - ph / 2
  ctx.fillStyle = "rgba(10,8,20,0.55)"; roundRect(ctx, px, py, pw, ph, 14); ctx.fill()
  ctx.strokeStyle = "rgba(255,255,255,0.10)"; ctx.lineWidth = 1; roundRect(ctx, px + 0.5, py + 0.5, pw - 1, ph - 1, 14); ctx.stroke()
  ctx.fillStyle = "rgba(255,255,255,0.72)"; ctx.fillText(text, px + pw / 2, h - 33)
  ctx.restore()
}

// ─────────────────────────────────────────────
// MENU LAYOUT EXPORTS
// ─────────────────────────────────────────────
export function getStartMenuRects(canvas) {
  const items = [
    { id: "play", label: "PLAY", subLabel: "Enter the multiverse" },
    // ONE way to play online: host a match and send your friend a link (same Wi-Fi); each picks their own fighter.
    { id: "friend", label: "PLAY WITH A FRIEND", subLabel: "Send a link — they join on the same Wi-Fi" }
  ]
  const { width: w, height: h } = getCanvasSize(canvas)
  const bw = clamp(w * 0.25, 240, 360), bh = clamp(h * 0.10, 58, 78), gap = 26
  if (w < bw * 2 + gap + 32) return getVerticalMenuLayout(canvas, items)   // narrow/portrait: stacked
  const y = Math.min(h * 0.80, h - bh - 58), x0 = w / 2 - bw - gap / 2
  return items.map((it, i) => ({ ...it, locked: false, lockNote: "", x: x0 + i * (bw + gap), y, w: bw, h: bh }))
}

const _MODE_TILES = [
  { id: "training", label: "TRAINING",     subLabel: "1 player practice mode",            art: null },        // null = your main
  { id: "vs",       label: "VS MATCH",     subLabel: "1 player vs the CPU",               art: "goku" },
  { id: "pvp",      label: "2 PLAYER",     subLabel: "Local versus — P1 vs P2",           art: "naruto" },
  { id: "story",    label: "STORY",        subLabel: "The Other End of the Line — 36 encounters", art: "isshiki" },   // MSV1-STORY
  { id: "arcade",   label: "ARCADE",       subLabel: "7 fights, a rival, a boss & your ending", art: "luffy" },
  { id: "tower",    label: "TOWER",        subLabel: "Climb a ladder of CPU fights",      art: "ichigo" },
  { id: "ffa",      label: "FREE-FOR-ALL", subLabel: "3-4 player last-standing (local)",  art: "mmpr_rangers" },
  { id: "aivsai",   label: "AI vs AI",     subLabel: "Watch/test two CPUs — logged, fast-forwardable", art: "homelander" },
  { id: "back",     label: "BACK",         subLabel: "Return to title",                   art: "" }
]
export function getGameplaySelectRects(canvas) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const narrow = w < 760 || h > w
  const cols = narrow ? 2 : 4, rows = Math.ceil(_MODE_TILES.length / cols)
  const pad = narrow ? 16 : clamp(w * 0.045, 28, 72), gap = narrow ? 10 : 16
  const top = 160, bottom = h - 70
  const tw = (w - pad * 2 - gap * (cols - 1)) / cols
  const th = Math.min((bottom - top - gap * (rows - 1)) / rows, tw * 1.25)
  const y0 = top + Math.max(0, (bottom - top - (th * rows + gap * (rows - 1))) / 2)
  return _MODE_TILES.map((t, i) => ({ ...t, locked: false, lockNote: "",
    x: pad + (i % cols) * (tw + gap), y: y0 + Math.floor(i / cols) * (th + gap), w: tw, h: th }))
}

// ── AI vs AI SETUP SCREEN ────────────────────────────────────────────────────
// Nine rows: P1 fighter/difficulty, P2 fighter/difficulty, map, match count, speed, START, BACK.
// FIGHTER rows open the real character select (both fighters + skins, then the map); MAP opens stage select (◀▶ toggles
// the picked map ↔ rotate every match). The other value rows are click-to-cycle (◀/▶ on the keyboard).
export function getAiVsAiSetupRects(canvas) {
  _markSidebar()
  return getVerticalMenuLayout(canvas, [
    { id: "p1char", label: "P1 FIGHTER" },
    { id: "p1diff", label: "P1 AI" },
    { id: "p2char", label: "P2 FIGHTER" },
    { id: "p2diff", label: "P2 AI" },
    { id: "map", label: "MAP" },
    { id: "matches", label: "MATCHES" },
    { id: "speed",  label: "SPEED" },
    { id: "start",  label: "START",  subLabel: "Begin the AI-vs-AI run" },
    { id: "back",   label: "BACK",   subLabel: "Return to mode select" }
  ])
}

function _nameForKey(roster, key) {
  const r = (roster || []).find(c => (c.key || c.rosterKey) === key)
  return r ? (r.name || key) : (key || "?")
}

export function drawAiVsAiSetupScreen(ctx, canvas, cfg = {}, roster = [], selectedIndex = 0) {
  _mkAdvance()
  ctx.clearRect(0, 0, ...Object.values(getCanvasSize(canvas)))
  drawMkAmbientBackdrop(ctx, canvas, { top: "#0a0f1e", bottom: "#101f38" })
  drawHeader(ctx, canvas, "AI vs AI", "Two CPUs fight automatically — every move is logged")

  const speeds = [1, 2, 4, 8]
  const valueFor = (id) => {
    switch (id) {
      case "p1char": return _nameForKey(roster, cfg.p1Key)
      case "p1diff": return (cfg.p1Diff || "").toUpperCase()
      case "p2char": return _nameForKey(roster, cfg.p2Key)
      case "p2diff": return (cfg.p2Diff || "").toUpperCase()
      case "map": return cfg.stageName || "ROTATE (every map)"
      case "matches": return String(cfg.matches)
      case "speed":  return `${speeds[cfg.speedIndex] || 1}×`
      default: return null
    }
  }
  const accentFor = (id) =>
    id === "start" ? "#7CFC98" :
    (id === "p1char" || id === "p1diff") ? "#7dd3fc" :
    (id === "p2char" || id === "p2diff") ? "#fca5a5" : "#8fb3ff"

  getAiVsAiSetupRects(canvas).forEach((b, i) => {
    const val = valueFor(b.id)
    const label = val != null ? `${b.label}:  ${val}` : b.label
    const sub = (b.id === "p1char" || b.id === "p2char") ? "Click / Enter → character select (both fighters, skins, then map)"
      : b.id === "map" ? "Click / Enter → map select · ◀ ▶ picked map ↔ rotate"
      : val != null ? "◀ ▶ or click to change" : b.subLabel
    drawMkButton(ctx, b, { label, subLabel: sub, active: i === selectedIndex, accent: accentFor(b.id), id: `aivsai:${b.id || i}` })
  })
  drawFooterHint(ctx, canvas, "↑↓ select · Enter / click a FIGHTER or MAP row to pick it · ◀▶ change values · Esc back")
}

// ── AI vs AI RUN-COMPLETE SUMMARY ────────────────────────────────────────────
export function getAiVsAiSummaryRects(canvas) {
  _markSidebar()
  return getVerticalMenuLayout(canvas, [
    { id: "json",  label: "DOWNLOAD JSON", subLabel: "Full move-by-move log" },
    { id: "csv",   label: "DOWNLOAD CSV",  subLabel: "Flat event table (training-ready)" },
    { id: "again", label: "RUN AGAIN",     subLabel: "Back to AI-vs-AI setup" },
    { id: "menu",  label: "MAIN MENU",     subLabel: "Leave spectator mode" }
  ])
}

export function drawAiVsAiSummaryScreen(ctx, canvas, exp = {}, selectedIndex = 0) {
  _mkAdvance()
  ctx.clearRect(0, 0, ...Object.values(getCanvasSize(canvas)))
  drawMkAmbientBackdrop(ctx, canvas, { top: "#0a0f1e", bottom: "#101f38" })
  const s = exp.summary || { totalMatches: 0, wins: {}, byMethod: {} }
  drawHeader(ctx, canvas, "RUN COMPLETE", `${s.totalMatches} matches simulated`)

  const { width: w } = getCanvasSize(canvas)
  const wins = s.wins || {}
  const meth = s.byMethod || {}
  const line = `P1 wins: ${wins.p1 || 0}   ·   P2 wins: ${wins.p2 || 0}   ·   Draws: ${wins.draw || 0}`
  const line2 = Object.entries(meth).map(([k, v]) => `${k}: ${v}`).join("   ·   ") || "—"
  drawCenteredText(ctx, line, w / 2, 150, { font: "700 20px Arial", fill: "#e2e8f0" })
  drawSubText(ctx, `Endings — ${line2}`, w / 2, 178, { font: "15px Arial", fill: "rgba(220,230,255,0.72)" })

  getAiVsAiSummaryRects(canvas).forEach((b, i) => {
    drawMkButton(ctx, b, { label: b.label, subLabel: b.subLabel, active: i === selectedIndex,
      accent: b.id === "json" || b.id === "csv" ? "#7CFC98" : "#8fb3ff", id: `aivsaisum:${b.id || i}` })
  })
  drawFooterHint(ctx, canvas, "Logs also auto-downloaded when the run finished · click to re-download")
}

// FREE-FOR-ALL slot assignment — decide who drives each slot: a local human device or a CPU
// (with a difficulty). One click-to-cycle row per slot + CONTINUE / BACK. Slot rows carry
// `slot` (0-based); action buttons carry a string id. Mirrors the team-select layout.
export function getFFASlotSelectRects(canvas, playerCount = 3) {
  _markSidebar()
  const items = []
  for (let i = 0; i < playerCount; i++) items.push({ id: `slot${i}`, slot: i, label: `P${i + 1}`, subLabel: "" })
  items.push({ id: "continue", label: "CONTINUE", subLabel: "On to team assignment" })
  items.push({ id: "back",     label: "BACK",     subLabel: "Return to fighter select" })
  return getVerticalMenuLayout(canvas, items)
}

// Friendly name for the human device that would drive a slot (keyboards first, then pads).
function ffaSlotDeviceName(slot) {
  return slot === 0 ? "P1 keyboard" : slot === 1 ? "P2 keyboard" : `P${slot + 1} controller`
}

// Per-slot FFA color coding — mirrors game.js FFA_BAR_COLORS so the select screens match the in-match bars.
const FFA_SLOT_ACCENTS = ["#38bdf8", "#f87171", "#4ade80", "#facc15"]

export function drawFFASlotSelectScreen(ctx, canvas, playerCount = 3, aiSlots = [], charKeys = [], deviceCount = 2, selectedIndex = 0) {
  _mkAdvance()
  ctx.clearRect(0, 0, ...Object.values(getCanvasSize(canvas)))
  drawMkAmbientBackdrop(ctx, canvas, { top: "#0a0f1e", bottom: "#101f38" })
  drawHeader(ctx, canvas, "ASSIGN PLAYERS", "Click a slot to cycle Human ↔ CPU and pick a difficulty")
  let aiCount = 0
  getFFASlotSelectRects(canvas, playerCount).forEach((b, i) => {
    if (b.slot != null) {
      const diff    = aiSlots[b.slot] || null
      const forced  = b.slot >= deviceCount                 // no device for this slot → must be CPU
      const who     = diff ? `CPU (${diff.toUpperCase()})` : `HUMAN — ${ffaSlotDeviceName(b.slot)}`
      if (diff) aiCount++
      const sub     = forced ? "No device — click to change CPU difficulty"
                             : "Click to cycle Human / CPU difficulties"
      drawMkButton(ctx, b, { label: `P${b.slot + 1}  ${charKeys[b.slot] || "?"}  →  ${who}`, subLabel: sub, active: i === selectedIndex, accent: diff ? "#fbbf24" : "#8fb3ff", id: `ffaslot:${i}` })
    } else {
      drawMkButton(ctx, b, { label: b.label, subLabel: b.subLabel, active: i === selectedIndex, id: `ffaslot:${i}` })
    }
  })
  drawFooterHint(ctx, canvas, `${aiCount} CPU · ${playerCount - aiCount} human  ·  slots without a device default to CPU`)
}

// FREE-FOR-ALL team assignment — one toggle row per slot + START / NO-TEAMS / BACK.
// Slot rows carry `slot` (0-based); action buttons carry a string id.
export function getFFATeamSelectRects(canvas, playerCount = 3) {
  _markSidebar()
  const items = []
  for (let i = 0; i < playerCount; i++) items.push({ id: `slot${i}`, slot: i, label: `P${i + 1}`, subLabel: "" })
  items.push({ id: "start",   label: "START MATCH", subLabel: "Begin the team battle" })
  items.push({ id: "noteams", label: "NO TEAMS",    subLabel: "Play a pure free-for-all instead" })
  items.push({ id: "back",    label: "BACK",        subLabel: "Return to fighter select" })
  return getVerticalMenuLayout(canvas, items)
}

export function drawFFATeamSelectScreen(ctx, canvas, playerCount = 3, teams = [], charKeys = [], selectedIndex = 0, teamColors = {}) {
  _mkAdvance()
  ctx.clearRect(0, 0, ...Object.values(getCanvasSize(canvas)))
  drawMkAmbientBackdrop(ctx, canvas, { top: "#0a0f1e", bottom: "#0f2740" })
  drawHeader(ctx, canvas, "ASSIGN TEAMS", "Click a player to switch their team (uneven splits are fine)")
  getFFATeamSelectRects(canvas, playerCount).forEach((b, i) => {
    if (b.slot != null) {
      const team = teams[b.slot] || "A"
      const col = teamColors[team] || "#94a3b8"
      // team color drives the row accent (metallic edge/glow) — same color coding, upgraded look.
      drawMkButton(ctx, b, { label: `P${b.slot + 1}  ${charKeys[b.slot] || "?"}  →  TEAM ${team}`, subLabel: "Click to toggle A / B", active: i === selectedIndex, accent: col, id: `ffateam:${i}` })
      // team swatch on the right of the row (beveled, matches language)
      ctx.save(); _bevelPath(ctx, b.x + b.w - 36, b.y + b.h / 2 - 11, 22, 22, 5); ctx.fillStyle = col; ctx.fill()
      ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1.5; _bevelPath(ctx, b.x + b.w - 36, b.y + b.h / 2 - 11, 22, 22, 5); ctx.stroke(); ctx.restore()
    } else {
      drawMkButton(ctx, b, { label: b.label, subLabel: b.subLabel, active: i === selectedIndex, id: `ffateam:${i}` })
    }
  })
  const counts = ["A", "B"].map(t => `${t}: ${teams.slice(0, playerCount).filter(x => x === t).length}`).join("   ")
  drawFooterHint(ctx, canvas, `${counts}  ·  friendly fire is OFF — teammates can't damage each other`)
}

// FREE-FOR-ALL setup — pick player count (3 or 4). Entries above the device cap are locked.
export function getFFASetupRects(canvas, maxPlayers = 4) {
  _markSidebar()
  return getVerticalMenuLayout(canvas, [
    { id: "p3",   count: 3, label: "3 PLAYERS", subLabel: "Three-way free-for-all",  locked: maxPlayers < 3, lockNote: "Needs another controller" },
    { id: "p4",   count: 4, label: "4 PLAYERS", subLabel: "Four-way free-for-all",   locked: maxPlayers < 4, lockNote: "Needs another controller" },
    { id: "back", label: "BACK", subLabel: "Return to mode select" }
  ])
}

// TOWER TIER SELECT — 5 tiers by floor count (labels mirror game.js TOWER_TIERS ids).
export function getTowerSelectRects(canvas) {
  _markSidebar()
  return getVerticalMenuLayout(canvas, [
    { id: "tier1", label: "TIER 1", subLabel: "3 opponents"                       },
    { id: "tier2", label: "TIER 2", subLabel: "10 opponents"                      },
    { id: "tier3", label: "TIER 3", subLabel: "25 opponents"                      },
    { id: "tier4", label: "TIER 4", subLabel: "40 opponents"                      },
    { id: "tier5", label: "TIER 5", subLabel: "INFINITE — difficulty escalates"   },
    { id: "back",  label: "BACK",   subLabel: "Return to mode select"             }
  ])
}

export function getAIDifficultyRects(canvas) {
  _markSidebar()
  return getVerticalMenuLayout(canvas, [
    { id: "easy",       label: "EASY",       subLabel: "Low pressure, simple AI"    },
    { id: "adaptive",   label: "ADAPTIVE",   subLabel: "Learns and responds"        },
    { id: "impossible", label: "IMPOSSIBLE", subLabel: "Aggressive and relentless"  },
    { id: "master",     label: "MASTER",     subLabel: "Knows every move: punishes, anti-airs, real combos" },
    { id: "back",       label: "BACK",       subLabel: "Return to mode select"      }
  ])
}

export function getUniverseCardRects(canvas, universes = []) {
  universes = normalizeToArray(universes)
  return getGridLayout(universes.length, canvas, UNIVERSE_GRID_OPTS)   // scroll-aware (scrollKey "universe")
}

export function getCharacterCardRects(canvas, roster = [], opts = CHAR_GRID_OPTS) {
  roster = normalizeToArray(roster)
  return getGridLayout(roster.length, canvas, opts)   // scroll-aware (scrollKey "chars"); opts reserves the detail panel on main select
}

export function getStageCardRects(canvas, stages = []) {
  stages = normalizeToArray(stages)
  const n = Math.max(1, stages.length)
  const { width: w, height: h } = getCanvasSize(canvas)
  const startY = 160, gap = 22, botMargin = 60
  const availH = Math.max(240, h - startY - botMargin)
  // Adaptive grid: keep the classic 3-column look for a small list, but WIDEN to more columns (and shrink
  // the cards) as the stage list grows so every stage stays visible on one screen — no scrolling needed.
  // Both the renderer and the click hit-test call this, so selection tracks the layout automatically.
  let cols = 3
  while (cols < 6 && (availH - (Math.ceil(n / cols) - 1) * gap) / Math.ceil(n / cols) < 100) cols++
  const rows  = Math.ceil(n / cols)
  const cardH = Math.min(120, (availH - (rows - 1) * gap) / rows)
  const cardW = Math.min(310, (Math.min(w, 1440) - (cols + 1) * gap) / cols)
  return getGridLayout(n, canvas, { cols, cardW, cardH, gap, startY })
}

// ─────────────────────────────────────────────
// START SCREEN
// ─────────────────────────────────────────────
export function drawStartScreen(ctx, canvas) {
  _mkAdvance()
  const { width: w, height: h } = getCanvasSize(canvas)
  const cx = w / 2, cy = h / 2
  ctx.clearRect(0, 0, w, h)
  const rects = getStartMenuRects(canvas)
  const [playButton, friendButton] = rects

  const hasArt = startScreenImage.complete && startScreenImage.naturalWidth > 0
  if (hasArt) {
    // The key art already carries the logo — show it big and clean: crop its inner frame, cover-fit, slow drift.
    const k = startScreenImage.naturalWidth / 1000
    const sx = 57 * k, sy = 45 * k, sw = 886 * k, sh = 476 * k
    const zoom = 1.04 + 0.02 * Math.sin(_mkFrame * 0.004)
    const portrait = h > w * 1.1
    if (portrait) drawRiftAmbientBackdrop(ctx, canvas, { top: "#04060f", bottom: "#120a22" })
    // landscape: cover the screen; portrait (phone): fit the width so the whole logo stays on screen
    const sc = (portrait ? (w / sw) * 1.12 : Math.max(w / sw, h / sh)) * zoom
    const dw = sw * sc, dh = sh * sc
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"
    ctx.drawImage(startScreenImage, sx, sy, sw, sh, cx - dw / 2 + Math.sin(_mkFrame * 0.003) * 6, cy - dh / 2 - h * 0.03, dw, dh)
    ctx.restore()
    drawVignette(ctx, canvas, 0.55)
  } else {
    drawRiftAmbientBackdrop(ctx, canvas, { top: "#04060f", bottom: "#120a22" })
    ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle"
    const ts = Math.floor(Math.max(54, w * 0.06))
    try { ctx.letterSpacing = "3px" } catch (_) {}
    ctx.font = _titleFont(800, ts)
    const vg = ctx.createLinearGradient(0, cy - 96 - ts / 2, 0, cy - 96 + ts / 2)
    vg.addColorStop(0, "#ffffff"); vg.addColorStop(1, _THEME.accent)
    ctx.shadowBlur = 30; ctx.shadowColor = _accentRGBA(0.6); ctx.fillStyle = vg
    ctx.fillText("MULTIVERSE SMASH", cx, cy - 96)
    ctx.shadowBlur = 0; ctx.font = _titleFont(600, Math.max(24, w * 0.02)); try { ctx.letterSpacing = "14px" } catch (_) {}
    ctx.fillStyle = "#dfe8ff"; ctx.fillText("ULTIMATE", cx, cy - 30)
    ctx.restore()
  }

  // Bottom dock: a dark glass band the buttons sit on (also hides the art's baked "PRESS START" pill).
  const top = Math.min(...rects.map(r => r.y)) - 26
  const dock = ctx.createLinearGradient(0, top - 70, 0, h)
  dock.addColorStop(0, "rgba(3,5,12,0)"); dock.addColorStop(0.42, "rgba(3,5,12,0.93)"); dock.addColorStop(1, "rgba(3,5,12,0.97)")
  ctx.fillStyle = dock; ctx.fillRect(0, top - 70, w, h - top + 70)
  // soak up the art's baked pill that sits between the two buttons
  if (friendButton && playButton.y === friendButton.y) {
    const mx = (playButton.x + playButton.w + friendButton.x) / 2, my = playButton.y + playButton.h / 2
    const blob = ctx.createRadialGradient(mx, my, 4, mx, my, playButton.w * 0.55)
    blob.addColorStop(0, "rgba(3,5,12,1)"); blob.addColorStop(0.6, "rgba(3,5,12,0.85)"); blob.addColorStop(1, "rgba(3,5,12,0)")
    ctx.fillStyle = blob; ctx.fillRect(mx - playButton.w, my - playButton.h, playButton.w * 2, playButton.h * 2)
  }
  // accent rail along the dock's top edge
  const rail = ctx.createLinearGradient(0, 0, w, 0)
  rail.addColorStop(0, "rgba(255,138,196,0)"); rail.addColorStop(0.3, "rgba(255,138,196,0.7)"); rail.addColorStop(0.7, "rgba(74,213,255,0.7)"); rail.addColorStop(1, "rgba(74,213,255,0)")
  ctx.fillStyle = rail; ctx.fillRect(0, top, w, 1.5)

  drawMkButton(ctx, playButton, { label: "PLAY", subLabel: "Enter the multiverse", active: true, accent: "#ff8ac4", id: "start:play" })
  if (friendButton) drawMkButton(ctx, friendButton, { label: "PLAY WITH A FRIEND", subLabel: "Send a link — they join on the same Wi-Fi", active: false, accent: "#4ad5ff", id: "start:friend" })

  // "PRESS START" blink under the dock.
  const blink = 0.45 + 0.55 * Math.abs(Math.sin(_mkFrame * 0.05))
  ctx.save(); ctx.globalAlpha = blink
  ctx.font = _titleFont(600, 11); ctx.textAlign = "center"; ctx.textBaseline = "middle"
  try { ctx.letterSpacing = "5px" } catch (_) {}
  ctx.fillStyle = "rgba(225,235,255,0.9)"; ctx.fillText("PRESS ENTER OR CLICK PLAY", cx, h - 26)
  ctx.restore()
}

// ─────────────────────────────────────────────
// START INFO PANEL
// Cycling fighter spotlight + control legends shown on the title screen.
// data = { fighters: [{name,universe,type,hp,speed,hint}], p1Controls }
// ─────────────────────────────────────────────
function drawControlList(ctx, x, y, w, h, title, accent, rows) {
  drawPanel(ctx, x, y, w, h, { fill: "rgba(8,14,30,0.78)", stroke: accent, lineWidth: 2, radius: 14 })
  drawCenteredText(ctx, title, x + 16, y + 26, { font: "800 15px Arial", fill: accent, align: "left", baseline: "middle" })
  ctx.save()
  ctx.font = "13px Arial"
  ctx.textBaseline = "middle"
  let ry = y + 52
  for (const [label, value] of rows) {
    ctx.textAlign = "left"
    ctx.fillStyle = "rgba(220,230,255,0.72)"
    ctx.fillText(label, x + 16, ry)
    ctx.textAlign = "right"
    ctx.fillStyle = "#ffffff"
    ctx.fillText(value, x + w - 16, ry)
    ry += 21
  }
  ctx.restore()
}

export function drawStartInfoPanel(ctx, canvas, data = {}) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const fighters = normalizeToArray(data.fighters)
  const c = data.p1Controls || {}
  const up = (s) => String(s || "—").toUpperCase()

  // ── Fighter spotlight (left) — auto-cycles through the roster ──
  if (fighters.length) {
    const idx = Math.floor(performance.now() / 2600) % fighters.length
    const f   = fighters[idx]
    const pw  = clamp(w * 0.26, 270, 360)
    const ph  = 212
    const px  = 28
    const py  = h * 0.5 - ph * 0.5 + 30

    drawPanel(ctx, px, py, pw, ph, { fill: "rgba(8,14,30,0.78)", stroke: "rgba(130,170,255,0.5)", lineWidth: 2, radius: 16 })
    drawCenteredText(ctx, "FIGHTER SPOTLIGHT", px + 18, py + 26, { font: "800 14px Arial", fill: "#8fb3ff", align: "left", baseline: "middle" })
    drawCenteredText(ctx, f.name, px + 18, py + 58, { font: "800 24px Arial", fill: "#ffffff", align: "left", baseline: "middle" })
    drawCenteredText(ctx, `${f.universe}${f.universe && f.type ? "  •  " : ""}${f.type}`, px + 18, py + 84, { font: "13px Arial", fill: "rgba(220,230,255,0.72)", align: "left", baseline: "middle" })

    // HP + SPEED bars
    const barX = px + 18, barW = pw - 36
    const drawStat = (label, val, max, color, yy) => {
      drawCenteredText(ctx, label, barX, yy, { font: "700 12px Arial", fill: "rgba(220,230,255,0.8)", align: "left", baseline: "middle" })
      ctx.fillStyle = "rgba(255,255,255,0.12)"; fillRoundRect(ctx, barX + 64, yy - 7, barW - 64, 12, 6)
      ctx.fillStyle = color; fillRoundRect(ctx, barX + 64, yy - 7, (barW - 64) * clamp(val / max, 0, 1), 12, 6)
      drawCenteredText(ctx, String(val), barX + barW, yy - 22, { font: "700 12px Arial", fill: "#fff", align: "right", baseline: "middle" })
    }
    drawStat("HEALTH", f.hp, 1500, "#ff7a7a", py + 122)
    drawStat("SPEED", f.speed, 12, "#7fe0ff", py + 152)
    if (f.hint) drawCenteredText(ctx, `★ ${f.hint}`, px + 18, py + 184, { font: "italic 13px Arial", fill: "rgba(255,220,150,0.9)", align: "left", baseline: "middle" })
    drawCenteredText(ctx, `${idx + 1}/${fighters.length}`, px + pw - 16, py + 26, { font: "700 12px Arial", fill: "rgba(220,230,255,0.5)", align: "right", baseline: "middle" })
  }

  // ── Control legends (right) — P1 keyboard + P2 controller ──
  const cw = clamp(w * 0.24, 250, 320)
  const cx = w - cw - 28
  const kbRows = [
    ["Move",          `${up(c.left)} / ${up(c.right)}`],
    ["Jump / Up",     up(c.up)],
    ["Crouch / Block",up(c.down)],
    ["Light",         up(c.light)],
    ["Heavy",         up(c.heavy)],
    ["Special",       up(c.special)],
    ["Ultimate",      up(c.ultimate)],
    ["Dash",          up(c.dash)],
    ["Grab",          up(c.grab)]
  ]
  // Controller glyphs match the actually-connected pad (Part 3 #26) — Xbox A/B/X/Y + LB/RB/LT/RT,
  // PlayStation ✕/○/□/△ + L1/R1/L2/R2, Switch, or a generic fallback when no pad is present.
  const G = padGlyphs()
  const padRows = controlsOverlayPadRows(G)   // generated from padLayout.js PAD_LAYOUT — never hand-written
  const kbH = 52 + kbRows.length * 21 + 10
  const padH = 52 + padRows.length * 21 + 10
  const totalH = kbH + padH + 14
  let cy = clamp(h * 0.5 - totalH * 0.5 + 30, 90, h - totalH - 20)
  drawControlList(ctx, cx, cy, cw, kbH, "PLAYER 1 — KEYBOARD", "#7fd3ff", kbRows)
  drawControlList(ctx, cx, cy + kbH + 14, cw, padH, `PLAYER 2 — ${G.label.toUpperCase()}`, "#ff9f9f", padRows)
  drawCenteredText(ctx, "Toggle keyboard/controller in SETTINGS", cx + cw / 2, cy + totalH + 6, { font: "12px Arial", fill: "rgba(220,230,255,0.6)" })
}

// Controller rows of the controls overlay above — exported so controls_help.test.mjs can prove they match
// the live pad mapping. Generated from padLayout.js; there is no hand-written copy.
export function controlsOverlayPadRows(G = padGlyphs()) { return padHelpRows(G, { jumpOnUp: jumpOnUp(2) }) }   // the overlay's pad column is Player 2

// ─────────────────────────────────────────────
// BEN 10 — OMNITRIX LOADOUT SELECT (pick 5 aliens)
// ─────────────────────────────────────────────
function alienCardMetrics(canvas) {
  const { width: w } = getCanvasSize(canvas)
  const gap   = 12
  const cols  = 6     // 6 × 100 px rows: room for each alien's profile picture (24 aliens still fit without scrolling)
  const cardW = clamp((Math.min(w, 1280) * 0.92 - (cols - 1) * gap) / cols, 96, 196)
  const cardH = 100
  return { gap, cols, cardW, cardH, startY: 168 }
}

// Scroll-aware layout opts for the Omnitrix grid. bottomMargin clears the BACK/CONFIRM buttons
// (h-56-28) so a scrolled bottom row never hides under them. scrollKey engages the shared grid
// scroller — while the aliens fit (the norm) maxOffset is 0 and it behaves exactly as before, but it
// auto-scrolls the instant the art-backed roster overflows. Nothing here is hardcoded to a row count.
export function alienGridOpts(canvas) {
  const { gap, cols, cardW, cardH, startY } = alienCardMetrics(canvas)
  return { cols, cardW, cardH, gap, startY, bottomMargin: 100, scrollKey: "aliens" }
}
export function getAlienSelectCardRects(canvas, aliens = []) {
  aliens = normalizeToArray(aliens)
  return getGridLayout(aliens.length, canvas, alienGridOpts(canvas))
}

export function getAlienSelectButtons(canvas) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const bw = 200, bh = 56, gap = 24
  const y = h - bh - 28
  return [
    { id: "back",    label: "BACK",    x: w / 2 - bw - gap / 2, y, w: bw, h: bh },
    { id: "confirm", label: "CONFIRM", x: w / 2 + gap / 2,      y, w: bw, h: bh }
  ]
}

export function drawAlienSelectScreen(ctx, canvas, options = {}) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const aliens = normalizeToArray(options.aliens)
  const draft  = normalizeToArray(options.draft)
  const player = options.player || 1
  // Per-slot transform combos (labels), passed in from game.js (single source of truth). slotCap =
  // how many slots the input system supports. Both data-driven — NOTHING hardcoded to 5.
  const slotCombos = normalizeToArray(options.slotCombos)
  const slotCap    = options.slotCap || slotCombos.length || 5

  // Max loadout = min(slots the system supports, forms that actually have art). Grows automatically.
  const maxPick = Math.min(slotCap, Math.max(1, aliens.length))
  // When there aren't more forms than slots, there's no real sub-choice to make — every available form
  // just gets a slot. Present it honestly as an auto-assigned slot list, not a "pick fewer" puzzle.
  const autoFill = aliens.length <= maxPick

  _mkAdvance()
  ctx.clearRect(0, 0, w, h)
  drawMkAmbientBackdrop(ctx, canvas, { top: "#0a1810", bottom: "#16241a" })
  const sub = autoFill
    ? `${aliens.length} form${aliens.length === 1 ? "" : "s"} available — auto-assigned to slots (click to reorder). Slot order = transform combo.`
    : `Pick up to ${maxPick} aliens  (${draft.length}/${maxPick}) — pick order = slot = transform combo`
  drawHeader(ctx, canvas, `PLAYER ${player} — OMNITRIX SLOTS`, sub)

  const rects = getAlienSelectCardRects(canvas, aliens)
  const mouse = options.mouse
  const hoverIdx = mouse ? rects.findIndex(r => r && _inRect(mouse.x, mouse.y, r)) : -1
  // Clip the cards to the scrollable band so a scrolled row never overdraws the header/buttons.
  const vp = getGridViewport(canvas, alienGridOpts(canvas))
  ctx.save()
  ctx.beginPath(); ctx.rect(0, vp.top - 2, w, (vp.bottom - vp.top) + 4); ctx.clip()
  const drawAlienCard = (i) => {
    const a = aliens[i], r = rects[i]
    if (!r) return
    const slot = draft.indexOf(a.key)
    const picked = slot >= 0
    const accent = picked ? "#22c55e" : (a.color || _MK_ACCENT)   // picked = Omnitrix green; else the alien's own color
    const st = _cardState(`alien:${a.key}`)
    const target = (i === hoverIdx || picked) ? 1 : 0
    st.hover += (target - st.hover) * 0.35
    if (Math.abs(st.hover - target) < 0.01) st.hover = target
    const scale = 1 + st.hover * 0.05, cx = r.x + r.w / 2, cy = r.y + r.h / 2
    ctx.save()
    if (scale !== 1) { ctx.translate(cx, cy); ctx.scale(scale, scale); ctx.translate(-cx, -cy) }
    // metallic card
    _bevelPath(ctx, r.x, r.y, r.w, r.h, 10)
    ctx.fillStyle = picked ? _withAlpha(accent, 0.28) : (st.hover > 0.01 ? _withAlpha(a.color || _MK_ACCENT, 0.18 * st.hover) : "rgba(16,22,26,0.82)"); ctx.fill()
    _bevelPath(ctx, r.x, r.y, r.w, r.h, 10)
    if (st.hover > 0.01) { const pulse = 0.6 + 0.4 * Math.sin(_mkFrame * 0.18); ctx.shadowBlur = (8 + 14 * pulse) * st.hover; ctx.shadowColor = accent }
    ctx.strokeStyle = (picked || st.hover > 0.01) ? accent : "rgba(255,255,255,0.14)"; ctx.lineWidth = picked ? 3 : 2; ctx.stroke(); ctx.shadowBlur = 0
    // profile picture (alienPortraits.js) in a beveled frame; the old colour swatch while it loads / if missing
    const pic = getAlienPortrait(a.key), ps = r.h - 12, px = r.x + 6, py = r.y + 6
    if (pic) {
      ctx.save(); _bevelPath(ctx, px, py, ps, ps, 6); ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fill(); ctx.clip()
      ctx.drawImage(pic, px, py, ps, ps); ctx.restore()
      _bevelPath(ctx, px, py, ps, ps, 6); ctx.strokeStyle = _withAlpha(a.color || "#888", 0.9); ctx.lineWidth = 2; ctx.stroke()
    } else { _bevelPath(ctx, r.x + 8, r.y + r.h / 2 - 9, 18, 18, 4); ctx.fillStyle = a.color || "#888"; ctx.fill() }
    const tx = pic ? px + ps + 8 : r.x + 34, tw = r.x + r.w - 6 - tx
    let nf = 13; ctx.font = `700 ${nf}px Arial`; while (nf > 9 && ctx.measureText(a.name).width > tw) { nf--; ctx.font = `700 ${nf}px Arial` }
    drawCenteredText(ctx, a.name, tx, r.y + r.h / 2 - 6, { font: `700 ${nf}px Arial`, fill: "#fff", align: "left", baseline: "middle" })
    if (picked) {
      const combo = slotCombos[slot]
      if (combo) { const ct = `Charge + ${combo}`; let cf = 10; ctx.font = `600 ${cf}px Arial`; while (cf > 7 && ctx.measureText(ct).width > tw) { cf--; ctx.font = `600 ${cf}px Arial` }
        drawCenteredText(ctx, ct, tx, r.y + r.h / 2 + 11, { font: `600 ${cf}px Arial`, fill: "#86efac", align: "left", baseline: "middle" }) }
      ctx.fillStyle = "#052e16"; ctx.beginPath(); ctx.arc(r.x + r.w - 16, r.y + 16, 11, 0, Math.PI * 2); ctx.fill()
      drawCenteredText(ctx, String(slot + 1), r.x + r.w - 16, r.y + 16, { font: "800 13px Arial", fill: "#bbf7d0" })
    }
    ctx.restore()
  }
  // two-pass: idle cards first, hovered/picked (scaled + glowing) on top
  aliens.forEach((_, i) => { if (i !== hoverIdx && draft.indexOf(aliens[i]?.key) < 0) drawAlienCard(i) })
  aliens.forEach((_, i) => { if (i === hoverIdx || draft.indexOf(aliens[i]?.key) >= 0) drawAlienCard(i) })
  ctx.restore()
  drawGridScrollbar(ctx, getGridScrollbar(aliens.length, canvas, alienGridOpts(canvas)))

  // buttons
  const buttons = getAlienSelectButtons(canvas)
  for (const b of buttons) {
    const enabled = b.id !== "confirm" || draft.length >= 1
    drawMkButton(ctx, b, { label: b.label, active: enabled && (mouse ? _inRect(mouse.x, mouse.y, b) : false), accent: enabled ? "#86efac" : "#555", id: `alienbtn:${b.id}`, locked: !enabled })
  }
  drawFooterHint(ctx, canvas, "Click to add / remove / reorder slots • each alien has its own moveset • transform in-fight: hold Charge + the slot's direction")
}

// ─────────────────────────────────────────────
// MAIN MENU (after pressing PLAY on the title)
// ─────────────────────────────────────────────
// MAIN MENU SCROLL: 15 buttons don't fit at the 46px minimum row height, so the list scrolls (mouse wheel, or it
// follows the keyboard / pad selection) inside the band between the header and the footer.
let _mainMenuScroll = 0
const _MM_BOTTOM = 62
// Poster layout (#8 + #1): slanted title top-left, a big-word list under it, the player's main on the right.
function _mainMenuGeo(canvas) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const narrow = w < 760 || h > w
  const pad = narrow ? 20 : clamp(w * 0.045, 28, 72)
  const T = narrow ? clamp(w * 0.13, 40, 76) : clamp(Math.min(h * 0.11, w * 0.075), 44, 104)
  const titleY = (narrow ? 112 : 70) + T * 0.86
  const titleBottom = titleY + T * 0.9 + T * 0.14
  const top = titleBottom + 34
  const listW = narrow ? Math.min(w - 40, 520) : clamp(w * 0.34, 300, 480)
  const listX = narrow ? w / 2 - listW / 2 : pad
  return { w, h, narrow, pad, T, titleY, top, listX, listW }
}
let _xpSlot = null
export function mainMenuXpSlot() { return _xpSlot }   // where game.js draws the LV / XP pill (top bar)
function _mainMenuBand(canvas) { const g = _mainMenuGeo(canvas); return { top: g.top, bottom: g.h - _MM_BOTTOM } }
export function scrollMainMenu(dy, canvas) { _mainMenuScroll += dy; getMainMenuRects(canvas) }
export function getMainMenuRects(canvas) {
  const rects = _mainMenuRectsRaw(canvas), band = _mainMenuBand(canvas), last = rects[rects.length - 1]
  const max = Math.max(0, last.y + last.h - band.bottom)
  _mainMenuScroll = Math.max(0, Math.min(max, _mainMenuScroll))
  for (const r of rects) { r.y -= _mainMenuScroll; r.scrollMax = max }
  return rects
}
function _mainMenuRectsRaw(canvas) {
  const items = [
    { id: "play",     label: "PLAY",      subLabel: "Training • VS CPU • 2 Player • Tower" },
    { id: "devcode",  label: "DEV CODE",  subLabel: isFullyUnlocked() ? "✓ Everything unlocked (session only)" : "Enter unlock code" },
    { id: "profile",  label: "PROFILE",   subLabel: "Your Big-Five reading + UI appearance" },
    { id: "controlsLab", label: "CONTROLS", subLabel: "Controls Lab — moves, Tutorial, Academy & Combo Trials" },
    { id: "settings", label: "SETTINGS",  subLabel: "Keyboard / controller setup"         },
    { id: "credits",  label: "CREDITS",   subLabel: "Art, audio & attribution"            },
    { id: "back",     label: "BACK",      subLabel: "Return to title"                     }
  ]
  const g = _mainMenuGeo(canvas), avail = g.h - _MM_BOTTOM - g.top
  const rh = clamp(avail / items.length, 40, 62)
  return items.map((it, i) => ({ ...it, locked: !!it.locked, lockNote: it.lockNote || "", x: g.listX, y: g.top + i * rh, w: g.listW, h: rh - 4 }))
}

// ── MENU AMBIENT PARTICLES (Part 3 #1) — drifting motes/embers in the Void Sovereign palette
// (silver-violet), rising slowly with a gentle twinkle. Purely cosmetic backdrop layer; module-level
// state persists across frames. Additive blend so they read as soft light, not solid dots.
const _menuParticles = []
let _menuParticlesW = 0, _menuParticlesH = 0
// _VOID_PALETTE is now theme-driven (declared up top, reassigned by _syncTheme) so menu motes
// recolour with the active theme. Kept the name for the existing spawn/draw call-sites.
function _spawnMenuParticle(w, h, anywhere) {
  const hero = Math.random() < 0.16                      // a few larger "hero" motes for depth
  return {
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : h + 8,
    r: (hero ? 3.4 : 1.5) + Math.random() * (hero ? 3.6 : 3.0),
    vy: -(0.16 + Math.random() * 0.7),                   // livelier rise
    vx: (Math.random() - 0.5) * 0.3,
    sway: 0.35 + Math.random() * 0.7,                    // wider horizontal drift amplitude
    swayF: 0.03 + Math.random() * 0.05,                  // per-mote sway frequency (varied so paths differ)
    seed: Math.random() * Math.PI * 2,                   // motion phase seed (swirl / flutter / jitter)
    life: 0, ttl: 300 + Math.random() * 420,
    color: _VOID_PALETTE[Math.floor(Math.random() * _VOID_PALETTE.length)],
    tw: Math.random() * Math.PI * 2,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.06
  }
}
// Draw one mote in the active theme's MOTIF shape (ctx already translated to the mote centre).
function _drawMote(ctx, motif, r, rot) {
  ctx.rotate(rot)
  switch (motif) {
    case "spark": {                                       // 4-point ki sparkle (Dragon Ball / hero energy)
      const L = r * 2.6, s = r * 0.42
      ctx.beginPath(); ctx.moveTo(0, -L); ctx.lineTo(s, -s); ctx.lineTo(L, 0); ctx.lineTo(s, s)
      ctx.lineTo(0, L); ctx.lineTo(-s, s); ctx.lineTo(-L, 0); ctx.lineTo(-s, -s); ctx.closePath(); ctx.fill(); break
    }
    case "petal":                                         // soft blossom petal (Bleach / Demon Slayer / Sakura)
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.7, r * 1.55, 0, 0, Math.PI * 2); ctx.fill(); break
    case "leaf":                                          // pointed leaf (Naruto)
      ctx.beginPath(); ctx.moveTo(0, -r * 1.7); ctx.quadraticCurveTo(r * 1.15, 0, 0, r * 1.7); ctx.quadraticCurveTo(-r * 1.15, 0, 0, -r * 1.7); ctx.closePath(); ctx.fill(); break
    case "shard":                                         // angular crystal shard (JJK / DC)
      ctx.beginPath(); ctx.moveTo(0, -r * 1.9); ctx.lineTo(r * 0.66, 0); ctx.lineTo(0, r * 1.9); ctx.lineTo(-r * 0.66, 0); ctx.closePath(); ctx.fill(); break
    case "ember":                                         // ember — a bright core (flicker is applied via alpha)
    case "orb":
    default:
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); break
  }
}
// opts.intensity (default 1) scales size/alpha/glow — screens with busy foregrounds (character select)
// pass a higher value so the motifs read clearly; open menus keep the calm default. opts.density scales
// the mote COUNT for that screen.
function drawMenuParticles(ctx, canvas, opts = {}) {
  const intensity = opts.intensity || 1
  const density = opts.density || 1
  const opacity = opts.opacity ?? 1        // dim the motes without shrinking them (keeps them ambient, not distracting)
  const pop = opts.pop || 0                // 0..1 decaying "hover pop" — flares the motes bigger + brighter on a fresh hover
  const popSize = 1 + 0.9 * pop, popAlpha = 1 + 1.8 * pop
  const { width: w, height: h } = getCanvasSize(canvas)
  const want = Math.round(Math.min(60, Math.max(28, w / 26)) * density)
  if (_menuParticles.length !== want || _menuParticlesW !== w || _menuParticlesH !== h) {
    _menuParticles.length = 0
    for (let i = 0; i < want; i++) _menuParticles.push(_spawnMenuParticle(w, h, true))
    _menuParticlesW = w; _menuParticlesH = h
  }
  const motif = _THEME.motif || "orb"
  const flick = motif === "ember"                         // embers flicker fast; everything else twinkles gently
  // Per-motif MOTION character — the way each element MOVES evokes its world:
  //   spark = fast darting energy · ember = fast rising flicker · leaf = wide flutter + heavy tumble ·
  //   petal = soft floaty tumble · shard = spinning crystal drift · orb = calm float.
  const MOT = {
    spark: { rise: 1.6, sway: 0.7, spin: 0.7, jitter: 0.7 },
    ember: { rise: 1.7, sway: 1.0, spin: 0.5, jitter: 0.5 },
    leaf:  { rise: 0.8, sway: 2.4, spin: 3.2, jitter: 0.0 },
    petal: { rise: 0.75, sway: 2.0, spin: 2.4, jitter: 0.0 },
    shard: { rise: 1.05, sway: 1.1, spin: 2.6, jitter: 0.15 },
    orb:   { rise: 1.0, sway: 1.0, spin: 1.0, jitter: 0.0 },
  }[motif] || { rise: 1, sway: 1, spin: 1, jitter: 0 }
  const sizeMul = intensity, alphaMul = Math.min(1.6, 0.5 + 0.5 * intensity), glowMul = intensity
  ctx.save()
  ctx.globalCompositeOperation = "lighter"
  for (const p of _menuParticles) {
    p.tw += flick ? 0.18 : 0.05
    // two-frequency swirl (varied per mote) + a fast micro-jitter for energetic motifs
    const swirl = (Math.sin(p.life * p.swayF + p.seed) * 0.85 + Math.sin(p.life * p.swayF * 2.3 + p.seed * 1.7) * 0.4) * p.sway * MOT.sway
    const jit   = MOT.jitter ? Math.sin(p.life * 0.6 + p.seed) * MOT.jitter : 0
    p.x += p.vx + swirl + jit
    p.y += p.vy * MOT.rise - Math.sin(p.life * 0.05 + p.seed) * 0.08   // rise with a gentle bob
    p.life++; p.rot += p.vrot * MOT.spin + (MOT.sway > 1.5 ? Math.sin(p.life * 0.06 + p.seed) * 0.02 : 0)  // leaves/petals rock as they tumble
    if (p.y < -14 || p.x < -30 || p.x > w + 30 || p.life > p.ttl) Object.assign(p, _spawnMenuParticle(w, h, false))
    const fade = Math.min(1, p.life / 40) * Math.min(1, (p.ttl - p.life) / 60)
    const twk  = flick ? (0.35 + 0.65 * Math.abs(Math.sin(p.tw))) : (0.6 + 0.4 * Math.sin(p.tw))
    ctx.globalAlpha = Math.min(0.97, 0.62 * alphaMul * opacity * popAlpha) * fade * twk
    ctx.fillStyle = p.color
    ctx.shadowBlur = (motif === "spark" ? 14 : 9) * glowMul * (1 + 1.1 * pop); ctx.shadowColor = p.color
    ctx.save(); ctx.translate(p.x, p.y); _drawMote(ctx, motif, p.r * sizeMul * popSize, p.rot); ctx.restore()
  }
  ctx.restore()
}

export function drawMainMenuScreen(ctx, canvas, hoverIndex = 0, account = null, daily = null) {
  _mkAdvance()
  const g = _mainMenuGeo(canvas), { w, h } = g
  ctx.clearRect(0, 0, w, h)
  const sp = menuSpotlight()
  drawSpotlightBackdrop(ctx, canvas, { heroAlpha: g.narrow ? 0.5 : 1 })
  drawVignette(ctx, canvas, g.narrow ? 0.6 : 0.3)
  drawMenuParticles(ctx, canvas)

  // top bar: account pill (right). The LV / XP pill (game.js) sits top-left.
  const label = account ? account.username : "GUEST"
  ctx.save(); ctx.font = _uiFont(700, 15); ctx.textBaseline = "middle"
  try { ctx.letterSpacing = "1.5px" } catch (_) {}
  const bw = ctx.measureText(label).width + 52, bx = w - bw - 24, by = 18
  _xpSlot = g.narrow ? { x: w / 2 - 125, y: 58, w: 250, h: 34 } : { x: bx - 262, y: by, w: 250, h: 34 }
  ctx.fillStyle = "rgba(12,10,22,0.5)"; roundRect(ctx, bx, by, bw, 34, 17); ctx.fill()
  ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 1; roundRect(ctx, bx + 0.5, by + 0.5, bw - 1, 33, 17); ctx.stroke()
  ctx.fillStyle = account ? "#86efac" : "rgba(255,255,255,0.35)"; ctx.beginPath(); ctx.arc(bx + 20, by + 17, 4.5, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = "rgba(255,255,255,0.88)"; ctx.textAlign = "left"; ctx.fillText(label, bx + 34, by + 18)
  ctx.restore()

  // poster title (#8)
  const tx = g.narrow ? w / 2 : g.pad
  _posterTitle(ctx, [[{ t: "MULTI", style: "solid" }, { t: "VERSE", style: "accent" }], [{ t: "SMASH", style: "outline" }]],
    tx, g.titleY, g.T, sp.accent, g.narrow ? "center" : "left")

  // big-word list (#1)
  let rects = getMainMenuRects(canvas)
  const band = _mainMenuBand(canvas), hov = rects[hoverIndex]
  if (hov && (hov.y < band.top || hov.y + hov.h > band.bottom)) {      // keep the selected row in view
    _mainMenuScroll += hov.y < band.top ? hov.y - band.top - 8 : hov.y + hov.h - band.bottom + 8
    rects = getMainMenuRects(canvas)
  }
  const scrollMax = rects[0]?.scrollMax || 0
  ctx.save()
  if (scrollMax > 0) { ctx.beginPath(); ctx.rect(0, band.top - 6, w, band.bottom - band.top + 12); ctx.clip() }
  rects.forEach((r, i) => {
    if (r.y + r.h < band.top - 6 || r.y > band.bottom + 6) return
    _drawBigWordRow(ctx, r, { active: i === hoverIndex && !r.locked, id: `mainmenu:${i}`, accent: sp.accent, center: g.narrow })
  })
  ctx.restore()
  if (scrollMax > 0 && _mainMenuScroll < scrollMax - 1) {
    ctx.save(); ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.font = _uiFont(700, 13); ctx.textAlign = g.narrow ? "center" : "left"
    try { ctx.letterSpacing = "2px" } catch (_) {}
    ctx.fillText("▼ MORE", g.narrow ? w / 2 : g.listX + 4, band.bottom + 16); ctx.restore()
  }

  // YOUR MAIN card (#5) — bottom-right, over the spotlight
  let cardX = w
  if (!g.narrow) cardX = _drawMainCard(ctx, canvas, sp)
  drawFooterHint(ctx, canvas, "Tip: new here? CONTROLS has the Tutorial, the Academy and Combo Trials")
  // DAILY CHALLENGES: frosted card left of the main card (hidden when there's no room beside the list)
  drawDailyChallengesPanel(ctx, canvas, daily, cardX)
}

// One big-word main-menu row: slanted Anton word; selected = white→accent with a glow + the sub-label beside it.
function _drawBigWordRow(ctx, r, opts) {
  const { active, id, accent, center } = opts
  const hv = r.locked ? 0 : _mkHover(id, active)
  const size = clamp(r.h * 0.74, 24, 46)
  ctx.save()
  if (r.locked) ctx.globalAlpha *= 0.4
  ctx.font = _titleFont(400, size); ctx.textBaseline = "alphabetic"; ctx.textAlign = "left"
  try { ctx.letterSpacing = `${(size * 0.03).toFixed(1)}px` } catch (_) {}
  const word = r.label, ww = ctx.measureText(word).width
  const x0 = center ? r.x + r.w / 2 - ww / 2 : r.x + 18 * hv, by = r.y + r.h * 0.5 + size * 0.36
  // selection: a soft accent glow pooled behind the word + a short bar
  if (hv > 0.01) {
    const gx = x0 + ww * 0.4, gy = r.y + r.h / 2
    ctx.save(); ctx.translate(gx, gy); ctx.scale(ww * 0.85 + 50, r.h * 0.9)
    const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    rg.addColorStop(0, _withAlpha(accent, 0.20 * hv)); rg.addColorStop(1, _withAlpha(accent, 0))
    ctx.fillStyle = rg; ctx.fillRect(-1, -1, 2, 2); ctx.restore()
    if (!center) { ctx.save(); ctx.shadowBlur = 12; ctx.shadowColor = accent; ctx.fillStyle = accent; ctx.fillRect(r.x, r.y + r.h * 0.3, 8 * hv, 4); ctx.restore() }
  }
  ctx.save(); ctx.translate(x0, by); ctx.transform(1, 0, -0.12, 1, 0, 0)
  if (hv > 0.5) {
    const gr = ctx.createLinearGradient(0, 0, ww, 0); gr.addColorStop(0, "#ffffff"); gr.addColorStop(1, accent)
    ctx.shadowBlur = 18 * hv; ctx.shadowColor = _withAlpha(accent, 0.7); ctx.fillStyle = gr
  } else ctx.fillStyle = `rgba(255,255,255,${0.42 + 0.4 * hv})`
  ctx.fillText(word, 0, 0)
  ctx.restore()
  // sub-label: beside the word when selected (or a lock note)
  const sub = r.locked ? "🔒 LOCKED" : r.subLabel
  if (sub && (hv > 0.05 || r.locked) && !center) {
    ctx.font = _uiFont(600, clamp(size * 0.36, 12, 15)); ctx.textBaseline = "middle"
    try { ctx.letterSpacing = "0.5px" } catch (_) {}
    const sx = x0 + ww + 18, room = r.x + r.w + 220 - sx
    let t = sub; while (t.length > 4 && ctx.measureText(t).width > room) t = t.slice(0, -2)
    if (t !== sub) t = t.trimEnd() + "…"
    ctx.fillStyle = `rgba(255,255,255,${r.locked ? 0.7 : 0.75 * hv})`
    ctx.fillText(t, sx, r.y + r.h * 0.5 + 1)
  }
  ctx.restore()
}

// The "YOUR MAIN" frosted card. Returns its left x (the daily card goes beside it).
function _drawMainCard(ctx, canvas, sp) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const cw = clamp(w * 0.23, 260, 330), ch = 124, x = w - cw - 28, y = h - ch - 70
  const ch_ = characters[sp.key] || {}, u = fighterUsage(sp.key), vill = isVillain(sp.key)
  _frost(ctx, x, y, cw, ch, 16, 0.42)
  ctx.save()
  ctx.textBaseline = "middle"; ctx.textAlign = "left"
  ctx.font = _uiFont(700, 12); try { ctx.letterSpacing = "3px" } catch (_) {}
  ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.fillText(u.matches ? "YOUR MAIN" : "SPOTLIGHT", x + 18, y + 22)
  // HERO / VILLAIN chip
  const tag = vill ? "VILLAIN" : "HERO", tc = vill ? "#ff4d6d" : sp.accent
  ctx.font = _uiFont(700, 11); const tw = ctx.measureText(tag).width + 18
  ctx.fillStyle = _withAlpha(tc, 0.18); roundRect(ctx, x + cw - tw - 16, y + 12, tw, 20, 10); ctx.fill()
  ctx.strokeStyle = _withAlpha(tc, 0.6); ctx.lineWidth = 1; roundRect(ctx, x + cw - tw - 15.5, y + 12.5, tw - 1, 19, 10); ctx.stroke()
  ctx.fillStyle = tc; ctx.textAlign = "center"; ctx.fillText(tag, x + cw - tw / 2 - 16 + 1.5, y + 22.5)
  // name
  ctx.textAlign = "left"; try { ctx.letterSpacing = "0.5px" } catch (_) {}
  const name = String(ch_.name || sp.key).toUpperCase()
  ctx.font = _titleFont(400, _fitFontSizeTitle(ctx, name, 30, cw - 36))
  ctx.fillStyle = "#ffffff"; ctx.fillText(name, x + 18, y + 54)
  let uni = ""; try { uni = ch_.universe ? universeDisplayName(ch_.universe) : "" } catch (_) {}
  ctx.font = _uiFont(600, 13); try { ctx.letterSpacing = "1.5px" } catch (_) {}
  ctx.fillStyle = sp.accent; ctx.fillText(String(uni).toUpperCase(), x + 18, y + 78)
  // stats
  ctx.font = _uiFont(600, 13); ctx.fillStyle = "rgba(255,255,255,0.75)"; try { ctx.letterSpacing = "1px" } catch (_) {}
  const stat = u.matches ? `${u.matches} MATCH${u.matches === 1 ? "" : "ES"}  ·  ${Math.round(100 * u.wins / Math.max(1, u.matches))}% WINS` : "PLAY A MATCH TO PICK YOUR MAIN"
  ctx.fillText(stat, x + 18, y + 102)
  ctx.restore()
  return x
}
function _fitFontSizeTitle(ctx, text, size, maxW) {
  ctx.save(); ctx.font = _titleFont(400, size); const tw = ctx.measureText(text).width; ctx.restore()
  return tw > maxW ? Math.max(16, Math.floor(size * maxW / tw)) : size
}

function drawDailyChallengesPanel(ctx, canvas, daily, rightEdge = Infinity) {
  if (!daily || !Array.isArray(daily.challenges) || !daily.challenges.length) return
  const { width: w, height: h } = getCanvasSize(canvas)
  const pw = 300, ph = 34 + daily.challenges.length * 24 + 10
  const px = Math.min(rightEdge, w - 28) - pw - 16, py = h - ph - 70
  const g = _mainMenuGeo(canvas)
  if (g.narrow || px < g.listX + g.listW + 170) return     // no room beside the list — don't cover it
  _frost(ctx, px, py, pw, ph, 16, 0.42)
  ctx.save()
  ctx.textBaseline = "middle"; ctx.textAlign = "left"
  ctx.font = _uiFont(700, 12); try { ctx.letterSpacing = "3px" } catch (_) {}
  ctx.fillStyle = "#ffe08a"; ctx.fillText("DAILY", px + 16, py + 20)
  const streak = daily.streak || 0
  ctx.font = _uiFont(700, 12); try { ctx.letterSpacing = "1px" } catch (_) {}
  ctx.textAlign = "right"; ctx.fillStyle = streak > 1 ? "#fca5a5" : "rgba(255,255,255,0.55)"
  ctx.fillText(`🔥 ${streak}-DAY STREAK`, px + pw - 16, py + 20)
  ctx.textAlign = "left"; ctx.font = _uiFont(600, 14); try { ctx.letterSpacing = "0px" } catch (_) {}
  daily.challenges.forEach((c, i) => {
    const ry = py + 44 + i * 24, done = !!c.complete
    ctx.fillStyle = done ? "#7CFC9B" : "rgba(255,255,255,0.4)"; ctx.fillText(done ? "✓" : "○", px + 16, ry)
    ctx.fillStyle = done ? "rgba(180,220,190,0.75)" : "rgba(255,255,255,0.88)"
    const label = c.label.length > 32 ? c.label.slice(0, 31) + "…" : c.label
    ctx.fillText(label, px + 34, ry)
  })
  ctx.restore()
}

// ─────────────────────────────────────────────
// MOVE LIST / KIT BROWSER
// opts = { fighters:[{key,name,universe}], selectedIndex, kit, showControls, controlRef }
// ─────────────────────────────────────────────
function moveListLayout(canvas) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const top    = 116
  const listX  = 24
  const listCols = 2
  const listGap  = 8
  const listW  = clamp(w * 0.30, 300, 430)
  const colW   = (listW - listGap * (listCols - 1)) / listCols
  const rowH   = 30
  const panelX = listX + listW + 24
  const panelW = w - panelX - 24
  return { w, h, top, listX, listW, listCols, listGap, colW, rowH, panelX, panelW }
}

export function getMoveListCardRects(canvas, count) {
  const L = moveListLayout(canvas)
  const rows = Math.ceil(count / L.listCols)
  const rects = []
  for (let i = 0; i < count; i++) {
    const col = Math.floor(i / rows)   // fill column-by-column (alphabetical-ish down each column)
    const row = i % rows
    rects.push({
      x: L.listX + col * (L.colW + L.listGap),
      y: L.top + row * (L.rowH + 4),
      w: L.colW, h: L.rowH
    })
  }
  return rects
}

export function getMoveListButtons(canvas) {
  const { width: w, height: h } = getCanvasSize(canvas)
  return [
    { id: "back",     label: "BACK",     x: 24,        y: h - 64, w: 150, h: 44 },
    { id: "controls", label: "CONTROLS", x: w - 24 - 200, y: h - 64, w: 200, h: 44 }
  ]
}

// The scrollable viewport for the fighter list (between the header and the BACK/CONTROLS button row).
// The roster (~100 fighters) is far taller than this, so the list scrolls and its hit-testing is clipped
// to this box — otherwise off-screen rows overlap the buttons and swallow the BACK click.
export function getMoveListViewport(canvas) {
  const L = moveListLayout(canvas)
  const bottom = L.h - 80          // leave room for the button row at h-64
  return { top: L.top, bottom, height: bottom - L.top, listX: L.listX, listW: L.listW }
}
export function getMoveListContentHeight(canvas, count) {
  const L = moveListLayout(canvas)
  const rows = Math.ceil(count / L.listCols)
  return rows * (L.rowH + 4)
}
export function getMoveListListMaxScroll(canvas, count) {
  const vp = getMoveListViewport(canvas)
  return Math.max(0, getMoveListContentHeight(canvas, count) - vp.height)
}

// Returns the panel's MAX scroll (0 if the kit fits) so the caller can clamp panelScroll. The frame/holo
// are drawn un-scrolled; only the content scrolls, clipped to the panel interior.
function drawKitPanel(ctx, x, y, w, h, kit, accent = "#4aa8e0", scroll = 0) {
  drawPanel(ctx, x, y, w, h, { fill: "rgba(8,14,30,0.86)", stroke: _withAlpha(accent, 0.6), lineWidth: 2, bevel: true, bevelCut: 14 })
  _holoPanelOverlay(ctx, x, y, w, h, { accent, cut: 14 })   // Stage 12: subtle holographic treatment (info screen)
  if (!kit) { drawCenteredText(ctx, "Select a fighter", x + w / 2, y + h / 2, { font: "18px Arial", fill: "rgba(220,230,255,0.6)" }); return 0 }

  ctx.save()
  ctx.beginPath(); ctx.rect(x + 3, y + 3, w - 6, h - 6); ctx.clip()   // content clipped to the panel
  ctx.translate(0, -scroll)
  const pad = 18
  let cy = y + 26
  const left = x + pad
  const colR = x + w - pad

  drawCenteredText(ctx, kit.name || "", left, cy, { font: "800 22px Arial", fill: "#fff", align: "left", baseline: "middle" })
  drawCenteredText(ctx, kit.difficulty || "", colR, cy, { font: "700 13px Arial", fill: "#ffd27f", align: "right", baseline: "middle" })
  cy += 22
  drawCenteredText(ctx, `${kit.type || ""}   •   Energy: ${kit.energy || "—"}`, left, cy, { font: "13px Arial", fill: "#8fb3ff", align: "left", baseline: "middle" })
  cy += 20
  // summary (wrapped)
  cy = wrapText(ctx, kit.summary || "", left, cy, w - pad * 2, 16, { font: "13px Arial", fill: "rgba(220,230,255,0.8)" })
  cy += 4

  const section = (title) => {
    cy += 8
    drawCenteredText(ctx, title, left, cy, { font: "800 13px Arial", fill: "#7fd3ff", align: "left", baseline: "middle" })
    cy += 16
  }
  const row = (a, b, c) => {
    ctx.save(); ctx.textBaseline = "middle"; ctx.font = "12px Arial"
    ctx.textAlign = "left";  ctx.fillStyle = "#fff";                 ctx.fillText(a, left, cy)
    ctx.textAlign = "left";  ctx.fillStyle = "rgba(150,200,255,0.95)"; ctx.fillText(b, left + 150, cy)
    if (c != null) { ctx.textAlign = "right"; ctx.fillStyle = "rgba(255,210,140,0.9)"; ctx.fillText(c, colR, cy) }
    ctx.restore(); cy += 16
  }

  if (kit.passive) { section("PASSIVE"); row(kit.passive.name, "", ""); cy -= 16
    cy = wrapText(ctx, kit.passive.effect || "", left + 150, cy, w - pad * 2 - 150, 14, { font: "italic 11px Arial", fill: "rgba(220,230,255,0.7)" }); cy += 2 }

  section("SPECIALS  (cost)")
  for (const s of kit.specials || []) row(s.name, s.input, s.cost ? `${s.cost} CE` : "free")
  if (kit.mobility) { row(kit.mobility.name, kit.mobility.input, kit.mobility.cost ? `${kit.mobility.cost} CE` : "free") }
  if (kit.ultimate) { row(kit.ultimate.name, kit.ultimate.input, kit.ultimate.cost ? `${kit.ultimate.cost} CE` : "free") }

  section("COMBOS")
  for (const c of kit.combos || []) {
    drawCenteredText(ctx, `${c.name}:`, left, cy, { font: "700 12px Arial", fill: "#ffd27f", align: "left", baseline: "middle" })
    drawCenteredText(ctx, c.sequence, left + 130, cy, { font: "12px Arial", fill: "#cfe0ff", align: "left", baseline: "middle" })
    cy += 16
  }

  section("BASIC ATTACKS  (no energy)")
  for (const b of kit.basics || []) row(b.name, b.input, "")

  ctx.restore()
  // content bottom (un-scrolled) → how far it can scroll so the last line clears the panel floor
  const maxScroll = Math.max(0, (cy + pad) - (y + h))
  // scroll hint: a slim track + thumb on the panel's right edge when there's overflow
  if (maxScroll > 0) {
    const trackX = x + w - 6, trackY = y + 8, trackH = h - 16
    ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fillRect(trackX, trackY, 3, trackH)
    const total = (cy + pad) - (y + 26)
    const thumbH = Math.max(24, trackH * (h / total))
    const thumbY = trackY + (trackH - thumbH) * (maxScroll ? Math.min(1, scroll / maxScroll) : 0)
    ctx.fillStyle = _withAlpha(accent, 0.7); ctx.fillRect(trackX, thumbY, 3, thumbH)
  }
  return maxScroll
}

// Controls panel geometry: three key columns, then the how-to footer BELOW the tallest column (it used to be
// pinned to the panel bottom, so once the columns grew it was drawn over P1's Dash / Clone Summon rows).
const CTRL_PANEL = { pad: 18, titleY: 28, rowsY: 48, rowH: 20, footGap: 18, footTitleH: 18, footLineH: 16, bottomPad: 14 }
function _controlsColumnsBottom(ref) {
  const n = Math.max(0, ...[ref.keyboardP1, ref.keyboardP2, ref.controller].map(r => (r || []).length))
  return CTRL_PANEL.rowsY + n * CTRL_PANEL.rowH - CTRL_PANEL.rowH / 2   // bottom of the last row's text band
}
// Height the panel needs to show every row and the whole footer without overlap.
export function controlsPanelHeight(ref) {
  if (!ref) return 0
  const lines = (ref.howToSpecials || []).length
  return Math.ceil(_controlsColumnsBottom(ref) + CTRL_PANEL.footGap + CTRL_PANEL.footTitleH / 2 + CTRL_PANEL.footTitleH + lines * CTRL_PANEL.footLineH + CTRL_PANEL.bottomPad)
}
function drawControlsPanel(ctx, x, y, w, h, ref, accent = "#4aa8e0") {
  drawPanel(ctx, x, y, w, h, { fill: "rgba(8,14,30,0.86)", stroke: _withAlpha(accent, 0.6), lineWidth: 2, bevel: true, bevelCut: 14 })
  _holoPanelOverlay(ctx, x, y, w, h, { accent, cut: 14 })   // Stage 12: subtle holographic treatment (info screen)
  if (!ref) return
  const pad = 18
  const colW = (w - pad * 2 - 24) / 3
  const cols = [
    { title: "PLAYER 1 — KEYBOARD", rows: ref.keyboardP1, accent: "#7fd3ff" },
    { title: "PLAYER 2 — KEYBOARD", rows: ref.keyboardP2, accent: "#ffd27f" },
    { title: "CONTROLLER",          rows: ref.controller, accent: "#ff9f9f" }
  ]
  cols.forEach((col, ci) => {
    const cx = x + pad + ci * (colW + 12)
    let cy = y + 28
    drawCenteredText(ctx, col.title, cx, cy, { font: "800 13px Arial", fill: col.accent, align: "left", baseline: "middle" })
    cy += 20
    ctx.save(); ctx.font = "12px Arial"; ctx.textBaseline = "middle"
    for (const [label, key] of col.rows) {
      ctx.textAlign = "left";  ctx.fillStyle = "rgba(220,230,255,0.78)"; ctx.fillText(label, cx, cy)
      ctx.textAlign = "right"; ctx.fillStyle = "#fff";                   ctx.fillText(key, cx + colW - 8, cy)
      cy += 20
    }
    ctx.restore()
  })
  // how-to-specials footer — starts below the tallest column, never overlapping it
  let hy = y + _controlsColumnsBottom(ref) + CTRL_PANEL.footGap + CTRL_PANEL.footTitleH / 2
  drawCenteredText(ctx, "HOW TO PERFORM SPECIAL MOVES", x + pad, hy, { font: "800 13px Arial", fill: "#86efac", align: "left", baseline: "middle" })
  hy += CTRL_PANEL.footTitleH
  // Short screens cap the panel height: tighten the footer line spacing (16 → no less than 13) so the last
  // line still sits inside the panel border.
  const nLines = ref.howToSpecials.length
  const room = (y + h - CTRL_PANEL.bottomPad) - hy
  const lineH = nLines > 1 ? Math.max(13, Math.min(CTRL_PANEL.footLineH, room / (nLines - 0.5))) : CTRL_PANEL.footLineH
  for (const line of ref.howToSpecials) {
    drawCenteredText(ctx, "• " + line, x + pad, hy, { font: "12px Arial", fill: "rgba(220,230,255,0.82)", align: "left", baseline: "middle" })
    hy += lineH
  }
}

export function drawMoveListScreen(ctx, canvas, opts = {}) {
  _mkAdvance()
  const L = moveListLayout(canvas)
  const fighters = normalizeToArray(opts.fighters)
  const selectedIndex = opts.selectedIndex ?? 0
  const selKey = fighters[selectedIndex]?.key || fighters[selectedIndex]?.id
  const accent = (typeof opts.accentFor === "function" ? opts.accentFor(selKey) : null) || _MK_ACCENT

  ctx.clearRect(0, 0, L.w, L.h)
  drawMkAmbientBackdrop(ctx, canvas, { top: "#0b1021", bottom: "#1b2240" })
  drawHeader(ctx, canvas, "MOVE LIST", opts.showControls ? "Controls & how to perform specials" : "Pick a fighter to see their kit")

  // Left fighter list — angular rows, NO per-row hover bounce (this is a reading list); the SELECTED row
  // gets the character's identity accent. The roster is taller than the viewport, so it SCROLLS: clip to the
  // viewport, offset by listScroll, and cull rows outside it (matching the clipped hit-test in game.js).
  const vp = getMoveListViewport(canvas)
  const listScroll = opts.listScroll || 0
  const listMaxScroll = getMoveListListMaxScroll(canvas, fighters.length)
  const rects = getMoveListCardRects(canvas, fighters.length)
  ctx.save()
  ctx.beginPath(); ctx.rect(vp.listX - 6, vp.top - 4, vp.listW + 12, vp.height + 8); ctx.clip()
  fighters.forEach((f, i) => {
    const r = rects[i]
    const ry = r.y - listScroll
    if (ry + r.h < vp.top || ry > vp.bottom) return   // cull rows scrolled out of view
    const sel = i === selectedIndex
    _bevelPath(ctx, r.x, ry, r.w, r.h, 8)
    ctx.fillStyle = sel ? _withAlpha(accent, 0.26) : "rgba(16,22,34,0.7)"; ctx.fill()
    _bevelPath(ctx, r.x, ry, r.w, r.h, 8)
    ctx.strokeStyle = sel ? accent : "rgba(255,255,255,0.10)"; ctx.lineWidth = sel ? 2 : 1
    if (sel) { ctx.save(); ctx.shadowBlur = 10; ctx.shadowColor = accent; ctx.stroke(); ctx.restore() } else ctx.stroke()
    if (sel) { ctx.fillStyle = accent; ctx.fillRect(r.x + 4, ry + r.h * 0.24, 3, r.h * 0.52) }
    drawCenteredText(ctx, f.name, r.x + 14, ry + r.h / 2, { font: sel ? "700 13px Arial" : "13px Arial", fill: sel ? "#fff" : "rgba(220,230,255,0.82)", align: "left", baseline: "middle" })
  })
  ctx.restore()
  // list scrollbar (right edge of the list column) when the roster overflows
  if (listMaxScroll > 0) {
    const trackX = vp.listX + vp.listW + 6, contentH = getMoveListContentHeight(canvas, fighters.length)
    const thumbH = Math.max(28, vp.height * (vp.height / contentH))
    const thumbY = vp.top + (vp.height - thumbH) * Math.min(1, listScroll / listMaxScroll)
    ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fillRect(trackX, vp.top, 3, vp.height)
    ctx.fillStyle = _withAlpha(_MK_ACCENT, 0.7); ctx.fillRect(trackX, thumbY, 3, thumbH)
  }

  // Right panel — subtle content ENTRANCE FADE when the selected fighter changes (calm, purposeful,
  // no hover-bounce on individual rows). Uses the selected character's accent for the panel edge.
  const panelY = L.top
  const panelH = L.h - panelY - 80
  const fade = _entranceFade("movelist", `${opts.showControls ? "ctrl" : "kit"}:${selectedIndex}`, 10)
  ctx.save()
  ctx.globalAlpha = 0.35 + 0.65 * fade
  let panelMaxScroll = 0
  if (opts.showControls) drawControlsPanel(ctx, L.panelX, panelY, L.panelW, panelH, opts.controlRef, accent)   // fixed-layout (fits) → no scroll
  else                   panelMaxScroll = drawKitPanel(ctx, L.panelX, panelY, L.panelW, panelH, opts.kit, accent, opts.panelScroll || 0)
  ctx.restore()

  // Buttons (BACK / CONTROLS) — shared MK button, with hover only on these (not the move rows).
  for (const b of getMoveListButtons(canvas)) {
    const active = b.id === "controls" ? !!opts.showControls : false
    drawMkButton(ctx, b, { label: b.id === "controls" && opts.showControls ? "MOVES" : b.label, active, accent: _MK_ACCENT, id: `movelistbtn:${b.id}`, cut: 12 })
  }
  return { listMaxScroll, panelMaxScroll }   // so the caller can clamp its scroll offsets
}

// ── CONTROLS HELP OVERLAY (Track A — always-accessible button legend) ──────────
// A full-screen controls reference reachable from the PAUSE menu at any time during a
// match. Reuses drawControlsPanel (P1/P2 keyboard + device-aware controller column) so
// the legend shows the ACTUAL glyphs for whatever pad is connected (Xbox/PS/Switch), or
// a plain controller set when none is. Presentation-only; no sim/state touched.
export function getControlsHelpBackButton(canvas) {
  const cw = canvas?.width || 1280
  return { x: cw / 2 - 90, y: (canvas?.height || 720) - 76, w: 180, h: 46 }
}
export function drawControlsHelpScreen(ctx, canvas, opts = {}) {
  _mkAdvance()
  const cw = canvas?.width || 1280, ch = canvas?.height || 720
  ctx.clearRect(0, 0, cw, ch)
  drawMkAmbientBackdrop(ctx, canvas, { top: "#0b1021", bottom: "#1b2240" })
  const sub = opts.padLabel ? `${opts.padLabel} detected — showing its buttons` : "No controller detected — connect one to see its buttons"
  drawHeader(ctx, canvas, "CONTROLS", sub)
  const panelW = Math.min(940, cw - 80)
  const panelH = Math.min(Math.max(360, controlsPanelHeight(opts.controlRef)), ch - 220)
  const px = cw / 2 - panelW / 2
  const py = 132
  drawControlsPanel(ctx, px, py, panelW, panelH, opts.controlRef, _MK_ACCENT)
  const b = getControlsHelpBackButton(canvas)
  drawMkButton(ctx, b, { label: "BACK", active: !!opts.backHover, accent: _MK_ACCENT, id: "controlshelp:back", cut: 12 })
  drawCenteredText(ctx, "Esc / Circle to go back", cw / 2, ch - 18, { font: "12px Arial", fill: "rgba(200,210,230,0.5)", align: "center", baseline: "middle" })
}

// ─────────────────────────────────────────────
// COMBO TRIALS — select screen + in-battle HUD
// ─────────────────────────────────────────────
// Single source of geometry (draw + hit-test read it): character ◀/▶ selector, a
// vertical list of that character's trials, a BACK button.
export function getComboTrialsRects(canvas, data = {}) {
  const cw = canvas?.width || 1280, ch = canvas?.height || 720
  const selY = 140
  const boxW = Math.min(420, cw - 200)
  const boxX = cw / 2 - boxW / 2
  const arrowW = 54
  const prevChar = { x: boxX - arrowW - 14, y: selY, w: arrowW, h: 52, id: "prevChar" }
  const nextChar = { x: boxX + boxW + 14,   y: selY, w: arrowW, h: 52, id: "nextChar" }
  const listW = Math.min(640, cw - 120)
  const listX = cw / 2 - listW / 2
  const rowH = 66, rowGap = 12
  const listY = selY + 92
  const trials = (data.trials || []).map((t, i) => ({
    x: listX, y: listY + i * (rowH + rowGap), w: listW, h: rowH, index: i, id: `trial:${i}`
  }))
  const back = { x: cw / 2 - 90, y: ch - 70, w: 180, h: 44, id: "back" }
  return { prevChar, nextChar, trials, back, listX, listW, selY, boxX, boxW }
}

const _STAR_FULL = "★", _STAR_EMPTY = "☆"
function _starStr(n, max = 3) { return _STAR_FULL.repeat(Math.max(0, Math.min(max, n))) + _STAR_EMPTY.repeat(Math.max(0, max - n)) }

export function drawComboTrialsScreen(ctx, canvas, data = {}) {
  _mkAdvance()
  const cw = canvas?.width || 1280, ch = canvas?.height || 720
  ctx.clearRect(0, 0, cw, ch)
  drawMkAmbientBackdrop(ctx, canvas, { top: "#0b1021", bottom: "#211a30" })
  drawHeader(ctx, canvas, "COMBO TRIALS", "Land the exact string as one combo — earn up to ★★★")
  const rr = getComboTrialsRects(canvas, data)

  // Character selector.
  _metalPanel(ctx, rr.boxX, rr.selY, rr.boxW, 52, _MK_ACCENT, 12, 0.4)
  drawCenteredText(ctx, data.char?.name || "—", rr.boxX + rr.boxW / 2, rr.selY + 26,
    { font: "900 22px Arial", fill: "#f1f5f9", align: "center", baseline: "middle" })
  for (const [rect, glyph] of [[rr.prevChar, "◀"], [rr.nextChar, "▶"]]) {
    drawMkButton(ctx, rect, { label: glyph, active: false, accent: _MK_ACCENT, id: `combotrial:${rect.id}`, cut: 10 })
  }

  // Trial rows.
  rr.trials.forEach((rect, i) => {
    const t = data.trials[i]
    const active = i === (data.trialIdx || 0)
    drawMkButton(ctx, rect, { label: "", active, accent: _MK_ACCENT, id: `combotrial:row:${i}`, cut: 12 })
    ctx.save()
    ctx.textBaseline = "middle"
    ctx.textAlign = "left"
    ctx.fillStyle = "#f1f5f9"; ctx.font = "800 18px Arial"
    ctx.fillText(t.name, rect.x + 20, rect.y + 22)
    ctx.fillStyle = "rgba(200,214,240,0.75)"; ctx.font = "13px Arial"
    ctx.fillText(t.seqText, rect.x + 20, rect.y + 46)
    // Best-stars badge (right).
    ctx.textAlign = "right"
    ctx.fillStyle = t.best > 0 ? "#ffd76a" : "rgba(200,214,240,0.35)"; ctx.font = "20px Arial"
    ctx.fillText(_starStr(t.best), rect.x + rect.w - 20, rect.y + rect.h / 2)
    ctx.restore()
  })

  drawMkButton(ctx, rr.back, { label: "BACK", active: !!data.backHover, accent: _MK_ACCENT, id: "combotrial:back", cut: 12 })
  drawCenteredText(ctx, "↑↓ trial  ·  ←→ character  ·  Enter start  ·  Esc back", cw / 2, ch - 14,
    { font: "12px Arial", fill: "rgba(200,210,230,0.5)", align: "center", baseline: "middle" })
}

// In-battle objective panel (top-center) shown while a trial is armed. `info` is
// comboTrials.activeInfo(); shows the required string with per-step ticks + result.
export function drawComboTrialHud(ctx, canvas, info, opts = {}) {
  if (!info) return
  const { width: w } = getCanvasSize(canvas)
  const panelW = 460
  const px = w / 2 - panelW / 2
  const py = 12
  const steps = info.seqLabels || []
  const rowH = 88
  ctx.save()
  ctx.fillStyle = "rgba(6,10,22,0.72)"; ctx.fillRect(px, py, panelW, rowH)
  const border = info.status === "pass" ? "#7CFC9B" : info.status === "fail" ? "#ff8080" : "rgba(120,170,255,0.5)"
  ctx.strokeStyle = border; ctx.lineWidth = 2; ctx.strokeRect(px, py, panelW, rowH)

  ctx.textBaseline = "middle"
  ctx.textAlign = "left"
  ctx.fillStyle = "#ffe08a"; ctx.font = "800 15px Arial"
  ctx.fillText(`Combo Trial — ${info.name}`, px + 14, py + 16)
  ctx.fillStyle = t_bestColor(info.best); ctx.textAlign = "right"; ctx.font = "16px Arial"
  ctx.fillText(_starStr(info.best), px + panelW - 14, py + 16)

  // The required sequence with per-step completion ticks.
  ctx.textAlign = "left"
  let sx = px + 14
  const sy = py + 44
  steps.forEach((label, i) => {
    const done = i < (info.landed || 0)
    ctx.font = "bold 13px Arial"
    ctx.fillStyle = done ? "#7CFC9B" : "rgba(230,238,255,0.85)"
    const txt = (done ? "✓ " : "") + label
    ctx.fillText(txt, sx, sy)
    sx += ctx.measureText(txt).width + 8
    if (i < steps.length - 1) { ctx.fillStyle = "rgba(160,180,220,0.55)"; ctx.fillText("→", sx, sy); sx += ctx.measureText("→").width + 8 }
  })

  // Status / result line.
  ctx.textAlign = "left"; ctx.font = "bold 13px Arial"
  const retry = opts.retryLabel || "F2"
  let msg = `Progress ${info.landed || 0}/${steps.length}   ·   Reset [${retry}]`, col = "rgba(200,214,240,0.8)"
  if (info.status === "pass") { msg = `CLEAR!  ${_starStr(info.lastStars)}   ·   again to beat it   ·   Reset [${retry}]`; col = "#7CFC9B" }
  else if (info.status === "fail") { msg = `Missed — combo broke. Try again   ·   Reset [${retry}]`; col = "#ff9a9a" }
  ctx.fillStyle = col
  ctx.fillText(msg, px + 14, py + rowH - 14)
  ctx.restore()
}
function t_bestColor(n) { return n > 0 ? "#ffd76a" : "rgba(200,214,240,0.35)" }

// Simple word-wrap helper — returns the new y after drawing.
function wrapText(ctx, text, x, y, maxW, lineH, style = {}) {
  ctx.save()
  ctx.font = style.font || "13px Arial"; ctx.fillStyle = style.fill || "#fff"
  ctx.textAlign = "left"; ctx.textBaseline = "middle"
  const words = String(text).split(/\s+/)
  let line = ""
  for (const word of words) {
    const test = line ? line + " " + word : word
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y); y += lineH; line = word
    } else line = test
  }
  if (line) { ctx.fillText(line, x, y); y += lineH }
  ctx.restore()
  return y
}

// ─────────────────────────────────────────────
// GAMEPLAY SELECT
// ─────────────────────────────────────────────
export function drawGameplaySelectScreen(ctx, canvas, selectedIndex = 0) {
  _mkAdvance()
  const { width: w, height: h } = getCanvasSize(canvas)
  ctx.clearRect(0, 0, w, h)
  drawSpotlightBackdrop(ctx, canvas, { heroAlpha: 0.22 })
  drawVignette(ctx, canvas, 0.35)
  drawHeader(ctx, canvas, "CHOOSE YOUR MODE", "")
  const main = spotlightKey()
  getGameplaySelectRects(canvas).forEach((t, i) => _drawModeTile(ctx, t, t.art === null ? main : t.art, i === selectedIndex, `gameplay:${t.id}`))
  drawFooterHint(ctx, canvas, "Training = 1 player practice • VS Match = player vs CPU")
}

// Tile art: cover-fitted then melted into the tile colour (no hard picture edge), cached per size.
const _tileCache = new Map()
function _tileArt(key, w, h) {
  const img = heroArtImage(key); if (!_imageReady(img)) return null
  w = Math.round(w); h = Math.round(h)
  const ck = `${key}|${w}|${h}`
  let c = _tileCache.get(ck); if (c) return c
  if (_tileCache.size > 40) _tileCache.clear()
  c = _mkCanvas(w, h); const g = c.getContext("2d")
  const iw = img.naturalWidth, ih = img.naturalHeight, cut = !!HERO_ART[key]?.cutout
  const fit = Math.min(w / iw, h / ih), cover = Math.max(w / iw, h / ih)
  const sc = Math.min(cover, fit * (cut ? 1.6 : 1.3)), dw = iw * sc, dh = ih * sc   // big art is shrunk, never over-cropped
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"
  g.drawImage(img, (w - dw) / 2, cut ? Math.max(h - dh, h * 0.04) : (h - dh) * 0.3, dw, dh)
  const sx = g.createLinearGradient(0, 0, w, 0)                // melt the side edges when the picture is narrower than the tile
  if (dw < w - 2) { const e = (w - dw) / 2 / w; sx.addColorStop(0, "rgba(0,0,0,0)"); sx.addColorStop(Math.min(0.49, e + 0.12), "#000"); sx.addColorStop(Math.max(0.51, 1 - e - 0.12), "#000"); sx.addColorStop(1, "rgba(0,0,0,0)") }
  else { sx.addColorStop(0, "#000"); sx.addColorStop(1, "#000") }
  g.globalCompositeOperation = "destination-in"; g.fillStyle = sx; g.fillRect(0, 0, w, h)
  g.globalCompositeOperation = "destination-in"
  const lg = g.createLinearGradient(0, 0, 0, h)
  lg.addColorStop(0, "rgba(0,0,0,0.9)"); lg.addColorStop(0.5, "#000"); lg.addColorStop(0.78, "rgba(0,0,0,0.35)"); lg.addColorStop(1, "rgba(0,0,0,0)")
  g.fillStyle = lg; g.fillRect(0, 0, w, h)
  _tileCache.set(ck, c); return c
}
function _drawModeTile(ctx, t, key, active, id) {
  const hv = _mkHover(id, active), lift = 6 * hv
  const x = t.x, y = t.y - lift, w = t.w, h = t.h, r = 18
  const col = key ? heroArtColor(key) : "#3a3550", acc = _accentFrom(col)
  ctx.save()
  // glow + body tinted from the fighter's own colour
  if (hv > 0.01) { ctx.shadowBlur = 34 * hv; ctx.shadowColor = _withAlpha(acc, 0.45) }
  roundRect(ctx, x, y, w, h, r)
  const bg = ctx.createLinearGradient(0, y, 0, y + h)
  bg.addColorStop(0, _mixHex(SPOT_BASE, col, key ? 0.55 : 0.25)); bg.addColorStop(1, _mixHex(SPOT_BASE, col, 0.12))
  ctx.fillStyle = bg; ctx.fill()
  ctx.restore()
  ctx.save(); roundRect(ctx, x, y, w, h, r); ctx.clip()
  if (key) {
    const art = _tileArt(key, w, h)
    if (art) { ctx.globalAlpha = 0.78 + 0.22 * hv; ctx.drawImage(art, x, y, w, h); ctx.globalAlpha = 1 }
  }
  const sh = ctx.createLinearGradient(0, y + h * 0.45, 0, y + h)
  sh.addColorStop(0, "rgba(7,6,12,0)"); sh.addColorStop(1, "rgba(7,6,12,0.82)")
  ctx.fillStyle = sh; ctx.fillRect(x, y, w, h)
  // labels
  const ls = _fitFontSizeTitle(ctx, t.label, clamp(Math.min(w * 0.14, h * 0.15), 18, 40), w - 32)
  ctx.font = _titleFont(400, ls); ctx.textBaseline = "alphabetic"; ctx.textAlign = "left"
  try { ctx.letterSpacing = "1px" } catch (_) {}
  const subH = h > 130 ? 24 : 0
  ctx.save(); ctx.translate(x + 16, y + h - 16 - subH); ctx.transform(1, 0, -0.12, 1, 0, 0)
  if (hv > 0.01) { ctx.shadowBlur = 14 * hv; ctx.shadowColor = acc }
  ctx.fillStyle = "#ffffff"; ctx.fillText(t.label, 0, 0); ctx.restore()
  if (subH) {
    ctx.font = _uiFont(600, 13); try { ctx.letterSpacing = "0.3px" } catch (_) {}
    let sub = t.subLabel; while (sub.length > 4 && ctx.measureText(sub).width > w - 32) sub = sub.slice(0, -2)
    if (sub !== t.subLabel) sub = sub.trimEnd() + "…"
    ctx.fillStyle = `rgba(255,255,255,${0.6 + 0.3 * hv})`; ctx.fillText(sub, x + 16, y + h - 14)
  }
  ctx.restore()
  // soft edge (light, not a frame) — brightens to the accent when selected
  ctx.save(); roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, r)
  ctx.strokeStyle = hv > 0.01 ? _withAlpha(acc, 0.25 + 0.5 * hv) : "rgba(255,255,255,0.07)"; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore()
}

// ─────────────────────────────────────────────
// ONLINE (LAN) — host / join / connect screens (Stage 3)
// A minimal 2-device flow: HOST shows a shareable ws:// address and waits; JOIN types an address and
// connects. All rects come from getVerticalMenuLayout so hit-testing matches the rendered rows exactly.
// ─────────────────────────────────────────────
export function getOnlineMenuRects(canvas) {
  _markSidebar()
  return getVerticalMenuLayout(canvas, [
    { id: "host", label: "HOST MATCH", subLabel: "Create a match here; share your address" },
    { id: "join", label: "JOIN MATCH", subLabel: "Enter a host's address and connect" },
    { id: "back", label: "BACK",       subLabel: "Return to mode select" },
  ])
}
export function drawOnlineMenuScreen(ctx, canvas, selectedIndex = 0) {
  _mkAdvance()
  ctx.clearRect(0, 0, ...Object.values(getCanvasSize(canvas)))
  drawMkAmbientBackdrop(ctx, canvas, { top: "#06121d", bottom: "#0d2c3a" })
  drawHeader(ctx, canvas, "ONLINE (LAN)", "Play a 2-device match over your local network")
  getOnlineMenuRects(canvas).forEach((b, i) => drawMkButton(ctx, b, { label: b.label, subLabel: b.subLabel, active: i === selectedIndex, id: `online:${b.id}` }))
  drawFooterHint(ctx, canvas, "Both devices must run the same game build on the same Wi-Fi / LAN.")
}

// HOST — buttons depend on whether the opponent is present yet (CHOOSE MATCHUP only appears when ready).
export function getOnlineHostRects(canvas, ready = false) {
  _markSidebar()
  const rows = ready
    ? [{ id: "pick", label: "CHOOSE MATCHUP", subLabel: "Pick both fighters + stage, then fight" }, { id: "back", label: "CANCEL", subLabel: "Stop hosting" }]
    : [{ id: "back", label: "CANCEL", subLabel: "Stop hosting" }]
  return getVerticalMenuLayout(canvas, rows)
}
export function drawOnlineHostScreen(ctx, canvas, ui = {}, selectedIndex = 0) {
  const { width: w } = getCanvasSize(canvas)
  _mkAdvance()
  ctx.clearRect(0, 0, ...Object.values(getCanvasSize(canvas)))
  drawMkAmbientBackdrop(ctx, canvas, { top: "#06121d", bottom: "#123a2a" })
  drawHeader(ctx, canvas, "HOST MATCH", ui.message || "Starting host…")

  ctx.save(); ctx.textAlign = "center"
  if (ui.code) {
    ctx.fillStyle = "rgba(180,220,255,0.75)"; ctx.font = "600 15px Arial"
    ctx.fillText("On the other device, choose JOIN and type this code:", w / 2, 146)
    // The CODE is the star — big, bright, letter-spaced for easy reading aloud.
    ctx.fillStyle = "#8ff0c8"; ctx.font = "800 52px Arial"
    ctx.fillText((ui.code || "").split("").join(" "), w / 2, 200)
    if (ui.address) { ctx.fillStyle = "rgba(150,180,210,0.55)"; ctx.font = "500 13px Arial"; ctx.fillText(`(or full address: ${ui.address})`, w / 2, 228) }
  } else {
    ctx.fillStyle = "rgba(220,230,245,0.75)"; ctx.font = "600 15px Arial"
    ctx.fillText(ui.message || "Starting host…", w / 2, 180)
  }
  const ready = ui.status === "ready"
  ctx.fillStyle = ready ? "#9dffb0" : "rgba(220,230,245,0.85)"; ctx.font = "700 18px Arial"
  ctx.fillText(ready ? "● Opponent connected" : "○ Waiting for an opponent…", w / 2, 258)
  if (ui.error) { ctx.fillStyle = "#ff8a8a"; ctx.font = "600 15px Arial"; ctx.fillText(ui.error, w / 2, 284) }
  ctx.restore()

  getOnlineHostRects(canvas, ready).forEach((b, i) => drawMkButton(ctx, b, { label: b.label, subLabel: b.subLabel, active: i === selectedIndex, id: `onlinehost:${b.id}` }))
}

// JOIN — an address field row + CONNECT + BACK, positioned by the same layout so clicks line up.
export function getOnlineJoinRects(canvas) {
  _markSidebar()
  return getVerticalMenuLayout(canvas, [
    { id: "field",   label: "ADDRESS" },
    { id: "connect", label: "CONNECT", subLabel: "Connect to the host" },
    { id: "back",    label: "BACK",    subLabel: "Return" },
  ])
}
export function drawOnlineJoinScreen(ctx, canvas, ui = {}, selectedIndex = 0) {
  const { width: w } = getCanvasSize(canvas)
  _mkAdvance()
  ctx.clearRect(0, 0, ...Object.values(getCanvasSize(canvas)))
  drawMkAmbientBackdrop(ctx, canvas, { top: "#06121d", bottom: "#0d2c3a" })
  drawHeader(ctx, canvas, "JOIN MATCH", ui.message || "Type the host's code")

  const rects = getOnlineJoinRects(canvas)
  rects.forEach((b, i) => {
    if (b.id === "field") {
      // Editable code box: draw the row frame + the typed text (upper-cased, letter-spaced) + a caret.
      ctx.save()
      ctx.fillStyle = "rgba(10,22,34,0.9)"; ctx.strokeStyle = i === selectedIndex ? "#5cc8ff" : "rgba(120,160,200,0.5)"; ctx.lineWidth = 2
      ctx.beginPath(); ctx.rect(b.x, b.y, b.w, b.h); ctx.fill(); ctx.stroke()
      ctx.fillStyle = "rgba(150,180,210,0.6)"; ctx.font = "600 11px Arial"; ctx.textAlign = "left"
      ctx.fillText("HOST CODE", b.x + 14, b.y + 18)
      const caret = (Math.floor(_mkFrame / 30) % 2) === 0 ? "_" : " "
      const shown = (ui.joinInput || "").toUpperCase()
      ctx.fillStyle = "#e8f4ff"; ctx.font = "800 24px Arial"
      ctx.fillText((shown.split("").join(" ")) + caret, b.x + 14, b.y + b.h - 13)
      ctx.restore()
    } else {
      drawMkButton(ctx, b, { label: b.label, subLabel: b.subLabel, active: i === selectedIndex, id: `onlinejoin:${b.id}` })
    }
  })

  if (ui.error) { ctx.save(); ctx.textAlign = "center"; ctx.fillStyle = "#ff8a8a"; ctx.font = "600 15px Arial"; ctx.fillText(ui.error, w / 2, 140); ctx.restore() }
  drawFooterHint(ctx, canvas, "Type the short code shown on the host, then press CONNECT (or Enter). A full ws:// address also works.")
}

// ─────────────────────────────────────────────
// FREE-FOR-ALL SETUP + CHARACTER SELECT
// ─────────────────────────────────────────────
export function drawFFASetupScreen(ctx, canvas, selectedIndex = 0, maxPlayers = 4, padCount = 0) {
  _mkAdvance()
  ctx.clearRect(0, 0, ...Object.values(getCanvasSize(canvas)))
  drawMkAmbientBackdrop(ctx, canvas, { top: "#0a0f1e", bottom: "#3a1030" })
  drawHeader(ctx, canvas, "FREE-FOR-ALL", "Last fighter standing — how many players?")
  getFFASetupRects(canvas, maxPlayers).forEach((button, index) => {
    drawMkButton(ctx, button, { label: button.label, subLabel: button.locked ? button.lockNote : button.subLabel, active: index === selectedIndex && !button.locked, locked: button.locked, id: `ffasetup:${button.id || index}` })
  })
  drawFooterHint(ctx, canvas, `Devices: keyboard P1 + keyboard P2 + ${padCount} controller(s) → up to ${maxPlayers} players. P3/P4 are controller-only.`)
}

export function drawFFACharSelectScreen(ctx, canvas, slot = 0, playerCount = 3, roster = [], selectedIndex = 0, picks = []) {
  const { width: w, height: h } = getCanvasSize(canvas)
  _mkAdvance()
  roster = normalizeToArray(roster)
  ctx.clearRect(0, 0, w, h)
  drawMkAmbientBackdrop(ctx, canvas, { top: "#0b1021", bottom: "#171f37" })
  // per-slot color coding stays intact — the current picker's slot color drives the card accent.
  const slotAccent = FFA_SLOT_ACCENTS[slot % FFA_SLOT_ACCENTS.length]
  drawHeader(ctx, canvas, `PLAYER ${slot + 1} — CHOOSE FIGHTER`, `Free-for-all · ${playerCount} players`)
  const rects = getCharacterCardRects(canvas, roster)
  const vp = getGridViewport(canvas, CHAR_GRID_OPTS)
  ctx.save()
  ctx.beginPath(); ctx.rect(0, vp.top - 2, w, (vp.bottom - vp.top) + 4); ctx.clip()
  const drawFfaCard = (i) => {
    const c = roster[i]; const r = rects[i]; if (!r) return
    const sel = i === selectedIndex
    const st = _cardState(`ffachar:${slot}:${i}`)
    const target = sel ? 1 : 0
    st.hover += (target - st.hover) * 0.35
    if (Math.abs(st.hover - target) < 0.01) st.hover = target
    const scale = 1 + st.hover * 0.05, cx = r.x + r.w / 2, cy = r.y + r.h / 2
    ctx.save()
    if (scale !== 1) { ctx.translate(cx, cy); ctx.scale(scale, scale); ctx.translate(-cx, -cy) }
    _bevelPath(ctx, r.x, r.y, r.w, r.h, 12)
    ctx.fillStyle = st.hover > 0.01 ? _withAlpha(slotAccent, 0.34 * st.hover) : "rgba(16,22,34,0.8)"; ctx.fill()
    _bevelPath(ctx, r.x, r.y, r.w, r.h, 12)
    if (st.hover > 0.01) { const pulse = 0.6 + 0.4 * Math.sin(_mkFrame * 0.18); ctx.shadowBlur = (10 + 14 * pulse) * st.hover; ctx.shadowColor = slotAccent }
    ctx.strokeStyle = st.hover > 0.01 ? slotAccent : "rgba(255,255,255,0.16)"; ctx.lineWidth = 2 + st.hover; ctx.stroke(); ctx.shadowBlur = 0
    drawCenteredText(ctx, c?.name || c?.rosterKey || `#${i}`, cx, cy, { font: "700 18px Arial", fill: "#ffffff", shadowBlur: 4, shadowColor: "rgba(0,0,0,0.8)" })
    ctx.restore()
  }
  roster.forEach((_, i) => { if (i !== selectedIndex) drawFfaCard(i) })
  if (roster[selectedIndex]) drawFfaCard(selectedIndex)
  ctx.restore()
  drawGridScrollbar(ctx, getGridScrollbar(roster.length, canvas, CHAR_GRID_OPTS))
  const done = picks.map((p, i) => `P${i + 1}:${p}`).join("  ")
  drawFooterHint(ctx, canvas, done ? `Locked → ${done}` : "Click a fighter to lock this slot")
}

// ─────────────────────────────────────────────
// TOWER TIER SELECT
// ─────────────────────────────────────────────
export function drawTowerSelectScreen(ctx, canvas, selectedIndex = 0) {
  _mkAdvance()
  ctx.clearRect(0, 0, ...Object.values(getCanvasSize(canvas)))
  drawMkAmbientBackdrop(ctx, canvas, { top: "#0a0f1e", bottom: "#2a1c3d" })
  drawHeader(ctx, canvas, "TOWER", "Pick a tier — beat every floor to clear it")
  getTowerSelectRects(canvas).forEach((button, index) => {
    drawMkButton(ctx, button, { label: button.label, subLabel: button.subLabel, active: index === selectedIndex, id: `tower:${button.id || index}` })
  })
  drawFooterHint(ctx, canvas, "Random opponent + stage each floor • Tier 5 never ends — how high can you climb?")
}

// ─────────────────────────────────────────────
// AI DIFFICULTY SELECT
// ─────────────────────────────────────────────
export function drawAIDifficultyScreen(ctx, canvas, selectedIndex = 0) {
  _mkAdvance()
  ctx.clearRect(0, 0, ...Object.values(getCanvasSize(canvas)))
  drawMkAmbientBackdrop(ctx, canvas, { top: "#0c0d1e", bottom: "#231c3d" })
  drawHeader(ctx, canvas, "AI DIFFICULTY", "Pick your opponent level")
  getAIDifficultyRects(canvas).forEach((button, index) => {
    drawMkButton(ctx, button, { label: button.label, subLabel: button.subLabel, active: index === selectedIndex, id: `aidiff:${button.id || index}` })
  })
  drawFooterHint(ctx, canvas, "Easy • Adaptive • Impossible")
}

// ─────────────────────────────────────────────
// ARCADE  (Stage 19) — setup / rival intro / ending
// ─────────────────────────────────────────────
export function getArcadeSetupRects(canvas) {
  _markSidebar()
  return getVerticalMenuLayout(canvas, [
    { id: "easy",       label: "EASY",       subLabel: "A relaxed climb"                    },
    { id: "adaptive",   label: "NORMAL",     subLabel: "The intended challenge"             },
    { id: "impossible", label: "HARD",       subLabel: "Relentless — for veterans"          },
    { id: "back",       label: "BACK",       subLabel: "Return to mode select"              }
  ])
}
export function drawArcadeSetupScreen(ctx, canvas, selectedIndex = 0) {
  _mkAdvance()
  ctx.clearRect(0, 0, ...Object.values(getCanvasSize(canvas)))
  drawMkAmbientBackdrop(ctx, canvas, { top: "#0a0f1e", bottom: "#3a1c2d" })
  drawHeader(ctx, canvas, "ARCADE", "7 fights · a rival · a boss · your ending")
  getArcadeSetupRects(canvas).forEach((button, index) => {
    drawMkButton(ctx, button, { label: button.label, subLabel: button.subLabel, active: index === selectedIndex, id: `arcade:${button.id || index}` })
  })
  drawFooterHint(ctx, canvas, "Difficulty is fixed for the whole run · lose and you can spend a continue")
}

// ── RIVAL INTRO (Stage 19C) — two portraits + the pre-fight exchange ──
export function drawRivalIntroScreen(ctx, canvas, opts = {}) {
  const { width: w, height: h } = getCanvasSize(canvas)
  // header/subheader default to the arcade rival framing; Story Mode reuses this screen with its own.
  const { playerKey, rivalKey, playerName = "", rivalName = "", lines = [], header = "RIVAL", subheader = "" } = opts
  _mkAdvance()
  ctx.clearRect(0, 0, w, h)
  drawRiftAmbientBackdrop(ctx, canvas, { top: "#0a0810", bottom: "#2a0f16" })   // cinematic rift ambient
  drawHeader(ctx, canvas, header, subheader)
  const cx = w / 2, py = 150, pw = 260, ph = 300
  const drawBust = (key, x, mirror, name, tint) => {
    const img = getPortraitImage(key)
    ctx.save()
    _bevelPath(ctx, x, py, pw, ph, 14); ctx.clip()
    if (_imageReady(img)) {
      if (mirror) { ctx.translate(x * 2 + pw, 0); ctx.scale(-1, 1) }
      _coverDrawImage(ctx, img, x, py, pw, ph)
    } else { ctx.fillStyle = "#20232e"; ctx.fillRect(x, py, pw, ph) }
    ctx.restore()
    _holoPanelOverlay(ctx, x, py, pw, ph, { accent: tint, cut: 14 })   // holographic "projected" cue
    _bevelPath(ctx, x, py, pw, ph, 14); ctx.save(); ctx.shadowBlur = 16; ctx.shadowColor = tint; ctx.strokeStyle = tint; ctx.lineWidth = 3; ctx.stroke(); ctx.restore()
    drawCenteredText(ctx, name, x + pw / 2, py + ph + 26, { font: "800 20px Arial", fill: tint })
  }
  drawBust(playerKey, cx - pw - 60, false, playerName, "#7fd3ff")
  drawBust(rivalKey,  cx + 60,      true,  rivalName,  "#ff8a8a")
  drawCenteredText(ctx, "VS", cx, py + ph / 2 + 8, { font: "800 46px Arial", fill: "#ffe9a8", shadowBlur: 8, shadowColor: "rgba(0,0,0,0.7)" })
  // Dialogue lines.
  let ly = py + ph + 76
  for (const line of lines) {
    drawCenteredText(ctx, line, cx, ly, { font: "18px Arial", fill: "#e6edf7" }); ly += 30
  }
  drawFooterHint(ctx, canvas, "Click or press any key to FIGHT")
}

// ── ENDING (Stage 19B) — Ken-Burns slow-pan slides over portrait/render art ──
const endingImages = new Map()
function getEndingImage(filename, rosterKey) {
  const key = filename || `__portrait__${rosterKey}`
  if (!endingImages.has(key)) {
    const img = new Image()
    img.src = filename ? `./${filename}` : (characters?.[rosterKey]?.portrait || `./${rosterKey}_portrait.png`)
    // On failure, fall back to the portrait (or leave broken → gradient-only slide).
    if (filename) img.onerror = () => { const p = new Image(); p.src = characters?.[rosterKey]?.portrait || `./${rosterKey}_portrait.png`; endingImages.set(key, p) }
    endingImages.set(key, img)
  }
  return endingImages.get(key)
}
// opts: { rosterKey, slides, index, elapsedMs, slideMs }
export function drawArcadeEndingScreen(ctx, canvas, opts = {}) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const { rosterKey, slides = [], index = 0, elapsedMs = 0, slideMs = 6000 } = opts
  const slide = slides[index] || { text: "" }
  _mkAdvance()
  ctx.clearRect(0, 0, w, h)
  // Backdrop gradient (also the fallback when the image is missing).
  const bg = ctx.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, "#0a0d1a"); bg.addColorStop(1, "#161022")
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h)

  // Cross-slide fade + slow Ken-Burns zoom/pan on the still image.
  const p = Math.max(0, Math.min(1, elapsedMs / slideMs))
  const fadeIn = Math.min(1, elapsedMs / 600), fadeOut = Math.min(1, Math.max(0, (slideMs - elapsedMs)) / 600)
  const alpha = Math.min(fadeIn, fadeOut)
  const img = getEndingImage(slide.image, rosterKey)
  if (_imageReady(img)) {
    const zoom = 1.05 + 0.12 * p                      // slow zoom-in across the slide
    const panX = (index % 2 === 0 ? -1 : 1) * 24 * p  // gentle alternating drift
    const panY = -18 * p
    // Contain the image in the upper ~68% of the screen, centered, then apply the Ken-Burns transform.
    const boxW = w, boxH = h * 0.72
    const ar = img.naturalWidth / img.naturalHeight
    let dw = boxH * ar, dh = boxH
    if (dw > boxW) { dw = boxW; dh = boxW / ar }
    dw *= zoom; dh *= zoom
    const dx = (w - dw) / 2 + panX, dy = (boxH - dh) / 2 + panY
    ctx.save(); ctx.globalAlpha = 0.85 * alpha + 0.15
    ctx.drawImage(img, dx, dy, dw, dh)
    ctx.restore()
  }
  // Subtle holographic scanline overlay + accent vignette over the image area (cinematic "projected
  // memory" cue — kept faint so the art/text stay clear).
  _holoPanelOverlay(ctx, 0, 0, w, h * 0.72, { accent: "#9a7bff", cut: 0 })
  ctx.save()
  const vig = ctx.createRadialGradient(w / 2, h * 0.36, h * 0.2, w / 2, h * 0.36, h * 0.7)
  vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(20,10,34,0.45)")
  ctx.fillStyle = vig; ctx.fillRect(0, 0, w, h * 0.72)
  ctx.restore()

  // Bottom scrim + slide text.
  const scrim = ctx.createLinearGradient(0, h * 0.55, 0, h)
  scrim.addColorStop(0, "rgba(8,10,20,0)"); scrim.addColorStop(0.5, "rgba(8,10,20,0.82)"); scrim.addColorStop(1, "rgba(8,10,20,0.96)")
  ctx.fillStyle = scrim; ctx.fillRect(0, h * 0.55, w, h * 0.45)
  ctx.save(); ctx.globalAlpha = Math.min(1, elapsedMs / 500)
  wrapCenteredText(ctx, slide.text, w / 2, h - 150, Math.min(920, w - 120), 30, { font: "20px Arial", fill: "#f2f5ff" })
  ctx.restore()
  // Progress dots + hint.
  const dotY = h - 54, gap = 22, x0 = w / 2 - (slides.length - 1) * gap / 2
  for (let i = 0; i < slides.length; i++) {
    ctx.beginPath(); ctx.arc(x0 + i * gap, dotY, 5, 0, Math.PI * 2)
    ctx.fillStyle = i === index ? "#ffe9a8" : "rgba(255,255,255,0.3)"; ctx.fill()
  }
  drawFooterHint(ctx, canvas, index < slides.length - 1 ? "Click for the next page" : "Click to finish")
}

// Small word-wrap helper for centered multi-line body text (used by the ending screen).
function wrapCenteredText(ctx, text, cx, y, maxWidth, lineH, style = {}) {
  ctx.font = style.font || "18px Arial"; ctx.fillStyle = style.fill || "#fff"; ctx.textAlign = "center"
  const words = String(text || "").split(" "); const lines = []; let line = ""
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word } else line = test
  }
  if (line) lines.push(line)
  const startY = y - (lines.length - 1) * lineH
  lines.forEach((ln, i) => ctx.fillText(ln, cx, startY + i * lineH))
}

// ─────────────────────────────────────────────
// LOCAL TOURNAMENT BRACKET (Stage 24B)
// ─────────────────────────────────────────────
export function getBracketSetupRects(canvas) {
  _markSidebar()
  return getVerticalMenuLayout(canvas, [
    { id: "size4", label: "4 FIGHTERS", subLabel: "2 rounds to the title" },
    { id: "size8", label: "8 FIGHTERS", subLabel: "3 rounds to the title" },
    { id: "back",  label: "BACK",       subLabel: "Return to mode select"  }
  ])
}
export function drawBracketSetupScreen(ctx, canvas, selectedIndex = 0) {
  _mkAdvance()
  ctx.clearRect(0, 0, ...Object.values(getCanvasSize(canvas)))
  drawMkAmbientBackdrop(ctx, canvas, { top: "#0a0f1e", bottom: "#241d3d" })
  drawHeader(ctx, canvas, "LOCAL TOURNAMENT", "Single elimination · best of 3 · you play your path, CPUs settle the rest")
  getBracketSetupRects(canvas).forEach((b, i) => drawMkButton(ctx, b, { label: b.label, subLabel: b.subLabel, active: i === selectedIndex, id: `bracket:${b.id || i}` }))
  drawFooterHint(ctx, canvas, "Pick a bracket size, then choose your fighter")
}

// Draws the bracket tree. `bracket` = { size, rounds:[[{a,b,winner}]], round, matchIdx, champion }.
export function drawBracketScreen(ctx, canvas, bracket) {
  _mkAdvance()
  const { width: w, height: h } = getCanvasSize(canvas)
  ctx.clearRect(0, 0, w, h)
  drawMkAmbientBackdrop(ctx, canvas, { top: "#080b16", bottom: "#1a1330" })   // info-dense → readability-first (no rift/holo clutter)
  drawHeader(ctx, canvas, bracket?.champion ? "CHAMPION" : "TOURNAMENT BRACKET", bracket?.champion ? "" : "Your next match is highlighted")
  if (!bracket) return
  const rounds = bracket.rounds || []
  const colW = Math.min(230, (w - 80) / Math.max(1, rounds.length))
  const top = 130, boxH = 46, gap0 = 20
  // Angular metallic cell; state colors preserved (win green / current violet-glow / lose dimmed).
  const cell = (name, x, y, bw, state) => {
    const fill = state === "win" ? "rgba(34,197,94,0.26)" : state === "cur" ? "rgba(124,58,237,0.32)" : state === "lose" ? "rgba(255,255,255,0.03)" : "rgba(16,22,34,0.7)"
    const stroke = state === "win" ? "#4ade80" : state === "cur" ? "#a78bfa" : "rgba(255,255,255,0.14)"
    _bevelPath(ctx, x, y, bw, 20, 5); ctx.fillStyle = fill; ctx.fill()
    if (state === "cur") { ctx.save(); ctx.shadowBlur = 10; ctx.shadowColor = stroke; ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; _bevelPath(ctx, x, y, bw, 20, 5); ctx.stroke(); ctx.restore() }
    else { ctx.strokeStyle = stroke; ctx.lineWidth = 1; _bevelPath(ctx, x, y, bw, 20, 5); ctx.stroke() }
    drawCenteredText(ctx, name || "—", x + 8, y + 10, { font: state === "lose" ? "12px Arial" : "700 12px Arial", fill: state === "lose" ? "rgba(200,210,230,0.45)" : "#fff", align: "left", baseline: "middle" })
  }
  rounds.forEach((round, ri) => {
    const x = 40 + ri * colW
    const spacing = (h - top - 80) / Math.max(1, round.length)
    round.forEach((m, mi) => {
      const y = top + mi * spacing + (spacing - (boxH + gap0)) / 2
      const isCur = ri === bracket.round && mi === bracket.matchIdx && !bracket.champion
      const aState = m.winner ? (m.winner === m.a ? "win" : "lose") : (isCur ? "cur" : "pend")
      const bState = m.winner ? (m.winner === m.b ? "win" : "lose") : (isCur ? "cur" : "pend")
      cell(m.a?.name, x, y, colW - 30, aState)
      cell(m.b?.name, x, y + 24, colW - 30, bState)
    })
  })
  if (bracket.champion) {
    drawCenteredText(ctx, `🏆 ${bracket.champion.name}`, w / 2, h - 96, { font: "800 30px Arial", fill: "#ffe082" })
    drawFooterHint(ctx, canvas, "Click to finish")
  } else {
    drawFooterHint(ctx, canvas, "Click to play your next match")
  }
}

// ─────────────────────────────────────────────
// UNIVERSE SELECT
// ─────────────────────────────────────────────
export function drawUniverseSelectScreen(ctx, canvas, universes = [], selectedIndex = 0) {
  _mkAdvance()
  const { width: w, height: h } = getCanvasSize(canvas)
  universes = normalizeToArray(universes)
  ctx.clearRect(0, 0, w, h)
  drawRiftAmbientBackdrop(ctx, canvas, { top: "#0a0a1e", bottom: "#171033" })   // Stage 13: multiversal rift ambient
  drawHeader(ctx, canvas, "UNIVERSE SELECT", "Choose a universe")

  if (!universes.length) {
    drawSubText(ctx, "No universes available", w / 2, h / 2, { font: "20px Arial" })
    return
  }

  const rects = getUniverseCardRects(canvas, universes)
  // Clip cards to the scrollable viewport band so scrolled rows never overdraw the header/footer (mirrors
  // drawCharacterSelectScreen). When the grid fits, the viewport is the full band and this is a no-op.
  const vp = getGridViewport(canvas, UNIVERSE_GRID_OPTS)
  ctx.save()
  ctx.beginPath(); ctx.rect(0, vp.top - 2, w, (vp.bottom - vp.top) + 4); ctx.clip()
  // Two-pass so the hovered (scaled + glowing) card is never overdrawn by a later neighbor.
  const order = universes.map((_, i) => i).sort((a, b) => (a === selectedIndex ? 1 : 0) - (b === selectedIndex ? 1 : 0))
  order.forEach(i => {
    const universe = universes[i]
    const rect     = rects[i]
    const accent   = universe?.accent || _MK_ACCENT   // NEW per-universe identity accent (see game.js UNIVERSE_ACCENT)
    // UNIVERSE-THEMED TILE (hudFrames.js): the universe's own silhouette / skin / texture + a watermark symbol (owner 2026-11-24:
    // "give each universe its own theme"). Same rects + selection as before → hit-testing / nav unchanged.
    drawUniverseTile(ctx, universe?.id, rect, {
      name: universe?.name || universe?.label || `Universe ${i + 1}`,
      sub: Number.isFinite(universe?.count) ? `${universe.count} FIGHTER${universe.count === 1 ? "" : "S"}` : undefined,
      active: i === selectedIndex, accent: universe?.accent, t: _mkFrame
    })
  })
  ctx.restore()
  drawGridScrollbar(ctx, getGridScrollbar(universes.length, canvas, UNIVERSE_GRID_OPTS))   // right-edge scrollbar (null → no-op when it fits)

  drawFooterHint(ctx, canvas, "Choose the universe for the current fighter")
}

// ─────────────────────────────────────────────
// CHARACTER SELECT
// ─────────────────────────────────────────────
// CHARACTER-SELECT SEARCH FIELD (Part 3 #29). Top-right corner — clear of the centered header, the
// top-left nav-back/fullscreen buttons, and the grid band (grid startY=148). game.js owns the query +
// focus state and does the actual filtering (in getCharacterRosterForSelectedUniverse); this only draws
// the box + reports its hitboxes. Keyboard-only (no on-screen keyboard for pads — see the report).
export function getCharSearchRect(canvas) {
  const { width: w } = getCanvasSize(canvas)
  const bw = Math.round(Math.min(300, Math.max(200, w * 0.24))), bh = 34
  return { x: w - bw - 22, y: 20, w: bw, h: bh }
}
export function getCharSearchClearRect(canvas) {
  const r = getCharSearchRect(canvas)
  return { x: r.x + r.w - 32, y: r.y + 4, w: 28, h: r.h - 8 }
}
function drawCharSearchField(ctx, canvas, search = {}) {
  const r = getCharSearchRect(canvas)
  const q = search.query || "", focused = !!search.focused
  // Box
  _bevelPath(ctx, r.x, r.y, r.w, r.h, 8); ctx.fillStyle = "rgba(8,14,30,0.85)"; ctx.fill()
  _bevelPath(ctx, r.x, r.y, r.w, r.h, 8)
  if (focused) { ctx.save(); ctx.shadowBlur = 10; ctx.shadowColor = "#4aa8e0"; ctx.strokeStyle = "#4aa8e0"; ctx.lineWidth = 2; ctx.stroke(); ctx.restore() }
  else { ctx.strokeStyle = "rgba(150,180,220,0.4)"; ctx.lineWidth = 1.3; ctx.stroke() }
  // Magnifier icon
  ctx.save(); ctx.strokeStyle = "rgba(200,214,240,0.75)"; ctx.lineWidth = 2
  const ix = r.x + 16, iy = r.y + r.h / 2 - 1
  ctx.beginPath(); ctx.arc(ix, iy, 5.5, 0, Math.PI * 2); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(ix + 4, iy + 4); ctx.lineTo(ix + 8, iy + 8); ctx.stroke(); ctx.restore()
  // Text / placeholder (clipped to leave room for the ✕)
  const tx = r.x + 32
  ctx.save(); ctx.beginPath(); ctx.rect(tx, r.y, r.w - 32 - 30, r.h); ctx.clip()
  if (q) drawCenteredText(ctx, q, tx, r.y + r.h / 2, { font: "600 15px Arial", fill: "#eef4ff", align: "left" })
  else   drawCenteredText(ctx, focused ? "Type to filter…" : "Search fighters  ( / )", tx, r.y + r.h / 2, { font: "14px Arial", fill: "rgba(180,196,224,0.6)", align: "left" })
  ctx.restore()
  // Blinking caret when focused
  if (focused) {
    ctx.font = "600 15px Arial"
    const cw = ctx.measureText(q).width
    if (Math.floor(_mkFrame / 18) % 2 === 0 && tx + cw + 4 < r.x + r.w - 30) { ctx.fillStyle = "#cfe3ff"; ctx.fillRect(tx + cw + 2, r.y + 8, 2, r.h - 16) }
  }
  // Clear ✕ (only when there's a query)
  if (q) {
    const c = getCharSearchClearRect(canvas)
    ctx.strokeStyle = "rgba(230,180,180,0.9)"; ctx.lineWidth = 2
    const cx = c.x + c.w / 2, cy = c.y + c.h / 2, s = 5
    ctx.beginPath(); ctx.moveTo(cx - s, cy - s); ctx.lineTo(cx + s, cy + s); ctx.moveTo(cx + s, cy - s); ctx.lineTo(cx - s, cy + s); ctx.stroke()
  }
}
// Draw a grid's scrollbar (track + thumb) on the right edge. No-op when the grid fits (bar === null).
function drawGridScrollbar(ctx, bar) {
  if (!bar) return
  roundRect(ctx, bar.track.x, bar.track.y, bar.track.w, bar.track.h, bar.track.w / 2)
  ctx.fillStyle = "rgba(255,255,255,0.10)"; ctx.fill()
  roundRect(ctx, bar.thumb.x, bar.thumb.y, bar.thumb.w, bar.thumb.h, bar.thumb.w / 2)
  ctx.fillStyle = "rgba(219,231,255,0.60)"; ctx.fill()
}

export function drawCharacterSelectScreen(ctx, canvas, options = {}) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const roster        = normalizeToArray(options.roster)
  const selectedIndex = options.selectedIndex ?? 0
  const p1Selected    = options.p1Selected    ?? null
  const p2Selected    = options.p2Selected    ?? null
  const currentPlayer = options.currentPlayer ?? 1
  const title         = options.title         || "CHARACTER SELECT"
  const isLocked      = typeof options.isLocked === "function" ? options.isLocked : () => false   // Stage 21
  const lockLabel     = typeof options.lockLabel === "function" ? options.lockLabel : () => "Locked"
  const accentFor     = typeof options.accentFor === "function" ? options.accentFor : null        // per-character HUD accent (cursor/hover glow)
  const universeLabel = options.universeLabel || ""   // franchise this grid is filtered to (Part 1 #2 grouping cue)

  _mkAdvance()
  ctx.clearRect(0, 0, w, h)
  drawMkAmbientBackdrop(ctx, canvas)   // Stage 22: themed ambient backdrop — follows the hovered fighter's palette (per-character UI)
  drawMenuParticles(ctx, canvas, { intensity: 2.8, density: 1.4, opacity: 0.62, pop: options.motePop || 0 })   // big HOVERED-fighter motifs (ki sparks, leaves, shards…), dimmed to ambient; opts.motePop flares them on a fresh hover
  // Franchise banner in the subtitle reinforces that the roster is grouped/filtered by world.
  drawHeader(ctx, canvas, title, universeLabel ? `${universeLabel}  ·  Player ${currentPlayer} choose your fighter` : `Player ${currentPlayer} choose your fighter`)

  // Search/filter field (Part 3 #29) — only on the real character select (options.search provided).
  // Drawn BEFORE the empty-results early-return so a query with no matches can still be seen + cleared.
  if (options.search) drawCharSearchField(ctx, canvas, options.search)

  if (!roster.length) {
    const q = options.search?.query
    if (q) {
      drawSubText(ctx, `No fighters match “${q}”`, w / 2, h / 2 - 12, { font: "20px Arial", fill: "rgba(255,214,140,0.95)" })
      drawSubText(ctx, "Clear the search (✕ or Esc) to see all fighters", w / 2, h / 2 + 18, { font: "14px Arial", fill: "rgba(210,220,255,0.7)" })
    } else {
      drawSubText(ctx, "No fighters available", w / 2, h / 2, { font: "20px Arial" })
    }
    return
  }

  // When the SELECT-DEPTH detail panel is showing it overlays the lower half of the screen; the grid
  // then reserves that band (smaller viewport → correct scroll math) so no card hides behind it and the
  // bottom rows stay reachable. Every consumer here (layout, clip, scrollbar) uses the SAME opts.
  const withDetail = !!(options.detailKit && options.detailChar)
  const gridOpts = charSelectGridOpts(canvas, withDetail)
  const rects = getCharacterCardRects(canvas, roster, gridOpts)
  // Clip the cards to the scrollable viewport band so scrolled rows never overdraw the header/footer.
  const vp = getGridViewport(canvas, gridOpts)
  ctx.save()
  ctx.beginPath(); ctx.rect(0, vp.top - 2, w, (vp.bottom - vp.top) + 4); ctx.clip()
  _selTick++
  // Stage-3 lock-in flourish: detect the frame a pick is newly CONFIRMED (a side's selection changed to
  // a non-null value) → kick THAT card's confirm animation. Per-side + per-card, so simultaneous P1/P2
  // picks each flourish on their own card without touching or blocking the other's side.
  const p1Changed = _selPrevPick && p1Selected != null && p1Selected !== _selPrevPick.p1
  const p2Changed = _selPrevPick && p2Selected != null && p2Selected !== _selPrevPick.p2
  _selPrevPick = { p1: p1Selected, p2: p2Selected }

  // Precompute per-card state and advance the eased hover (snappy) + confirm animations — once per card
  // per frame. The heavy drawing happens in renderCard below (two-pass).
  const cards = roster.map((fighter, i) => {
    const rect      = rects[i]
    const isCursor  = i === selectedIndex
    const fighterId = fighter?.id || fighter?.key || fighter?.name || String(i)
    const rosterKey = fighter?.rosterKey || fighter?.id || fighter?.key
    const locked    = !!isLocked(rosterKey)   // Stage 21 — show as a silhouette, not pickable
    const isP1 = p1Selected === fighterId || p1Selected === i
    const isP2 = p2Selected === fighterId || p2Selected === i
    const accent = _cardAccent(fighter, accentFor)   // per-character glow color (drives cursor/hover only)
    const st = _cardState(fighterId)
    const hoverTarget = (isCursor && !locked) ? 1 : 0
    st.hover += (hoverTarget - st.hover) * 0.35       // fast/snappy ease-in and ease-out
    if (Math.abs(st.hover - hoverTarget) < 0.01) st.hover = hoverTarget
    st.confirm = Math.max(0, st.confirm - 0.085)      // lock-in flourish decay (~0.2s beat)
    if ((p1Changed && isP1) || (p2Changed && isP2)) st.confirm = 1   // fresh confirm → kick the flourish
    return { fighter, rect, i, isCursor, fighterId, rosterKey, locked, isP1, isP2, accent, st }
  })

  const renderCard = (c) => {
    const { fighter, rect, i, rosterKey, locked, isP1, isP2, accent, st } = c

    // SCALE: eased hover scale-up (Stage 2) + confirm zoom-punch (Stage 3), about the card center.
    const scale = 1 + st.hover * 0.06 + _confirmZoom(st.confirm)
    const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2
    ctx.save()
    if (scale !== 1) { ctx.translate(cx, cy); ctx.scale(scale, scale); ctx.translate(-cx, -cy) }

    // Selection tint/border: cursor/hover uses the character's OWN accent (alpha eased by hover); P1/P2
    // selected tint stays distinct blue/red so two simultaneous picks never collide/look identical.
    let fill = "rgba(255,255,255,0.07)", stroke = "rgba(255,255,255,0.14)"
    if (st.hover > 0.01) { fill = _withAlpha(accent, 0.30 * st.hover); stroke = accent }
    if (isP1 && isP2)   { fill = "rgba(180,120,255,0.35)"; stroke = "#d7b8ff" }
    else if (isP1)      { fill = "rgba(70,190,255,0.28)";  stroke = "#7fd3ff" }
    else if (isP2)      { fill = "rgba(255,110,110,0.28)"; stroke = "#ff9f9f" }

    // Portrait fill behind the panel (cover-fit, clipped to the card). Falls back to the plain box below.
    const portrait = getPortraitImage(rosterKey)
    const hasPortrait = _imageReady(portrait)
    if (hasPortrait) {
      ctx.save()
      _bevelPath(ctx, rect.x, rect.y, rect.w, rect.h, 12)   // MK-feel angular card shape
      ctx.clip()
      _coverDrawImage(ctx, portrait, rect.x, rect.y, rect.w, rect.h)
      const scrim = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h)
      scrim.addColorStop(0,    "rgba(8,12,26,0.55)")
      scrim.addColorStop(0.45, "rgba(8,12,26,0.18)")
      scrim.addColorStop(1,    "rgba(8,12,26,0.62)")
      ctx.fillStyle = scrim
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h)
      ctx.restore()
    }

    drawPanel(ctx, rect.x, rect.y, rect.w, rect.h, {
      fill: hasPortrait && fill === "rgba(255,255,255,0.07)" ? "rgba(0,0,0,0)" : fill,
      stroke: locked ? "rgba(120,130,150,0.45)" : stroke, lineWidth: 2,
      bevel: true, bevelCut: 12
    })

    // Animated accent GLOW PULSE — pulses in the character accent while hovered, fading with hover.
    if (st.hover > 0.01 && !locked) {
      const pulse = 0.62 + 0.38 * Math.sin(_selTick * 0.18)
      ctx.save()
      ctx.globalAlpha = st.hover
      ctx.shadowBlur  = (9 + 15 * pulse) * st.hover
      ctx.shadowColor = accent
      ctx.strokeStyle = accent; ctx.lineWidth = 2.5
      _bevelPath(ctx, rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2, 11); ctx.stroke()
      ctx.restore()
    }

    // Stage-3 lock-in flourish: a quick accent flash wash over the card as confirm decays.
    if (st.confirm > 0.01 && !locked) {
      ctx.save()
      _bevelPath(ctx, rect.x, rect.y, rect.w, rect.h, 12)
      ctx.fillStyle = _withAlpha(accent, 0.5 * st.confirm)
      ctx.fill()
      ctx.shadowBlur = 26 * st.confirm; ctx.shadowColor = accent
      ctx.strokeStyle = accent; ctx.lineWidth = 3
      _bevelPath(ctx, rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2, 11); ctx.stroke()
      ctx.restore()
    }

    const fighterName = fighter?.name || fighter?.id || fighter?.displayName || fighter?.label || `Fighter ${i + 1}`
    const universe    = fighter?.selectTag || fighter?.universe || fighter?.series || fighter?.origin || ""   // selectTag: MSV1-SUKUNA ("Shinjuku Arc" on both Shinjuku fighters)

    // LOCKED (Stage 21): heavy dark overlay → the portrait reads as a silhouette; show a lock glyph
    // and the unlock requirement instead of the universe/art credit. Still visible, just not pickable.
    if (locked) {
      ctx.save()
      _bevelPath(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.clip()
      ctx.fillStyle = "rgba(6,8,16,0.80)"; ctx.fillRect(rect.x, rect.y, rect.w, rect.h)
      ctx.restore()
      drawCenteredText(ctx, "🔒", rect.x + rect.w / 2, rect.y + 40, { font: "22px Arial", fill: "rgba(220,228,245,0.9)" })
      drawCenteredText(ctx, fighterName, rect.x + rect.w / 2, rect.y + 70, { font: "700 17px Arial", fill: "rgba(210,220,240,0.85)" })
      drawSubText(ctx, lockLabel(rosterKey) || "Locked", rect.x + rect.w / 2, rect.y + 94, { font: "12px Arial", fill: "rgba(255,214,140,0.95)" })
    } else {
      drawCenteredText(ctx, fighterName, rect.x + rect.w / 2, rect.y + 38, {
        font: "700 20px Arial", fill: "#ffffff",
        shadowBlur: hasPortrait ? 4 : 0, shadowColor: "rgba(0,0,0,0.85)"
      })
      if (universe) {
        drawSubText(ctx, universe, rect.x + rect.w / 2, rect.y + 68, { font: "13px Arial", fill: "rgba(220,230,255,0.72)" })
      }
      // Artist credit is NO LONGER drawn inline here — the per-card "Art: …" line was long and
      // cluttered the select grid. All attribution now lives in the dedicated CREDITS screen
      // (main menu → CREDITS), which still lists every SOURCED_ART artist. Attribution preserved,
      // clutter removed. (artistLineForCharacter remains for the credits screen + harness.)
      if (isP1) drawCenteredText(ctx, "P1", rect.x + 18,          rect.y + 16, { font: "700 12px Arial", fill: "#7fd3ff", align: "left",  baseline: "alphabetic" })
      if (isP2) drawCenteredText(ctx, "P2", rect.x + rect.w - 18, rect.y + 16, { font: "700 12px Arial", fill: "#ff9f9f", align: "right", baseline: "alphabetic" })
    }
    ctx.restore()
  }

  // TWO-PASS: draw idle cards first, then hovered/selected/confirming cards ON TOP so their scaled edges
  // and glow are never overdrawn by a later neighbor.
  const topCards = []
  for (const c of cards) {
    if (c.st.hover > 0.01 || c.isP1 || c.isP2 || c.st.confirm > 0.01) topCards.push(c)
    else renderCard(c)
  }
  for (const c of topCards) renderCard(c)
  ctx.restore()

  const bar = getGridScrollbar(roster.length, canvas, gridOpts)
  drawGridScrollbar(ctx, bar)
  if (options.lockMsg) {   // Stage 21: transient "X — Reach Level N" after clicking a locked card
    drawCenteredText(ctx, `🔒 ${options.lockMsg}`, w / 2, h - 58, { font: "700 15px Arial", fill: "#ffd68c" })
  }
  // SELECT DEPTH (Stage 23): stat bars + archetype + move preview for the hovered fighter, in a fixed
  // band over the lower-middle. The grid above reserves this band (see gridOpts) so rows never hide
  // behind it. Drawn only when the caller supplies a kit — the Edo vessel-pick reuses this without one.
  if (withDetail) {
    const d = getSelectDetailRect(canvas)
    drawSelectDetail(ctx, d.x, d.y, d.w, d.h, options.detailChar, options.detailKit)
  }
  drawFooterHint(ctx, canvas, options.randomHint || (bar ? "Click a fighter card to lock in  ·  scroll for more" : "Click a fighter card to lock in"))
}

// Compact per-fighter detail for the select screen (Stage 23): archetype + 4 stat bars (left) and a
// move preview (right), all from the SAME getKit()/characters data the in-game Move List uses.
const _STAT_RANGES = { maxHealth: [950, 1450], attack: [78, 97], defense: [78, 92], speed: [76, 99] }
function _statBar(ctx, x, y, w, label, val, range, color) {
  const [lo, hi] = range, pct = Math.max(0.06, Math.min(1, ((val || lo) - lo) / (hi - lo)))
  ctx.font = "700 11px Arial"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = "rgba(200,215,245,0.85)"
  ctx.fillText(label, x, y)
  const bx = x + 44, bw = w - 44
  ctx.fillStyle = "rgba(255,255,255,0.10)"; fillRoundRect(ctx, bx, y - 5, bw, 10, 5)
  ctx.fillStyle = color; fillRoundRect(ctx, bx, y - 5, bw * pct, 10, 5)
  ctx.fillStyle = "rgba(230,238,255,0.75)"; ctx.textAlign = "right"; ctx.fillText(String(val ?? "—"), x + w, y)
}
export function drawSelectDetail(ctx, x, y, w, h, char, kit) {
  drawPanel(ctx, x, y, w, h, { fill: "rgba(8,14,30,0.82)", stroke: "rgba(130,170,255,0.35)", lineWidth: 1, radius: 12 })
  const s = char?.stats || {}
  const pad = 18, colW = Math.min(300, w * 0.34)
  // ── LEFT: name + archetype tag + difficulty + stat bars ──
  let ly = y + 24, lx = x + pad
  drawCenteredText(ctx, char?.name || kit?.name || "", lx, ly, { font: "800 18px Arial", fill: "#fff", align: "left", baseline: "middle" })
  if (char?.universe) {   // the franchise, right-aligned on the name row
    ctx.font = "800 10px Arial"; ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillStyle = "rgba(190,205,240,0.75)"
    ctx.fillText(universeDisplayName(char.universe, "").toUpperCase(), x + colW, ly)
  }
  ly += 20
  ctx.font = "700 12px Arial"; ctx.textAlign = "left"; ctx.textBaseline = "middle"
  ctx.fillStyle = "#8fd0ff"; ctx.fillText(kit?.type || "All-Rounder", lx, ly)
  if (kit?.difficulty) { ctx.fillStyle = "#ffd27f"; ctx.textAlign = "right"; ctx.fillText(kit.difficulty, x + colW, ly) }
  ly += 22
  _statBar(ctx, lx, ly, colW - pad, "HP",  s.maxHealth, _STAT_RANGES.maxHealth, "#22c55e"); ly += 22
  _statBar(ctx, lx, ly, colW - pad, "ATK", s.attack,    _STAT_RANGES.attack,    "#f59e0b"); ly += 22
  _statBar(ctx, lx, ly, colW - pad, "DEF", s.defense,   _STAT_RANGES.defense,   "#38bdf8"); ly += 22
  _statBar(ctx, lx, ly, colW - pad, "SPD", s.speed,     _STAT_RANGES.speed,     "#a78bfa"); ly += 20
  // one-line bio (wrapped, up to 3 lines) under the stat bars
  const bio = fighterBio(char?.rosterKey, char)
  if (bio) {
    ctx.font = "italic 11px Arial"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = "rgba(215,225,250,0.82)"
    const maxW = colW - pad, words = String(bio).split(/\s+/), lines = []; let cur = ""
    for (const wd of words) { const t = cur ? cur + " " + wd : wd; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = wd } else cur = t }
    if (cur) lines.push(cur)
    const room = Math.max(1, Math.min(3, Math.floor((y + h - 8 - ly) / 14) + 1))
    if (lines.length > room) { lines.length = room; let l = lines[room - 1]; while (l && ctx.measureText(l + "…").width > maxW) l = l.slice(0, -1); lines[room - 1] = l.replace(/[\s,.;:—-]+$/, "") + "…" }
    for (const l of lines) { ctx.fillText(l, lx, ly); ly += 14 }
  }
  // ── RIGHT: move preview (specials + ultimate + a couple basics) from the kit ──
  let rx = x + colW + 12, ry = y + 24, rw = w - colW - 12 - pad
  ctx.strokeStyle = "rgba(255,255,255,0.10)"; ctx.beginPath(); ctx.moveTo(x + colW, y + 12); ctx.lineTo(x + colW, y + h - 12); ctx.stroke()
  drawCenteredText(ctx, "MOVES", rx, ry, { font: "800 12px Arial", fill: "#7fd3ff", align: "left", baseline: "middle" }); ry += 18
  const moveRow = (name, input, cost) => {
    if (ry > y + h - 14) return
    ctx.font = "12px Arial"; ctx.textBaseline = "middle"
    ctx.textAlign = "left"; ctx.fillStyle = "#fff"; ctx.fillText(name, rx, ry)
    ctx.textAlign = "left"; ctx.fillStyle = "rgba(150,200,255,0.9)"; ctx.fillText(input, rx + rw * 0.5, ry)
    if (cost != null) { ctx.textAlign = "right"; ctx.fillStyle = "rgba(255,210,140,0.9)"; ctx.fillText(cost, rx + rw, ry) }
    ry += 16
  }
  for (const sp of (kit?.specials || []).slice(0, 3)) moveRow(sp.name, sp.input, sp.cost ? `${sp.cost}` : "free")
  if (kit?.mobility) moveRow(kit.mobility.name, kit.mobility.input, kit.mobility.cost ? `${kit.mobility.cost}` : "free")
  if (kit?.ultimate) moveRow(kit.ultimate.name, kit.ultimate.input, kit.ultimate.cost ? `${kit.ultimate.cost}` : "—")
  const basics = (kit?.basics || []).slice(0, 2).map(b => b.name).join(" · ")
  if (basics && ry <= y + h - 14) { ctx.font = "italic 11px Arial"; ctx.textAlign = "left"; ctx.fillStyle = "rgba(200,215,245,0.6)"; ctx.fillText("Basics: " + basics, rx, ry) }
}

// ─────────────────────────────────────────────
// CREDITS  (scrolling attribution screen — Stage 18)
// ─────────────────────────────────────────────
// Renders the CREDITS sections from credits.js, offset by `scrollY`. Returns the total content
// height so the caller can clamp/auto-scroll. Pure draw — no state. A BACK button rect is
// provided by the caller (game.js) and drawn on top after this returns.
// Stage 16: thumbnail image cache for the credits screen (mirrors getPortraitImage). Tracks an errored
// flag so an unresolvable/broken source is flagged explicitly rather than shown as a broken image.
const _thumbCache = new Map()
function _getThumbImage(file) {
  if (!file) return null
  if (!_thumbCache.has(file)) {
    const img = new Image(); img._errored = false
    img.onerror = () => { img._errored = true }
    img.src = /^(\.\/|\/|https?:)/.test(file) ? file : "./" + file
    _thumbCache.set(file, img)
  }
  return _thumbCache.get(file)
}

export function drawCreditsScreen(ctx, canvas, scrollY = 0, opts = {}) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const thumbs = opts.thumbnails || {}
  _mkAdvance()
  ctx.clearRect(0, 0, w, h)
  drawMkAmbientBackdrop(ctx, canvas, { top: "#070b16", bottom: "#141d33" })   // Stage 22: consistent ambient backdrop

  const cx = w / 2
  const TOP = 96, LINE = 26, GAP_SECTION = 44, GAP_ENTRY = 8
  let y = TOP - scrollY

  // Clip the scrolling body so it never overdraws the fixed header/footer bands.
  ctx.save()
  ctx.beginPath(); ctx.rect(0, 70, w, h - 140); ctx.clip()

  ctx.fillStyle = "#ffffff"; ctx.font = _titleFont(400, 34); ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"
  try { ctx.letterSpacing = "1px" } catch (_) {}
  ctx.fillText("CREDITS & ATTRIBUTION", cx, y + 14)
  try { ctx.letterSpacing = "0px" } catch (_) {}; y += GAP_SECTION

  for (const sec of CREDITS) {
    ctx.fillStyle = "#8fd0ff"; ctx.font = _uiFont(700, 20); ctx.textAlign = "center"
    ctx.fillText(sec.section.toUpperCase(), cx, y); y += LINE + 4

    for (const e of (sec.entries || [])) {
      const tinfo = thumbs[e.work]   // sourced sprite entries carry a resolved thumbnail record
      if (tinfo) {
        // Metallic attribution card: real sheet thumbnail (left) + work / artists / source (right).
        const rowH = 84, rowW = Math.min(660, w * 0.62), rx = cx - rowW / 2
        _metalPanel(ctx, rx, y, rowW, rowH, _MK_ACCENT, 12, 0)
        const thumbSz = rowH - 20, tx = rx + 10, ty = y + 10
        const img = _getThumbImage(tinfo.file)
        ctx.save()
        _bevelPath(ctx, tx, ty, thumbSz, thumbSz, 8); ctx.clip()
        ctx.fillStyle = "rgba(0,0,0,0.5)"; ctx.fillRect(tx, ty, thumbSz, thumbSz)
        if (tinfo.found && _imageReady(img)) {
          _coverDrawImage(ctx, img, tx, ty, thumbSz, thumbSz, 0.10)
        }
        ctx.restore()
        _bevelPath(ctx, tx, ty, thumbSz, thumbSz, 8); ctx.strokeStyle = _withAlpha(_MK_ACCENT, 0.7); ctx.lineWidth = 1.5; ctx.stroke()
        // EXPLICIT FLAG when the real source file can't be resolved (never a placeholder image).
        if (!tinfo.found || (img && img._errored)) {
          drawCenteredText(ctx, "⚠", tx + thumbSz / 2, ty + thumbSz / 2, { font: _uiFont(500, 22), fill: "#fca5a5", baseline: "middle" })
        }
        // text column
        const txt = tx + thumbSz + 16
        ctx.save(); ctx.beginPath(); ctx.rect(txt, y, rx + rowW - txt - 14, rowH); ctx.clip()   // long source lines stay inside the card
        drawCenteredText(ctx, e.work, txt, y + 26, { font: _uiFont(700, 17), fill: "#ffffff", align: "left", baseline: "middle" })
        drawCenteredText(ctx, `by ${(e.artists || []).join(", ")}`, txt, y + 48, { font: _uiFont(500, 14), fill: "rgba(255,224,150,0.95)", align: "left", baseline: "middle" })
        const srcLine = (!tinfo.found || (img && img._errored))
          ? `⚠ source sheet not found on disk (${String(tinfo.file || "no matching file").replace(/^\.\//, "")})`
          : `${e.source || ""}  ·  ${String(tinfo.file).replace(/^\.\//, "")}`
        drawCenteredText(ctx, srcLine, txt, y + 68, { font: _uiFont(500, 12), fill: (!tinfo.found || img?._errored) ? "#fca5a5" : "rgba(200,215,245,0.7)", align: "left", baseline: "middle" })
        ctx.restore()
        y += rowH + GAP_ENTRY
      } else {
        ctx.fillStyle = "#ffffff"; ctx.font = _uiFont(600, 17); ctx.textAlign = "center"
        ctx.fillText(e.work, cx, y); y += LINE - 4
        const by = `by ${(e.artists || []).join(", ")}${e.source ? `  ·  ${e.source}` : ""}`
        ctx.fillStyle = "rgba(255,224,150,0.95)"; ctx.font = _uiFont(500, 15)
        ctx.fillText(by, cx, y); y += LINE + GAP_ENTRY
      }
    }
    for (const ln of (sec.lines || [])) {
      if (ln === "") { y += LINE / 2; continue }
      ctx.fillStyle = "rgba(214,226,255,0.82)"; ctx.font = _uiFont(500, 14)
      ctx.fillText(ln, cx, y); y += LINE - 4
    }
    y += GAP_SECTION
  }
  ctx.restore()

  const contentHeight = (y + scrollY) - (TOP - GAP_SECTION)
  drawFooterHint(ctx, canvas, "Scroll to read  ·  click BACK to return")
  return contentHeight
}

// ─────────────────────────────────────────────
// STAGE SELECT
// ─────────────────────────────────────────────
export function drawStageSelectScreen(ctx, canvas, stages = [], selectedIndex = 0) {
  _mkAdvance()
  const { width: w, height: h } = getCanvasSize(canvas)
  stages = normalizeToArray(stages)
  ctx.clearRect(0, 0, w, h)
  drawMkAmbientBackdrop(ctx, canvas, { top: "#0b1021", bottom: "#1b2742" })
  drawHeader(ctx, canvas, "STAGE SELECT", "Choose where the battle begins")

  if (!stages.length) {
    drawSubText(ctx, "No stages available", w / 2, h / 2, { font: "20px Arial" })
    return
  }

  const rects = getStageCardRects(canvas, stages)
  const cut = 14
  const drawCard = (i) => {
    const stage      = stages[i]
    const rect       = rects[i]
    const isSelected = i === selectedIndex
    const cardImage  = getStageCardImage(stage)   // stageCards.js: rendered from the real in-game background
    const bgImage    = _imageReady(cardImage) ? cardImage : getStageBackgroundImage(stage)
    const accent     = stage?.accent || _MK_ACCENT
    const st  = _cardState(`stage:${stage?.name || i}`)
    const target = isSelected ? 1 : 0
    st.hover += (target - st.hover) * 0.35
    if (Math.abs(st.hover - target) < 0.01) st.hover = target
    const scale = 1 + st.hover * 0.05
    const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2

    ctx.save()
    if (scale !== 1) { ctx.translate(cx, cy); ctx.scale(scale, scale); ctx.translate(-cx, -cy) }

    // PREVIEW: real backgroundImage cover-fit (aspect-preserving, same technique as portraits), else the
    // stage's own sky→mid→floor palette gradient. Clipped to the angular card shape.
    ctx.save()
    _bevelPath(ctx, rect.x, rect.y, rect.w, rect.h, cut); ctx.clip()
    if (_imageReady(bgImage)) {
      _coverDrawImage(ctx, bgImage, rect.x, rect.y, rect.w, rect.h, bgImage === cardImage ? 0.55 : 0.30)
    } else {
      const preview = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h)
      preview.addColorStop(0, stage?.sky || "#6ea8ff"); preview.addColorStop(0.62, stage?.mid || "#5d7bd8"); preview.addColorStop(1, stage?.floor || "#3d465c")
      ctx.fillStyle = preview; ctx.fillRect(rect.x, rect.y, rect.w, rect.h)
    }
    // legibility scrim toward the bottom (name band)
    const overlay = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h)
    overlay.addColorStop(0, "rgba(4,7,14,0.10)"); overlay.addColorStop(0.55, "rgba(4,7,14,0.18)"); overlay.addColorStop(1, "rgba(4,7,14,0.72)")
    ctx.fillStyle = overlay; ctx.fillRect(rect.x, rect.y, rect.w, rect.h)
    // stage-accent divider bar above the name
    ctx.fillStyle = accent; ctx.globalAlpha = 0.5 + 0.5 * st.hover
    ctx.fillRect(rect.x + cut, rect.y + rect.h * 0.66, rect.w - cut * 2, 3)
    ctx.restore()

    // Angular metallic border — bright stage accent + glow-pulse when hovered/selected.
    _bevelPath(ctx, rect.x, rect.y, rect.w, rect.h, cut)
    if (st.hover > 0.01) { const pulse = 0.6 + 0.4 * Math.sin(_mkFrame * 0.18); ctx.shadowBlur = (10 + 16 * pulse) * st.hover; ctx.shadowColor = accent }
    ctx.strokeStyle = st.hover > 0.01 ? accent : "rgba(255,255,255,0.20)"
    ctx.lineWidth = 2 + st.hover * 1.5
    ctx.stroke(); ctx.shadowBlur = 0

    drawCenteredText(ctx, stage?.name || stage?.id || `Stage ${i + 1}`,
      rect.x + rect.w / 2, rect.y + rect.h - 22, { font: "800 18px Arial", fill: "#ffffff", shadowBlur: 4, shadowColor: "rgba(0,0,0,0.85)" })
    ctx.restore()
  }
  // Two-pass: non-selected first, the selected/hovered card (scaled + glowing) on top.
  stages.forEach((_, i) => { if (i !== selectedIndex) drawCard(i) })
  if (stages[selectedIndex]) drawCard(selectedIndex)

  drawFooterHint(ctx, canvas, "Click a stage card to begin the match")
}

// ─────────────────────────────────────────────
// BATTLE BACKGROUND
// ─────────────────────────────────────────────
// ─────────────────────────────────────────────
// PROCEDURAL STAGE LANDMARKS
// Distinct, series-recognizable skylines drawn behind the fighters. Keyed by
// stage.landmark. Sits above groundY (the floor covers their base). Returns
// true when it drew a custom landmark, false to use the generic mountains.
// Window/light patterns are deterministic (no per-frame flicker).
// ─────────────────────────────────────────────
function _litWindows(ctx, x, y, w, h, cols, rows, color, seed = 1) {
  const cw = w / cols, ch = h / rows
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    if (((c * 7 + r * 13 + seed * 5) % 5) < 2) continue
    ctx.fillStyle = color
    ctx.fillRect(x + c * cw + cw * 0.2, y + r * ch + ch * 0.2, cw * 0.55, ch * 0.5)
  }
}

// ── Cheap, purely-COSMETIC ambient helpers (background depth only) ───────────────
// Every one draws in an UPPER SKY BAND well above the fighters — never near the
// ground / collision area, never a solid object that could read as a hazard. Motion
// is wall-clock (performance.now) driven, exactly like the existing animated stages,
// so it has ZERO effect on the simulation (pure render). Alphas are deliberately low
// so this reads as atmosphere, not new content. Layout is seeded per-stage so no two
// share the same look.

// Soft translucent clouds drifting slowly sideways across a sky band.
function _ambientClouds(ctx, worldWidth, t, { bandTop = 36, bandH = 64, count = 4, speed = 8, scale = 1, color = "255,255,255", alpha = 0.10, seed = 0 } = {}) {
  ctx.save()
  const span = worldWidth + 340
  for (let i = 0; i < count; i++) {
    const cx = (((i * span) / count + t * speed + seed * 57) % span) - 170
    const cy = bandTop + ((i * 37 + seed * 13) % Math.max(1, bandH))
    const r = (32 + (i % 3) * 15) * scale
    ctx.fillStyle = `rgba(${color},${alpha})`
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.arc(cx + r * 0.85, cy + 6, r * 0.7, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.arc(cx - r * 0.85, cy + 8, r * 0.6, 0, Math.PI * 2); ctx.fill()
  }
  ctx.restore()
}

// Twinkling stars for night skies: fixed pseudo-random positions, oscillating alpha.
function _ambientStars(ctx, worldWidth, t, { bandTop = 20, bandH = 220, count = 40, color = "255,255,255", maxAlpha = 0.7, seed = 1 } = {}) {
  ctx.save()
  for (let i = 0; i < count; i++) {
    const hx = ((i * 9301 + seed * 49297) % 233280) / 233280
    const hy = ((i * 4523 + seed * 12345) % 99991) / 99991
    const sx = hx * worldWidth
    const sy = bandTop + hy * bandH
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2 + i * 1.7))
    ctx.fillStyle = `rgba(${color},${(maxAlpha * tw).toFixed(3)})`
    ctx.fillRect(sx, sy, 2, 2)
  }
  ctx.restore()
}

// Slow-drifting motes (dust / light specks) for interior / arena stages. Tiny + faint
// so they read as floating atmosphere, confined to an upper band, never near the floor.
function _ambientMotes(ctx, worldWidth, t, { bandTop = 60, bandH = 180, count = 18, color = "232,121,249", alpha = 0.22, speed = 12, seed = 2 } = {}) {
  ctx.save()
  for (let i = 0; i < count; i++) {
    const hx = ((i * 6151 + seed * 331) % 100003) / 100003
    const mx = hx * worldWidth + Math.sin(t * 0.5 + i) * 12
    const my = bandTop + (((i * 53) + t * speed) % Math.max(1, bandH))
    ctx.globalAlpha = alpha * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t + i)))
    ctx.fillStyle = `rgb(${color})`
    ctx.beginPath(); ctx.arc(mx, my, 1.6, 0, Math.PI * 2); ctx.fill()
  }
  ctx.restore()
}

function drawStageLandmarks(ctx, stage, worldWidth, groundY, h, accent) {
  const id = stage?.landmark
  if (!id) return false
  const t = performance.now() * 0.001
  ctx.save()

  switch (id) {
    case "jujutsu_high": {
      // Rolling hills + a Japanese school hall with a sloped tiled roof + sakura.
      ctx.fillStyle = "rgba(40,80,55,0.5)"
      ctx.beginPath(); ctx.moveTo(0, groundY)
      for (let x = 0; x <= worldWidth; x += worldWidth / 6) ctx.lineTo(x, groundY - 120 - Math.sin(x * 0.002) * 50)
      ctx.lineTo(worldWidth, groundY); ctx.closePath(); ctx.fill()
      const bx = worldWidth * 0.4, bw = worldWidth * 0.2, by = groundY - 200
      ctx.fillStyle = "#cbd5e1"; ctx.fillRect(bx, by, bw, 200)
      ctx.fillStyle = "#475569"; ctx.beginPath()
      ctx.moveTo(bx - 24, by); ctx.lineTo(bx + bw / 2, by - 60); ctx.lineTo(bx + bw + 24, by); ctx.closePath(); ctx.fill()
      _litWindows(ctx, bx, by + 20, bw, 160, 8, 4, "rgba(120,170,255,0.5)", 2)
      for (const sx of [worldWidth * 0.12, worldWidth * 0.7, worldWidth * 0.88]) {
        ctx.fillStyle = "#5b3a29"; ctx.fillRect(sx, groundY - 90, 10, 90)
        ctx.fillStyle = "rgba(249,168,212,0.8)"
        ctx.beginPath(); ctx.arc(sx + 5, groundY - 100, 34, 0, Math.PI * 2); ctx.fill()
      }
      break
    }
    case "shibuya": {
      // Night skyscrapers + a giant neon billboard + crossing glow.
      const cols = 9
      for (let i = 0; i < cols; i++) {
        const bw = worldWidth / cols, bx = i * bw
        const bh = 180 + ((i * 53) % 160)
        ctx.fillStyle = i % 2 ? "#0a0f1f" : "#11182b"
        ctx.fillRect(bx + 6, groundY - bh, bw - 12, bh)
        _litWindows(ctx, bx + 6, groundY - bh, bw - 12, bh, 5, Math.floor(bh / 26), "rgba(255,210,120,0.45)", i)
      }
      const sx = worldWidth * 0.55, sy = groundY - 320
      ctx.fillStyle = "#020308"; ctx.fillRect(sx, sy, 220, 130)
      const glow = ctx.createLinearGradient(sx, sy, sx + 220, sy + 130)
      glow.addColorStop(0, "#ef4444"); glow.addColorStop(0.5, "#a855f7"); glow.addColorStop(1, "#3b82f6")
      ctx.globalAlpha = 0.55 + Math.sin(t * 3) * 0.2; ctx.fillStyle = glow
      ctx.fillRect(sx + 8, sy + 8, 204, 114); ctx.globalAlpha = 1
      ctx.fillStyle = "rgba(120,180,255,0.10)"; ctx.fillRect(0, groundY - 24, worldWidth, 24)
      break
    }
    case "hidden_leaf": {
      // Hokage Rock cliff with carved faces on the left + village rooftops.
      const cw = worldWidth * 0.34
      ctx.fillStyle = "#6b4f2a"; ctx.fillRect(0, groundY - 300, cw, 300)
      ctx.fillStyle = "#7c5a30"
      ctx.beginPath(); ctx.moveTo(cw, groundY - 300); ctx.lineTo(cw + 90, groundY - 230); ctx.lineTo(cw + 60, groundY); ctx.lineTo(cw, groundY); ctx.closePath(); ctx.fill()
      for (let f = 0; f < 4; f++) {
        const fx = 30 + f * (cw - 60) / 4
        ctx.fillStyle = "rgba(40,28,14,0.55)"; ctx.fillRect(fx, groundY - 250, (cw - 60) / 4 - 16, 90)
        ctx.fillStyle = "rgba(20,14,6,0.7)"
        ctx.fillRect(fx + 10, groundY - 225, 8, 8); ctx.fillRect(fx + 34, groundY - 225, 8, 8)
      }
      for (let i = 0; i < 7; i++) {
        const rx = cw + 40 + i * (worldWidth - cw) / 7
        ctx.fillStyle = "#b45309"; ctx.fillRect(rx, groundY - 70, 90, 70)
        ctx.fillStyle = "#7c2d12"; ctx.beginPath()
        ctx.moveTo(rx - 8, groundY - 70); ctx.lineTo(rx + 45, groundY - 100); ctx.lineTo(rx + 98, groundY - 70); ctx.closePath(); ctx.fill()
      }
      // Ambient: soft clouds drifting over the village sky (daytime).
      _ambientClouds(ctx, worldWidth, t, { bandTop: 40, bandH: 70, count: 4, speed: 9, color: "255,255,255", alpha: 0.10, seed: 3 })
      break
    }
    case "valley_of_end": {
      // Two colossal facing statues over a waterfall + mist.
      const wf = worldWidth * 0.5
      ctx.fillStyle = "#cbd5e1"; ctx.globalAlpha = 0.8
      ctx.fillRect(wf - 70, groundY - 360, 140, 360); ctx.globalAlpha = 1
      const drawStatue = (sx, dir) => {
        ctx.fillStyle = "#445"
        ctx.fillRect(sx - 50 * dir, groundY - 330, 100, 330)              // body
        ctx.beginPath(); ctx.arc(sx, groundY - 350, 40, 0, Math.PI * 2); ctx.fill()  // head
        ctx.fillRect(sx, groundY - 250, 130 * dir, 28)                    // outstretched arm
      }
      drawStatue(worldWidth * 0.16, 1)
      drawStatue(worldWidth * 0.84, -1)
      ctx.fillStyle = "rgba(226,232,240,0.18)"
      ctx.fillRect(0, groundY - 60, worldWidth, 60)
      break
    }
    case "namek": {
      // Twin suns + jagged blue-green spires and a rock arch.
      ctx.fillStyle = "rgba(254,240,138,0.7)"
      ctx.beginPath(); ctx.arc(worldWidth * 0.2, 120, 60, 0, Math.PI * 2); ctx.fill()
      ctx.beginPath(); ctx.arc(worldWidth * 0.78, 90, 40, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = "#0f766e"
      for (let i = 0; i < 6; i++) {
        const sx = worldWidth * (0.08 + i * 0.16)
        ctx.beginPath(); ctx.moveTo(sx, groundY); ctx.lineTo(sx + 40, groundY - 200 - (i % 3) * 60); ctx.lineTo(sx + 80, groundY); ctx.closePath(); ctx.fill()
      }
      ctx.strokeStyle = "#115e59"; ctx.lineWidth = 26
      ctx.beginPath(); ctx.arc(worldWidth * 0.5, groundY, 120, Math.PI, 0); ctx.stroke()
      // Ambient: pale alien cloud wisps drifting across Namek's green sky.
      _ambientClouds(ctx, worldWidth, t, { bandTop: 46, bandH: 80, count: 3, speed: 6, scale: 1.2, color: "190,240,210", alpha: 0.09, seed: 5 })
      break
    }
    case "tournament": {
      // Bright stadium: tiered stands with a crowd + banner flags + ring apron.
      ctx.fillStyle = "#7c5236"; ctx.fillRect(0, groundY - 150, worldWidth, 150)
      for (let tier = 0; tier < 3; tier++) {
        const ty = groundY - 150 + tier * 46
        ctx.fillStyle = tier % 2 ? "#92400e" : "#a3540f"; ctx.fillRect(0, ty, worldWidth, 42)
        for (let x = 0; x < worldWidth; x += 22) {
          ctx.fillStyle = `hsl(${(x + tier * 40) % 360}, 60%, 60%)`
          ctx.beginPath(); ctx.arc(x + 11, ty + 14, 5, 0, Math.PI * 2); ctx.fill()
        }
      }
      for (let i = 0; i <= 8; i++) {
        const fx = i * worldWidth / 8
        ctx.fillStyle = i % 2 ? "#ef4444" : "#fde68a"
        ctx.beginPath(); ctx.moveTo(fx, groundY - 170); ctx.lineTo(fx + 26, groundY - 162); ctx.lineTo(fx, groundY - 154); ctx.closePath(); ctx.fill()
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, groundY - 170); ctx.lineTo(fx, groundY - 150); ctx.stroke()
      }
      // Ambient: bright drifting clouds high above the open-air stadium.
      _ambientClouds(ctx, worldWidth, t, { bandTop: 34, bandH: 60, count: 4, speed: 10, color: "255,255,255", alpha: 0.12, seed: 7 })
      break
    }
    case "mugen_train": {
      // Full moon + a steam locomotive on rails with rising smoke.
      ctx.fillStyle = "#f1f5f9"; ctx.globalAlpha = 0.9
      ctx.beginPath(); ctx.arc(worldWidth * 0.78, 110, 64, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1
      const tx = worldWidth * 0.16, ty = groundY - 120
      ctx.fillStyle = "#0b0b12"; ctx.fillRect(tx, ty, worldWidth * 0.6, 90)               // carriages
      ctx.fillStyle = "#15151f"; ctx.fillRect(tx - 130, ty - 20, 150, 110)               // engine
      ctx.fillStyle = "#1f2937"; ctx.fillRect(tx - 70, ty - 60, 36, 44)                  // funnel
      ctx.fillStyle = "rgba(245,158,11,0.8)"
      for (let i = 0; i < 10; i++) ctx.fillRect(tx + 14 + i * (worldWidth * 0.6 / 10), ty + 30, 22, 26)  // windows
      ctx.fillStyle = "#334155"; ctx.fillRect(tx - 140, ty + 92, worldWidth * 0.66, 8)   // rail
      ctx.globalAlpha = 0.5; ctx.fillStyle = "#cbd5e1"
      for (let i = 0; i < 5; i++) { const sx = tx - 50 + Math.sin(t + i) * 14; ctx.beginPath(); ctx.arc(sx, ty - 70 - i * 26, 16 + i * 5, 0, Math.PI * 2); ctx.fill() }
      ctx.globalAlpha = 1
      break
    }
    case "citadel": {
      // Sci-fi spires + swirling green portals in an alien sky.
      ctx.fillStyle = "#0b1020"
      for (let i = 0; i < 7; i++) {
        const bx = i * worldWidth / 7 + 20, bh = 200 + ((i * 71) % 180)
        ctx.fillRect(bx, groundY - bh, worldWidth / 12, bh)
        ctx.fillStyle = "rgba(57,255,20,0.35)"; ctx.fillRect(bx + 4, groundY - bh, 4, bh)
        ctx.fillStyle = "#0b1020"
      }
      for (const [px, py, pr] of [[worldWidth * 0.3, 160, 70], [worldWidth * 0.72, 220, 95]]) {
        for (let k = 4; k >= 0; k--) {
          ctx.globalAlpha = 0.18 + k * 0.12
          ctx.strokeStyle = k % 2 ? "#39ff14" : "#16a34a"; ctx.lineWidth = 6
          ctx.beginPath(); ctx.arc(px, py, pr - k * 11, t * (1 + k * 0.3) % (Math.PI * 2), Math.PI * 1.6 + t); ctx.stroke()
        }
        ctx.globalAlpha = 1
      }
      break
    }
    case "null_void": {
      // Purple void: floating rock islands, a green rift glow, flickering bolts.
      const glow = ctx.createRadialGradient(worldWidth * 0.5, groundY - 200, 20, worldWidth * 0.5, groundY - 200, 360)
      glow.addColorStop(0, "rgba(34,211,238,0.4)"); glow.addColorStop(1, "transparent")
      ctx.fillStyle = glow; ctx.fillRect(0, 0, worldWidth, groundY)
      ctx.fillStyle = "#3b1d63"
      for (const [ix, iy, iw] of [[worldWidth * 0.18, groundY - 260, 220], [worldWidth * 0.62, groundY - 320, 180], [worldWidth * 0.85, groundY - 200, 140]]) {
        ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(ix + iw, iy); ctx.lineTo(ix + iw * 0.7, iy + 70); ctx.lineTo(ix + iw * 0.3, iy + 60); ctx.closePath(); ctx.fill()
        ctx.fillStyle = "#4c1d95"; ctx.fillRect(ix + iw * 0.2, iy - 16, iw * 0.6, 16); ctx.fillStyle = "#3b1d63"
      }
      if (Math.sin(t * 6) > 0.6) {
        ctx.strokeStyle = "rgba(34,211,238,0.8)"; ctx.lineWidth = 3
        ctx.beginPath(); ctx.moveTo(worldWidth * 0.5, 40)
        ctx.lineTo(worldWidth * 0.46, groundY * 0.4); ctx.lineTo(worldWidth * 0.54, groundY * 0.55); ctx.lineTo(worldWidth * 0.48, groundY - 180); ctx.stroke()
      }
      break
    }
    case "shadow_garden": {
      // Gothic pillars in mist with drifting red rose petals.
      ctx.fillStyle = "rgba(30,20,45,0.7)"
      for (let i = 0; i < 6; i++) {
        const px = worldWidth * (0.08 + i * 0.17)
        ctx.fillRect(px, groundY - 280, 46, 280)
        ctx.fillRect(px - 12, groundY - 280, 70, 18)
        ctx.fillRect(px - 12, groundY - 30, 70, 18)
      }
      ctx.fillStyle = "rgba(124,58,237,0.12)"; ctx.fillRect(0, groundY - 120, worldWidth, 120)
      ctx.fillStyle = "rgba(239,68,68,0.7)"
      for (let i = 0; i < 14; i++) {
        const rx = (i * worldWidth / 14 + t * 30) % worldWidth
        const ry = (groundY - 260 + ((i * 80 + t * 40) % 240))
        ctx.beginPath(); ctx.arc(rx, ry, 4, 0, Math.PI * 2); ctx.fill()
      }
      break
    }
    case "seireitei": {
      // Bleach — Soul Society / Seireitei: white tiled-roof wall segments + the Sōkyoku execution hill.
      for (let i = 0; i < 7; i++) {
        const seg = worldWidth / 7, wx = i * seg
        ctx.fillStyle = "#eef2f6"; ctx.fillRect(wx + 8, groundY - 150, seg - 16, 150)
        ctx.fillStyle = "#334155"; ctx.beginPath()
        ctx.moveTo(wx + 2, groundY - 150); ctx.lineTo(wx + seg / 2, groundY - 176); ctx.lineTo(wx + seg - 2, groundY - 150); ctx.closePath(); ctx.fill()
      }
      const hx = worldWidth * 0.8
      ctx.fillStyle = "#9aa7b4"; ctx.beginPath()
      ctx.moveTo(hx - 170, groundY); ctx.lineTo(hx, groundY - 270); ctx.lineTo(hx + 170, groundY); ctx.closePath(); ctx.fill()
      ctx.strokeStyle = accent; ctx.lineWidth = 8
      ctx.beginPath(); ctx.moveTo(hx - 30, groundY - 250); ctx.lineTo(hx - 30, groundY - 150); ctx.lineTo(hx + 30, groundY - 150); ctx.lineTo(hx + 30, groundY - 250); ctx.stroke()
      // Ambient: soft clouds drifting over the Seireitei sky (dawn palette).
      _ambientClouds(ctx, worldWidth, t, { bandTop: 42, bandH: 70, count: 3, speed: 7, scale: 1.15, color: "255,248,240", alpha: 0.11, seed: 11 })
      break
    }
    case "woodsboro": {
      // Horror — Woodsboro at night: a big pale moon, suburban gable houses (one blood-lit window), picket fence.
      ctx.fillStyle = "rgba(226,232,240,0.85)"; ctx.beginPath(); ctx.arc(worldWidth * 0.22, 120, 58, 0, Math.PI * 2); ctx.fill()
      for (let i = 0; i < 5; i++) {
        const hw = 150, hx = worldWidth * (0.1 + i * 0.2), hy = groundY - 120
        ctx.fillStyle = i % 2 ? "#232a38" : "#2b3346"; ctx.fillRect(hx, hy, hw, 120)
        ctx.beginPath(); ctx.moveTo(hx - 14, hy); ctx.lineTo(hx + hw / 2, hy - 60); ctx.lineTo(hx + hw + 14, hy); ctx.closePath(); ctx.fill()
        ctx.fillStyle = i === 1 ? accent : "rgba(180,190,120,0.22)"; ctx.fillRect(hx + hw * 0.6, hy + 34, 30, 34)
      }
      ctx.fillStyle = "rgba(200,205,215,0.5)"
      for (let x = 0; x < worldWidth; x += 26) ctx.fillRect(x, groundY - 40, 8, 40)
      ctx.fillRect(0, groundY - 30, worldWidth, 6)
      // Ambient: twinkling stars scattered across the night sky (kept well above the houses).
      _ambientStars(ctx, worldWidth, t, { bandTop: 20, bandH: Math.max(80, groundY - 320), count: 46, color: "226,232,240", maxAlpha: 0.6, seed: 13 })
      break
    }
    case "heavens_arena": {
      // HxH — Heaven's Arena: a colossal tiered tower behind a raised, roped fighting ring.
      const tx = worldWidth * 0.5, tw = worldWidth * 0.3
      for (let f = 0; f < 8; f++) {
        const fw = tw * (1 - f * 0.09), fy = groundY - 120 - f * 42
        ctx.fillStyle = f % 2 ? "#5a4a94" : "#6b5aa8"; ctx.fillRect(tx - fw / 2, fy, fw, 40)
        _litWindows(ctx, tx - fw / 2, fy, fw, 40, 8, 1, "rgba(232,121,249,0.4)", f)
      }
      ctx.fillStyle = "#2b2350"; ctx.fillRect(worldWidth * 0.2, groundY - 46, worldWidth * 0.6, 46)
      ctx.strokeStyle = accent; ctx.lineWidth = 4
      for (const ry of [groundY - 46, groundY - 30, groundY - 16]) { ctx.beginPath(); ctx.moveTo(worldWidth * 0.2, ry); ctx.lineTo(worldWidth * 0.8, ry); ctx.stroke() }
      ctx.fillStyle = accent
      for (const cx of [worldWidth * 0.2, worldWidth * 0.8]) ctx.fillRect(cx - 4, groundY - 60, 8, 60)
      // Ambient: faint magenta light motes floating in the arena air (interior atmosphere).
      _ambientMotes(ctx, worldWidth, t, { bandTop: 60, bandH: Math.max(90, groundY - 300), count: 18, color: "232,121,249", alpha: 0.20, speed: 10, seed: 17 })
      break
    }
    case "viltrum_warzone": {
      // Invincible — Viltrumite warzone: shattered skyscrapers, a distant blast, drifting smoke plumes.
      for (let i = 0; i < 7; i++) {
        const bx = i * worldWidth / 7, bw = worldWidth / 7 - 14, bh = 160 + ((i * 91) % 200)
        ctx.fillStyle = i % 2 ? "#1c1214" : "#241619"; ctx.beginPath(); ctx.moveTo(bx + 6, groundY); ctx.lineTo(bx + 6, groundY - bh)
        ctx.lineTo(bx + 6 + bw * 0.3, groundY - bh + 30); ctx.lineTo(bx + 6 + bw * 0.55, groundY - bh - 10); ctx.lineTo(bx + 6 + bw * 0.8, groundY - bh + 40); ctx.lineTo(bx + 6 + bw, groundY - bh * 0.7)
        ctx.lineTo(bx + 6 + bw, groundY); ctx.closePath(); ctx.fill()
        _litWindows(ctx, bx + 6, groundY - bh * 0.7, bw, bh * 0.7, 4, 6, "rgba(96,165,250,0.3)", i)
      }
      ctx.globalAlpha = 0.6; const gx = worldWidth * 0.72
      const g = ctx.createRadialGradient(gx, groundY - 240, 8, gx, groundY - 240, 90)
      g.addColorStop(0, "#fde68a"); g.addColorStop(0.5, "#f97316"); g.addColorStop(1, "rgba(120,20,10,0)")
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, groundY - 240, 90, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1
      ctx.fillStyle = "rgba(60,40,40,0.4)"
      for (let i = 0; i < 4; i++) { const sx = worldWidth * (0.15 + i * 0.24); ctx.beginPath(); ctx.arc(sx, groundY - 200 - (t * 10 % 40), 40, 0, Math.PI * 2); ctx.fill() }
      break
    }
    case "command_center": {
      // Power Rangers — the Command Center: a domed control complex on a desert butte, twin antenna towers.
      ctx.fillStyle = "#b07a4a"
      for (let i = 0; i < 4; i++) { const mx = worldWidth * (0.1 + i * 0.3); ctx.beginPath(); ctx.moveTo(mx - 200, groundY); ctx.lineTo(mx, groundY - 120 - (i % 2) * 40); ctx.lineTo(mx + 200, groundY); ctx.closePath(); ctx.fill() }
      const cx = worldWidth * 0.5, cy = groundY - 120
      ctx.fillStyle = "#e8dcc8"; ctx.fillRect(cx - 130, cy, 260, 120); ctx.beginPath(); ctx.arc(cx, cy, 130, Math.PI, 0); ctx.fill()
      const cols = ["#ef4444", "#3b82f6", "#fbbf24", "#22c55e", "#ec4899"]
      for (let i = 0; i < cols.length; i++) { ctx.fillStyle = cols[i]; ctx.globalAlpha = 0.7 + Math.sin(t * 3 + i) * 0.3; ctx.fillRect(cx - 100 + i * 44, cy + 30, 30, 40) }
      ctx.globalAlpha = 1; ctx.strokeStyle = "#7a5a3a"; ctx.lineWidth = 6
      for (const ax of [cx - 150, cx + 150]) { ctx.beginPath(); ctx.moveTo(ax, cy + 120); ctx.lineTo(ax, cy - 40); ctx.stroke(); ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(ax, cy - 44, 8, 0, Math.PI * 2); ctx.fill() }
      break
    }
    case "pk_academy": {
      // Saiki K — PK Academy: a bright modern school block (window rows + clock), cherry trees, a floating spoon.
      const bx = worldWidth * 0.28, bw = worldWidth * 0.44, by = groundY - 200
      ctx.fillStyle = "#eae0d2"; ctx.fillRect(bx, by, bw, 200); ctx.fillStyle = "#d6c8b2"; ctx.fillRect(bx, by, bw, 16)
      _litWindows(ctx, bx + 10, by + 26, bw - 20, 160, 12, 4, "rgba(140,200,255,0.55)", 3)
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(bx + bw / 2, by + 44, 20, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = "#334155"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx + bw / 2, by + 44); ctx.lineTo(bx + bw / 2, by + 30); ctx.moveTo(bx + bw / 2, by + 44); ctx.lineTo(bx + bw / 2 + 12, by + 44); ctx.stroke()
      for (const sx of [worldWidth * 0.12, worldWidth * 0.85]) { ctx.fillStyle = "#7a5236"; ctx.fillRect(sx, groundY - 80, 10, 80); ctx.fillStyle = "rgba(249,168,212,0.85)"; ctx.beginPath(); ctx.arc(sx + 5, groundY - 92, 32, 0, Math.PI * 2); ctx.fill() }
      ctx.strokeStyle = accent; ctx.lineWidth = 5; const spx = worldWidth * 0.5, spy = groundY - 262 + Math.sin(t * 2) * 8
      ctx.beginPath(); ctx.moveTo(spx, spy); ctx.lineTo(spx, spy + 30); ctx.stroke(); ctx.beginPath(); ctx.ellipse(spx, spy - 6, 8, 12, 0, 0, Math.PI * 2); ctx.stroke()
      break
    }
    case "analysis_nexus": {
      // Original (Omololu) — Analysis Nexus: a holographic tactical grid, floating data rings, and rising
      // "stack" bars (a nod to his ramping "Full Analysis" identity). Neutral, no established location lore.
      ctx.strokeStyle = "rgba(45,212,191,0.22)"; ctx.lineWidth = 1
      for (let i = 0; i <= 12; i++) { const gx = i * worldWidth / 12; ctx.beginPath(); ctx.moveTo(gx, groundY); ctx.lineTo(worldWidth / 2 + (gx - worldWidth / 2) * 0.3, groundY - 260); ctx.stroke() }
      for (let r = 0; r < 6; r++) { const gy = groundY - r * 44; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(worldWidth, gy); ctx.stroke() }
      ctx.strokeStyle = accent; ctx.lineWidth = 3
      for (let i = 0; i < 3; i++) { const rx = worldWidth * (0.25 + i * 0.25), ry = groundY - 200 + Math.sin(t * 1.5 + i) * 14; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(rx, ry, 34 + i * 6, 0, Math.PI * 2); ctx.stroke() }
      ctx.globalAlpha = 1
      for (let i = 0; i < 10; i++) { const bx = worldWidth * 0.05 + i * worldWidth * 0.09, bh = 20 + i * 16 + Math.sin(t * 2 + i) * 6; ctx.fillStyle = "rgba(45,212,191,0.35)"; ctx.fillRect(bx, groundY - bh, 16, bh) }
      break
    }
    default:
      ctx.restore()
      return false
  }

  ctx.restore()
  return true
}

// Records the world-y span the stage backdrop actually covered on the last draw (top→bottom). The
// fullscreen-centering probe reads it to confirm the drawn stage is balanced within the camera view.
export const lastBattleBgRect = { top: 0, bottom: 0, imgTop: 0, imgBot: 0 }

// Reference canvas height the stage backdrops are authored/aligned to. The ground-anchoring math below is a
// NO-OP at exactly this height (imgTop resolves to 0 → identical to the legacy [0,h] draw), so the common
// windowed 720p case is unchanged; taller/fullscreen viewports get the image slid so its floor stays locked
// to groundY instead of drifting. 720 = the standard windowed height + the default harness viewport.
const BG_REF_HEIGHT = 720

export function drawBattleBackground(ctx, canvas, stage = {}, groundY = 600, floorHeight = 120, coverY = null) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const parsedWorldWidth = Number(stage?.worldWidth)
  const worldWidth       = Number.isFinite(parsedWorldWidth) ? Math.max(parsedWorldWidth, w) : w

  const sky     = stage?.sky   || "#6fb5ff"
  const mid     = stage?.mid   || "#6cb27f"
  const floor   = stage?.floor || "#4d5c41"
  const accent  = stage?.accent || "#ffffff"
  const bgImage = getStageBackgroundImage(stage)

  // The scene draws INSIDE the camera transform, and the camera — centered on the grounded fighters —
  // can see BELOW world-y=h (and above 0) on tall/large viewports. Filling only [0,h] left an undrawn
  // band at the bottom of the screen (the reported "favouring the bottom" split), growing with height.
  // Cover the FULL visible world-y span the caller passes (camera view + margin); fall back to the plain
  // [0,h] canvas band. The sky→mid→floor gradient stays anchored to [0,h] so the HORIZON never moves —
  // canvas gradients CLAMP their end colours, so a taller fill paints solid sky above 0 and solid floor
  // below h automatically. Result: the drawn stage brackets the view evenly, no gap top or bottom.
  // ── GROUND-ANCHORED BACKDROP FRAMING ──────────────────────────────────────────────────────────────
  // The physics floor plane sits at groundY = canvasHeight − (floorHeight+groundOffset): a FIXED pixel band
  // above the bottom. Procedural landmarks draw relative to groundY, so they track the floor at ANY viewport
  // height. A BITMAP backdrop, though, used to be stretched to the raw canvas band [0,h] — so its baked
  // horizon/ground sat at a fixed FRACTION of h and DRIFTED away from groundY as the window / fullscreen
  // height changed (the reported desync: on resize the physics floor stayed put but the painted scenery slid).
  // Fix: anchor the image so the SAME image-fraction always lands on groundY, exactly like the landmarks.
  // `belowGround` (=floorHeight+groundOffset) and BG_REF_HEIGHT define that fraction; the shift is 0 at the
  // reference height, so the common windowed 720p case stays byte-identical. Reads groundY (recomputed from
  // the live canvas size every resize), so the backdrop and the floor now reflow from the SAME source.
  const belowGround = Math.max(1, h - groundY)                                    // floorHeight+groundOffset (live/per-stage)
  const groundFrac  = Math.max(0, Math.min(1, 1 - belowGround / BG_REF_HEIGHT))   // image fraction the floor line sits at
  const imgTop      = groundY - groundFrac * h                                    // slide the h-tall image so its floor == groundY
  const imgBot      = imgTop + h

  const covTop   = Math.min(0, coverY?.top ?? 0, imgTop)
  const covBot   = Math.max(h, coverY?.bottom ?? h, imgBot)
  const floorExt = Math.max(floorHeight, covBot - groundY)   // extend the ground down to the view bottom
  lastBattleBgRect.top    = covTop
  lastBattleBgRect.bottom = covBot
  lastBattleBgRect.imgTop = imgTop     // drawn-image world-y span (diagnostics: verify the floor anchor holds)
  lastBattleBgRect.imgBot = imgBot

  // LAYERED stage (stageLayers.js): parallax layers + line-scroll floor + animated crowd from cut sprite-sheet art.
  // Until its art has loaded it falls through to the normal backdrop (its `backgroundImage` preview).
  if (stage?.layers && drawLayeredStageBack(ctx, stage, { canvasWidth: w, worldWidth, groundY, coverTop: covTop, coverBottom: covBot })) return

  const bg = ctx.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, sky)
  bg.addColorStop(0.62, mid)
  bg.addColorStop(1, floor)
  ctx.fillStyle = bg
  ctx.fillRect(0, covTop, worldWidth, covBot - covTop)

  if (bgImage && bgImage.complete && bgImage.naturalWidth > 0) {
    ctx.save()
    // Draw the photo GROUND-ANCHORED (its floor fraction pinned to groundY, not the raw canvas bottom). The
    // extended gradient fill above/below already painted solid sky / floor into the margins, so no gap shows.
    ctx.drawImage(bgImage, 0, imgTop, worldWidth, h)
    const overlay = ctx.createLinearGradient(0, imgTop, 0, imgBot)
    overlay.addColorStop(0, "rgba(255,255,255,0.04)")
    overlay.addColorStop(0.55, "rgba(0,0,0,0.08)")
    overlay.addColorStop(1, "rgba(0,0,0,0.18)")
    ctx.fillStyle = overlay
    ctx.fillRect(0, imgTop, worldWidth, h)
    ctx.restore()

    // Ambient over the bitmap stages (which skip the procedural landmark code, so they
    // were fully static). One cheap, purely-cosmetic touch each, confined to the TOP
    // sky band and very low alpha so it never fights the art, overlaps the fighters, or
    // reads as a hazard. Wall-clock driven → zero simulation effect.
    const tb = performance.now() * 0.001
    switch (stage?.landmark) {
      case "jujutsu_high":                                            // daytime courtyard
        _ambientClouds(ctx, worldWidth, tb, { bandTop: 30, bandH: h * 0.14, count: 4, speed: 8, color: "255,255,255", alpha: 0.07, seed: 21 }); break
      case "shibuya":                                                 // night city → faint drifting smog
        _ambientClouds(ctx, worldWidth, tb, { bandTop: 24, bandH: h * 0.16, count: 3, speed: 5, scale: 1.4, color: "150,170,210", alpha: 0.05, seed: 23 }); break
      case "valley_of_end":                                           // waterfall gorge → slow mist
        _ambientClouds(ctx, worldWidth, tb, { bandTop: 30, bandH: h * 0.18, count: 3, speed: 4, scale: 1.5, color: "226,232,240", alpha: 0.06, seed: 27 }); break
      // NOTE: mugen_train is intentionally left WITHOUT ambient — mugen_train_bg.png is a
      // known PLACEHOLDER stand-in image, and we don't dress up art that's itself a placeholder.
    }
  }

  // Per-stage procedural landmarks (skyline/landmarks). Skipped when a real
  // background image is present; falls back to a generic mountain silhouette.
  const drewLandmark = (bgImage && bgImage.complete && bgImage.naturalWidth > 0)
    ? true
    : drawStageLandmarks(ctx, stage, worldWidth, groundY, h, accent)

  if (!drewLandmark) {
    ctx.save()
    ctx.globalAlpha = 0.18
    ctx.fillStyle   = "rgba(20,30,50,0.55)"
    ctx.beginPath()
    ctx.moveTo(-60, groundY - 180)
    ctx.lineTo(worldWidth * 0.18, groundY - 280)
    ctx.lineTo(worldWidth * 0.36, groundY - 190)
    ctx.lineTo(worldWidth * 0.56, groundY - 310)
    ctx.lineTo(worldWidth * 0.76, groundY - 210)
    ctx.lineTo(worldWidth + 80,   groundY - 290)
    ctx.lineTo(worldWidth + 80,   groundY)
    ctx.lineTo(-60, groundY)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  ctx.fillStyle = "rgba(255,255,255,0.08)"
  ctx.fillRect(0, groundY - 20, worldWidth, 10)

  // Ground slab + shade extend to the bottom of the visible view (floorExt), so the floor reads as solid
  // continuous ground under the fighters instead of ending in a hard line partway down a tall screen.
  ctx.fillStyle = floor
  ctx.fillRect(0, groundY, worldWidth, floorExt)
  ctx.fillStyle = "rgba(0,0,0,0.10)"
  ctx.fillRect(0, groundY + 30, worldWidth, Math.max(0, floorExt - 30))

  // ── ATMOSPHERE (polish pass): moody grade + drifting parallax fog, OVER the scene, UNDER fighters + the
  // stage-name label. Transforms the flat/bright stages into the layered, hazy look of the reference clip.
  drawStageAtmosphere(ctx, worldWidth, covTop, covBot, groundY, accent)

  if (stage?.name) {
    drawPanel(ctx, 22, 22, 250, 44, {
      radius: 14, fill: "rgba(0,0,0,0.35)", stroke: "rgba(255,255,255,0.14)", lineWidth: 1
    })
    drawCenteredText(ctx, stage.name, 147, 44, { font: "700 16px Arial", fill: accent })
  }
}

// Moody atmosphere layer (world-space, inside the camera transform). Presentation-only; gated by the
// Atmosphere setting (Off → plain stage). A dark depth-grade (deeper at top & bottom) + three parallax fog
// layers of soft tinted blobs drifting slowly. Drift uses wall-clock (ambient only — NOT sim state), so it
// never affects gameplay/determinism. Blob LAYOUT is a stable hash so the fog is coherent, just scrolling.
function drawStageAtmosphere(ctx, worldWidth, covTop, covBot, groundY, accent) {
  if (!juiceSettings.atmosphereOn()) return
  const H = covBot - covTop
  // 1) DARK MOOD GRADE — deepen the scene; stronger at top & bottom = depth.
  const grade = ctx.createLinearGradient(0, covTop, 0, covBot)
  grade.addColorStop(0,    "rgba(8,10,20,0.58)")
  grade.addColorStop(0.52, "rgba(12,14,24,0.22)")
  grade.addColorStop(1,    "rgba(5,7,14,0.66)")
  ctx.save()
  ctx.fillStyle = grade; ctx.fillRect(0, covTop, worldWidth, H)
  // 2) DRIFTING FOG — 3 parallax layers (back = slow/faint/high, front = faster/lower).
  const t = (typeof performance !== "undefined" ? performance.now() : 0) / 1000
  const midY = covTop + H * 0.50
  const LAYERS = [
    { speed: 5,  band: H * 0.30, yOff: -H * 0.12, alpha: 0.10, r: 170, tint: [130, 140, 160] },
    { speed: 12, band: H * 0.24, yOff:  H * 0.00, alpha: 0.13, r: 135, tint: [95, 105, 125] },
    { speed: 20, band: H * 0.18, yOff:  H * 0.14, alpha: 0.12, r: 105, tint: [60, 66, 82] },
  ]
  for (let li = 0; li < LAYERS.length; li++) {
    const L = LAYERS[li]
    const step = L.r * 2.4                                     // wider spacing = fewer, bigger blobs (perf)
    const n = Math.min(22, Math.ceil(worldWidth / step) + 2)   // capped for perf on wide (FFA) stages
    const drift = (t * L.speed) % step
    for (let i = 0; i < n; i++) {
      const hx = ((i * 2654435761) >>> 0) % 1000 / 1000
      const hy = ((i * 40503 + li * 99991) >>> 0) % 1000 / 1000
      let bx = i * step - drift + hx * step * 0.5
      bx = ((bx % worldWidth) + worldWidth) % worldWidth
      const by = midY + L.yOff + (hy - 0.5) * L.band
      const rr = L.r * (0.7 + hx * 0.6)
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, rr)
      g.addColorStop(0, `rgba(${L.tint[0]},${L.tint[1]},${L.tint[2]},${L.alpha})`)
      g.addColorStop(1, `rgba(${L.tint[0]},${L.tint[1]},${L.tint[2]},0)`)
      ctx.fillStyle = g
      ctx.beginPath(); ctx.ellipse(bx, by, rr, rr * 0.55, 0, 0, Math.PI * 2); ctx.fill()
    }
  }
  ctx.restore()
}

// ─────────────────────────────────────────────
// FIGHTER / EFFECTS / PROJECTILES
// ─────────────────────────────────────────────
export function drawFighter(ctx, fighter, camera = null) {
  if (!fighter) return
  drawCharacter(ctx, fighter)
}

// Lazy image cache for OPTIONAL projectile sprite sheets (Task 3 seam).
const _projImgCache = new Map()
function _projImg(src) {
  if (!src) return null
  let img = _projImgCache.get(src)
  if (!img) { img = new Image(); img.src = src; _projImgCache.set(src, img) }
  return img
}

// HIT FEEL (Phase B — Disney layer): a lagging velocity-aligned TRAIL behind every projectile. The ribbon
// of recent positions reads as both "stretch along velocity" and a trail that lags a few frames behind,
// WITHOUT distorting bespoke projectile art. Tinted by element (p._jcolor, set by Phase D) or generic
// ki/energy cyan. Render-only; gated by Hit Effects. The buffer lives on the projectile object (no alloc
// churn beyond a bounded ring). Drawn BEFORE the projectile body so the body sits on top.
function _drawProjectileTrail(ctx, p, x, y) {
  if (!juiceSettings.hitEffectsOn() || p.visualOnly) return
  // HIT FEEL (Phase D): element-tint — resolve ONCE from the owner's kit + this projectile's move name
  // (central hook; no per-character code). Falls back to generic ki cyan.
  if (!p._jcolor) {
    const owner = p.owner, key = (owner && (owner.rosterKey || owner.id)) || null
    const el = key ? elementFor(key, { currentMove: p.name, isUltimate: !!p.isUltimate, ultVariant: owner && owner._ultVariant }) : "ki"
    p._jcolor = elementColor(el)
  }
  if (!p._jtrail) p._jtrail = []
  const buf = p._jtrail
  buf.push({ x, y })
  const CAP = 8
  while (buf.length > CAP) buf.shift()
  if (buf.length < 3) return
  const col = p._jcolor || [150, 220, 255]   // [r,g,b] — Phase D sets p._jcolor by element
  const R = Math.max(5, (p.radius || p.w || 14) * 0.6)
  ctx.save(); ctx.globalCompositeOperation = "lighter"
  for (let i = 0; i < buf.length - 1; i++) {
    const a = (i / buf.length) * 0.4            // older = fainter
    const rr = R * (0.3 + 0.7 * (i / buf.length))
    ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${a.toFixed(3)})`
    ctx.beginPath(); ctx.arc(buf[i].x, buf[i].y, rr, 0, Math.PI * 2); ctx.fill()
  }
  ctx.restore()
}

export function drawProjectiles(ctx, projectiles = [], camera = null, drawCustom = null) {
  if (!Array.isArray(projectiles)) return
  projectiles.forEach(p => {
    if (p.kevinShot && drawCustom?.(ctx, p)) return
    const x = p.x ?? 0
    const y = p.y ?? 0
    if (p.alien && p.alien.hidden) return   // Ben 10 ready-form hitbox drawn by its own form module (Wildvine); tag nothing else sets
    _drawProjectileTrail(ctx, p, x, y)   // HIT FEEL (Phase B): lagging velocity trail, behind the projectile body

    // OPTIONAL SPRITE HOOK (Task 3): if the projectile carries a `sheet` (a
    // horizontal strip of `spriteFrames` cells of `spriteW`×`spriteH`), draw the
    // animated sprite, flipped to its travel direction. Until art is dropped in,
    // `sheet` is null and the colored shape below renders unchanged.
    const img = p.sheet ? samuraiThemeZord(p, _projImg(p.sheet)) : null
    if (img && img.complete && img.naturalWidth > 0) {
      const frames = p.spriteFrames || 1
      const fw = p.spriteW || (img.naturalWidth / frames)
      const fh = p.spriteH || img.naturalHeight
      p._animT = (p._animT || 0) + 1
      // spriteOnce → play the growth strip ONCE and hold the last (fully-grown) frame; else loop.
      const fi = p.spriteOnce
        ? Math.min(frames - 1, Math.floor(p._animT / (p.spriteSpeed || 4)))
        : Math.floor(p._animT / (p.spriteSpeed || 4)) % frames
      // spriteFrameStart: render frames [start, start+spriteFrames) instead of from cell 0. Default 0 →
      // zero effect on every existing projectile; lets a caller skip unwanted lead-in cells of a shared
      // sheet (Sasuke Absolute Defense activation reuses only the ribcage cells of sasuke_susanoo_intro).
      const srcFi = (p.spriteFrameStart || 0) + fi
      const scale = p.spriteScale || 1
      const dw = fw * scale, dh = fh * scale
      const dir = (p.vx || 0) < 0 ? -1 : 1
      ctx.save()
      // spriteBottomY (world-Y): anchor the sprite's BOTTOM there and grow UP (Hashirama tree rising from
      // the ground), so the VISUAL scale is independent of the collision box. Else center on (x,y) as before.
      const topY = (p.spriteBottomY != null) ? (p.spriteBottomY - dh) : (y - dh / 2)
      ctx.translate(x, 0)
      ctx.scale(dir, 1)
      ctx.drawImage(img, srcFi * fw, 0, fw, fh, -dw / 2, topY, dw, dh)
      ctx.restore()
      return
    }

    // ── TEMPORARY PLACEHOLDER FX (Tobirama Stage 4) — pending real effect/projectile art. ──
    // Gated on p.drawKind so it has ZERO effect on any other projectile. A real sprite dropped
    // into p.sheet later takes precedence (the sprite hook above) → clean drop-in swap, no rewrite.
    // water = translucent cyan roiling blobs + trailing droplets; dark = indigo swirl; waterwall =
    // a wobbling vertical water column/barrier.
    if (p.drawKind) {
      const t = (p._fxT = (p._fxT || 0) + 1)
      ctx.save()
      if (p.drawKind === "water" || p.drawKind === "dark") {
        const water = p.drawKind === "water"
        const rgb = water ? "56,189,248" : "124,58,237"
        const R = Math.max(16, p.radius || 20)
        ctx.shadowBlur = 18; ctx.shadowColor = `rgba(${rgb},0.9)`
        for (let k = 0; k < 3; k++) {              // 3 overlapping wobbling blobs → a liquid read
          const ph = t * 0.25 + k * 2.1
          const ox = Math.cos(ph) * R * 0.28, oy = Math.sin(ph * 1.3) * R * 0.22
          const rr = R * (0.72 + 0.16 * Math.sin(ph + k))
          ctx.globalAlpha = water ? 0.45 : 0.5
          ctx.fillStyle = `rgba(${rgb},1)`
          ctx.beginPath(); ctx.arc(x + ox, y + oy, rr, 0, Math.PI * 2); ctx.fill()
        }
        ctx.globalAlpha = 0.9; ctx.shadowBlur = 0
        ctx.fillStyle = water ? "#e0f2fe" : "#ede9fe"          // bright core
        ctx.beginPath(); ctx.arc(x, y, R * 0.38, 0, Math.PI * 2); ctx.fill()
        ctx.globalAlpha = 0.7; ctx.fillStyle = `rgba(${rgb},1)`
        const dir = (p.vx || 0) < 0 ? 1 : -1                    // trailing droplets behind travel dir
        for (let k = 0; k < 4; k++) {
          const dx = dir * (R * 0.9 + k * 6), dy = Math.sin(t * 0.4 + k * 1.7) * R * 0.5
          ctx.beginPath(); ctx.arc(x + dx, y + dy, Math.max(2, R * 0.16 - k), 0, Math.PI * 2); ctx.fill()
        }
      } else if (p.drawKind === "heatvision") {
        // Superman HEAT VISION — twin horizontal eye-beams (upper + lower) with a hot core + red-orange
        // glow, flickering as they streak. Beam extends along travel (horizontal); collision uses w/h.
        const w = p.w || 46, h = p.h || 14
        const beamCol = p.color || "#ff3a1a"   // red heat vision, or gold when Solar-Flare-enhanced
        const flick = 0.82 + 0.18 * Math.sin(t * 0.9)
        ctx.shadowBlur = 14; ctx.shadowColor = beamCol
        ctx.globalAlpha = flick
        for (const off of [-h * 0.22, h * 0.22]) {
          ctx.fillStyle = beamCol;   ctx.fillRect(x - w / 2, y + off - 2, w, 4)   // beam body
          ctx.fillStyle = "#ffe4b0"; ctx.fillRect(x - w / 2, y + off - 1, w, 2)   // hot white-orange core
        }
        ctx.shadowBlur = 0
      } else if (p.drawKind === "repulsorbeam") {
        // IRON MAN 2 — Max-Charge Repulsor ULT: a big horizontal cyan energy beam, layered outer glow →
        // inner body → white-hot core, gently flickering. Extends along travel (horizontal). Cosmetic only.
        const w = p.w || 220, h = p.h || 44
        const col = p.color || "#8fe9ff"
        const flick = 0.85 + 0.15 * Math.sin(t * 0.8)
        ctx.shadowBlur = 24; ctx.shadowColor = col
        ctx.globalAlpha = flick;       ctx.fillStyle = col;       ctx.fillRect(x - w / 2, y - h / 2, w, h)              // outer beam + glow
        ctx.globalAlpha = flick * 0.95; ctx.fillStyle = "#d6f7ff"; ctx.fillRect(x - w / 2, y - h * 0.28, w, h * 0.56)   // inner body
        ctx.globalAlpha = 1;           ctx.fillStyle = "#ffffff"; ctx.fillRect(x - w / 2, y - h * 0.12, w, h * 0.24)    // white-hot core
        ctx.shadowBlur = 0
      } else if (p.drawKind === "kamehameha") {
        // GOKU KAMEHAMEHA — a long horizontal energy BEAM trailing behind a bright leading orb: white-hot
        // core → form-coloured body → outer glow, flickering as it streaks. (Collision still uses w/h/radius.)
        const len = p.beamLen || 170, h = p.h || 20
        const col = p.color || "#bfeaff"
        const dir = (p.vx || 0) < 0 ? -1 : 1
        const flick = 0.85 + 0.15 * Math.sin(t * 0.8)
        const left = (dir >= 0) ? (x - len) : x, bw = len
        ctx.shadowBlur = 24; ctx.shadowColor = col
        ctx.globalAlpha = flick * 0.9;  ctx.fillStyle = col;       ctx.fillRect(left, y - h / 2, bw, h)             // outer beam + glow
        ctx.globalAlpha = flick * 0.95; ctx.fillStyle = "#e8f8ff"; ctx.fillRect(left, y - h * 0.26, bw, h * 0.52)   // inner body
        ctx.globalAlpha = 1;            ctx.fillStyle = "#ffffff"; ctx.fillRect(left, y - h * 0.12, bw, h * 0.24)   // white-hot core
        ctx.shadowBlur = 28                                                                                         // leading muzzle orb
        ctx.globalAlpha = flick * 0.6;  ctx.fillStyle = col;       ctx.beginPath(); ctx.arc(x, y, h * 1.0, 0, Math.PI * 2); ctx.fill()
        ctx.globalAlpha = flick;        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x, y, h * 0.6, 0, Math.PI * 2); ctx.fill()
        ctx.shadowBlur = 0
      } else if (p.drawKind === "waterwall") {
        const w = p.w || 34, h = p.h || 120
        ctx.shadowBlur = 16; ctx.shadowColor = "rgba(56,189,248,0.8)"
        ctx.globalAlpha = 0.42; ctx.fillStyle = "#38bdf8"
        ctx.beginPath(); ctx.moveTo(x - w / 2, y - h / 2)      // wobbling column edges
        for (let yy = -h / 2; yy <= h / 2; yy += 8) ctx.lineTo(x - w / 2 + Math.sin(t * 0.3 + yy * 0.08) * 4, y + yy)
        for (let yy = h / 2; yy >= -h / 2; yy -= 8) ctx.lineTo(x + w / 2 + Math.sin(t * 0.3 + yy * 0.08 + 1) * 4, y + yy)
        ctx.closePath(); ctx.fill()
        ctx.globalAlpha = 0.75; ctx.fillStyle = "#e0f2fe"
        ctx.fillRect(x - 2, y - h / 2, 4, h)                    // bright center seam
      } else if (p.drawKind === "bullet") {
        // SOLDIER BOY gunfire — an actual bullet: brass casing + bright tip + a short tracer streak behind.
        const dir = (p.vx || 0) >= 0 ? 1 : -1
        const L = Math.max(10, p.w || 12), H = Math.max(3, p.h || 6)
        const bcol = p.color || "#ffd23f"
        ctx.translate(x, y)
        ctx.globalAlpha = 0.5; ctx.strokeStyle = bcol; ctx.lineWidth = Math.max(2, H * 0.7)   // tracer streak
        ctx.shadowBlur = 8; ctx.shadowColor = bcol
        ctx.beginPath(); ctx.moveTo(-dir * L * 2.4, 0); ctx.lineTo(-dir * L * 0.4, 0); ctx.stroke()
        ctx.shadowBlur = 0; ctx.globalAlpha = 1
        ctx.fillStyle = "#b8860b"; ctx.fillRect(-L * 0.36, -H / 2, L * 0.62, H)                // brass casing
        ctx.fillStyle = "#fff3b0"                                                              // bright tip
        ctx.beginPath(); ctx.moveTo(dir * L * 0.26, -H / 2); ctx.lineTo(dir * L * 0.6, 0); ctx.lineTo(dir * L * 0.26, H / 2); ctx.closePath(); ctx.fill()
        ctx.fillStyle = "#ffffff"; ctx.fillRect(-L * 0.12, -H * 0.22, L * 0.26, H * 0.44)      // hot core
      } else if (p.drawKind === "kunai") {
        // KAKASHI WEAPON THROW — a spinning steel kunai wrapped in an orange spinning-slash streak.
        // Blade + ring-handle rotate; two opposed orange arcs sweep around it for the "spinning slash" read.
        const R = Math.max(11, p.radius || 13)
        const spin = t * 0.55
        const orange = p.color || "#ff8a1e"
        ctx.translate(x, y)
        ctx.shadowBlur = 14; ctx.shadowColor = orange                 // orange spinning-slash streak
        ctx.strokeStyle = orange; ctx.lineWidth = 3; ctx.globalAlpha = 0.85
        for (const a0 of [0, Math.PI]) { ctx.beginPath(); ctx.arc(0, 0, R * 1.25, spin + a0, spin + a0 + Math.PI * 0.7); ctx.stroke() }
        ctx.rotate(spin * 1.3)                                        // spinning steel kunai
        ctx.globalAlpha = 1; ctx.shadowBlur = 5; ctx.shadowColor = "rgba(0,0,0,0.4)"
        ctx.fillStyle = "#c9d2dc"                                     // steel blade (diamond)
        ctx.beginPath(); ctx.moveTo(0, -R); ctx.lineTo(R * 0.32, 0); ctx.lineTo(0, R * 0.5); ctx.lineTo(-R * 0.32, 0); ctx.closePath(); ctx.fill()
        ctx.strokeStyle = "#6b7280"; ctx.lineWidth = 1; ctx.stroke()
        ctx.strokeStyle = "#9aa4b0"; ctx.lineWidth = 2                // ring handle
        ctx.beginPath(); ctx.arc(0, R * 0.72, R * 0.26, 0, Math.PI * 2); ctx.stroke()
        ctx.shadowBlur = 0
      } else if (p.drawKind === "rasengan") {
        // NARUTO (SEVENTH) — RASENGAN: a spiraling blue chakra sphere (ART RULE 3 — code-drawn, no sheet frame).
        // Layered: cyan outer glow → swirling spiral arms → white-hot core. The spiral rotates for the grind read.
        const R = Math.max(18, p.radius || 28)
        const spin = t * 0.5
        const col = p.color || "#8fd4ff"
        ctx.translate(x, y)
        ctx.shadowBlur = 22; ctx.shadowColor = col
        ctx.globalAlpha = 0.35; ctx.fillStyle = col                   // outer glow ball
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill()
        ctx.shadowBlur = 0; ctx.globalAlpha = 0.8; ctx.strokeStyle = "#dff2ff"; ctx.lineWidth = 2.4
        for (let k = 0; k < 3; k++) {                                 // 3 spiral arms
          const a0 = spin + k * (Math.PI * 2 / 3)
          ctx.beginPath()
          for (let s = 0; s <= 1.01; s += 0.12) {
            const rr = R * (0.2 + 0.72 * s), aa = a0 + s * 3.2
            const px = Math.cos(aa) * rr, py = Math.sin(aa) * rr
            s === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
          }
          ctx.stroke()
        }
        ctx.globalAlpha = 0.6; ctx.strokeStyle = col; ctx.lineWidth = 2  // containment shell
        ctx.beginPath(); ctx.arc(0, 0, R * 0.9, 0, Math.PI * 2); ctx.stroke()
        ctx.globalAlpha = 1; ctx.fillStyle = "#ffffff"                 // white-hot core
        ctx.beginPath(); ctx.arc(0, 0, R * 0.3, 0, Math.PI * 2); ctx.fill()
      } else if (p.drawKind === "rasenshuriken") {
        // NARUTO (SEVENTH) — RASENSHURIKEN: a spinning four-point wind-chakra shuriken (ART RULE 3 — code-drawn).
        // A bright chakra hub with four translucent wind blades that sweep around it; a faint disc edge.
        const R = Math.max(26, p.radius || 40)
        const spin = t * 0.9
        const col = p.color || "#bfe8ff"
        ctx.translate(x, y); ctx.rotate(spin)
        ctx.shadowBlur = 24; ctx.shadowColor = col
        ctx.globalAlpha = 0.28; ctx.strokeStyle = col; ctx.lineWidth = 3   // outer wind disc
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke()
        ctx.globalAlpha = 0.7; ctx.fillStyle = col                         // 4 wind blades
        for (let k = 0; k < 4; k++) {
          ctx.rotate(Math.PI / 2)
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R * 0.34, -R * 0.14); ctx.lineTo(R, 0); ctx.lineTo(R * 0.34, R * 0.14); ctx.closePath(); ctx.fill()
        }
        ctx.shadowBlur = 0; ctx.globalAlpha = 1; ctx.fillStyle = "#eaf7ff" // bright hub
        ctx.beginPath(); ctx.arc(0, 0, R * 0.26, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = "#ffffff"
        ctx.beginPath(); ctx.arc(0, 0, R * 0.12, 0, Math.PI * 2); ctx.fill()
      } else if (p.drawKind === "rikudouflash") {
        // NARUTO (SEVENTH) — RIKUDOU (Six Paths) ENTRY FLASH (ART RULE 3 — code-drawn; the sheet has none).
        // An expanding gold ring + inner ring + radiating light spokes + white-hot core that bloom then fade.
        const prog = Math.min(1, t / 22)
        const R = 20 + prog * 180
        ctx.translate(x, y)
        ctx.globalAlpha = (1 - prog) * 0.9
        ctx.shadowBlur = 30; ctx.shadowColor = "#ffe9a8"
        ctx.strokeStyle = "#ffd766"; ctx.lineWidth = 6 * (1 - prog) + 2            // expanding gold ring
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke()
        ctx.strokeStyle = "#fff6d8"; ctx.lineWidth = 2
        ctx.beginPath(); ctx.arc(0, 0, R * 0.62, 0, Math.PI * 2); ctx.stroke()
        ctx.globalAlpha = (1 - prog); ctx.strokeStyle = "#ffe9a8"; ctx.lineWidth = 3   // radiating spokes
        for (let k = 0; k < 10; k++) {
          const a0 = k * Math.PI / 5
          ctx.beginPath(); ctx.moveTo(Math.cos(a0) * R * 0.3, Math.sin(a0) * R * 0.3); ctx.lineTo(Math.cos(a0) * R, Math.sin(a0) * R); ctx.stroke()
        }
        ctx.shadowBlur = 0; ctx.globalAlpha = (1 - prog) * 0.95; ctx.fillStyle = "#fffdf4"   // white-hot core
        ctx.beginPath(); ctx.arc(0, 0, 18 * (1 - prog) + 6, 0, Math.PI * 2); ctx.fill()
      } else if (p.drawKind === "sand") {
        // GAARA — SAND BULLET: a compressed ball of gourd sand (ART RULE 3 — code-drawn). A soft beige
        // core with a swirl of darker grains orbiting it + a faint dust trail. Gated on drawKind → no-op
        // for every other projectile; a real sprite in p.sheet later takes precedence.
        const R = Math.max(10, p.radius || 14)
        const base = p.color || "#d8c39a"
        ctx.translate(x, y)
        ctx.shadowBlur = 10; ctx.shadowColor = "rgba(180,150,96,0.8)"
        ctx.fillStyle = base                                   // sand body
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill()
        ctx.shadowBlur = 0
        ctx.fillStyle = "rgba(120,96,56,0.85)"                 // orbiting darker grains
        for (let k = 0; k < 7; k++) {
          const a = t * 0.18 + k * (Math.PI * 2 / 7)
          const rr = R * (0.55 + 0.4 * Math.sin(t * 0.1 + k))
          ctx.beginPath(); ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, Math.max(1, R * 0.16), 0, Math.PI * 2); ctx.fill()
        }
        ctx.fillStyle = "#f0e4c6"                              // bright packed core
        ctx.beginPath(); ctx.arc(0, 0, R * 0.42, 0, Math.PI * 2); ctx.fill()
      } else if (p.drawKind === "sandwave") {
        // GAARA — SAND TSUNAMI: a wide, low travelling wave of sand (his Run-Attack wave, scaled up).
        // A rolling crest built from layered humps + a spray of grains off the leading edge. Code-drawn.
        const R = Math.max(30, p.radius || 42)
        const base = p.color || "#cdb487"
        const face = (p.vx || 0) >= 0 ? 1 : -1
        ctx.translate(x, y); ctx.scale(face, 1)
        ctx.shadowBlur = 12; ctx.shadowColor = "rgba(150,120,70,0.7)"
        const grad = ctx.createLinearGradient(0, R * 0.9, 0, -R * 1.1)
        grad.addColorStop(0, "rgba(150,120,72,0.95)")
        grad.addColorStop(1, "rgba(221,201,160,0.8)")
        ctx.fillStyle = grad
        ctx.beginPath(); ctx.moveTo(-R * 1.3, R * 0.9)
        const segs = 8
        for (let i = 0; i <= segs; i++) {
          const fx = -R * 1.3 + (R * 2.6 * i / segs)
          const crest = -R * (0.3 + 0.75 * Math.sin((i / segs) * Math.PI)) - Math.sin(t * 0.3 + i) * 4
          ctx.lineTo(fx, crest)
        }
        ctx.lineTo(R * 1.3, R * 0.9); ctx.closePath(); ctx.fill()
        ctx.shadowBlur = 0; ctx.fillStyle = "rgba(120,96,56,0.8)"   // leading-edge spray
        for (let k = 0; k < 9; k++) {
          const sx = R * (0.6 + 0.6 * ((k * 2.3 + t * 0.2) % 1))
          const sy = -R * (0.2 + 0.8 * ((k * 1.7) % 1)) - Math.sin(t * 0.4 + k) * 3
          ctx.globalAlpha = 0.7
          ctx.beginPath(); ctx.arc(sx, sy, 1.5 + (k % 3), 0, Math.PI * 2); ctx.fill()
        }
      } else if (p.drawKind === "sandshuriken") {
        // GAARA (Shukaku) — SAND SHURIKEN: a spinning 4-point sand star. Code-drawn.
        const R = Math.max(12, p.radius || 16)
        const base = p.color || "#cdb487"
        ctx.translate(x, y); ctx.rotate(t * 0.5)
        ctx.shadowBlur = 8; ctx.shadowColor = "rgba(150,120,70,0.8)"
        ctx.fillStyle = base
        for (let k = 0; k < 4; k++) {
          ctx.rotate(Math.PI / 2)
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R * 0.3, -R * 0.22); ctx.lineTo(R, 0); ctx.lineTo(R * 0.3, R * 0.22); ctx.closePath(); ctx.fill()
        }
        ctx.shadowBlur = 0; ctx.fillStyle = "#8a6c38"
        ctx.beginPath(); ctx.arc(0, 0, R * 0.26, 0, Math.PI * 2); ctx.fill()
      } else if (p.drawKind === "tbb") {
        // GAARA (Shukaku) — TAILED BEAST BALL: a dark condensed sphere with a violet energy rim (fallback
        // when the sphere sheet isn't decoded; the real sprite in p.sheet takes precedence above).
        const R = Math.max(30, p.radius || 60)
        ctx.translate(x, y)
        ctx.shadowBlur = 24; ctx.shadowColor = "rgba(120,90,200,0.9)"
        ctx.fillStyle = "#6a5acd"; ctx.globalAlpha = 0.5
        ctx.beginPath(); ctx.arc(0, 0, R * 1.08, 0, Math.PI * 2); ctx.fill()
        ctx.globalAlpha = 1; ctx.shadowBlur = 0; ctx.fillStyle = p.color || "#241d3a"
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = "rgba(90,70,160,0.5)"
        ctx.beginPath(); ctx.arc(-R * 0.3, -R * 0.3, R * 0.3, 0, Math.PI * 2); ctx.fill()
      } else if (p.drawKind === "shisuiFallenClone") {
        // SHISUI (FALLEN) — SHADOW-CLONE PURSUIT: a translucent crimson flicker-silhouette rushing the foe,
        // trailing a couple of fading afterimages. Code-drawn (no art), gated on this kind only.
        const face = (p.vx || 0) >= 0 ? 1 : -1
        const hh = Math.max(40, (p.h || 90) * 0.5)        // half body height
        const bw = Math.max(10, (p.w || 54) * 0.30)       // body half-width
        const base = p.color || "#8a1f2d"
        ctx.translate(x, y); ctx.scale(face, 1)
        ctx.shadowBlur = 14; ctx.shadowColor = "rgba(180,30,50,0.7)"
        for (let s = 2; s >= 0; s--) {                    // 2 trailing afterimages + the solid clone
          const off = s * hh * 0.42
          ctx.globalAlpha = s === 0 ? 0.88 : 0.26 - s * 0.06
          ctx.fillStyle = base
          // torso (rounded bar)
          ctx.beginPath(); ctx.ellipse(-off, hh * 0.18, bw, hh * 0.62, 0, 0, Math.PI * 2); ctx.fill()
          // head
          ctx.beginPath(); ctx.arc(-off, -hh * 0.6, bw * 0.82, 0, Math.PI * 2); ctx.fill()
          // lead arm (a flicker-strike reach)
          ctx.beginPath(); ctx.ellipse(-off + bw * 1.1, -hh * 0.05, bw * 1.1, bw * 0.4, -0.3, 0, Math.PI * 2); ctx.fill()
        }
        ctx.globalAlpha = 1; ctx.shadowBlur = 0
        ctx.fillStyle = "rgba(255,70,90,0.9)"             // red Mangekyō glint
        ctx.beginPath(); ctx.arc(bw * 0.3, -hh * 0.62, Math.max(1.4, bw * 0.16), 0, Math.PI * 2); ctx.fill()
      }
      ctx.restore()
      return
    }

    // FALLBACK: procedural energy orb. Drawn as an outer glow + colored body +
    // bright white core + dark outline so it reads clearly on ANY background
    // (the plain single-arc version could wash out — Task 2 visibility). The
    // draw size has a floor so small orbs (e.g. Gojo Blue, r≈9) still register;
    // collision still uses the data radius, so hitboxes are unchanged.
    const size  = Math.max(13, p.radius || p.size || 12)
    const color = p.color || "#ffd166"
    ctx.save()
    ctx.shadowBlur  = 24
    ctx.shadowColor = color
    ctx.fillStyle   = color
    ctx.beginPath(); ctx.arc(x, y, size, 0, Math.PI * 2); ctx.fill()
    ctx.shadowBlur = 0
    // ANIME JUICE: three tones (dark edge → colour body → a pale mid band → white-hot core) instead of a flat disc
    ctx.globalAlpha = 0.55
    ctx.fillStyle = "#ffffff"
    ctx.beginPath(); ctx.arc(x, y, size * 0.68, 0, Math.PI * 2); ctx.fill()
    ctx.globalAlpha = 0.95
    ctx.beginPath(); ctx.arc(x, y, size * 0.42, 0, Math.PI * 2); ctx.fill()
    ctx.globalAlpha = 1
    ctx.lineWidth = 2
    ctx.strokeStyle = "rgba(0,0,0,0.35)"
    ctx.beginPath(); ctx.arc(x, y, size, 0, Math.PI * 2); ctx.stroke()
    // ...and thin BROKEN rings orbiting the core, each tilted a different way (render-only; spin from the projectile's age)
    const spin = ((p.age ?? p.timer ?? 0) | 0) * 0.18
    ctx.lineWidth = 1.5
    for (let k = 0; k < 2; k++) {
      ctx.save(); ctx.translate(x, y); ctx.rotate((k ? -0.7 : 0.55) + (k ? -spin : spin) * 0.25)
      ctx.strokeStyle = k ? "rgba(255,255,255,0.8)" : color
      ctx.globalAlpha = 0.85
      for (let seg = 0; seg < 3; seg++) { const a0 = spin * (k ? -1 : 1) + seg * (Math.PI * 2 / 3); ctx.beginPath(); ctx.ellipse(0, 0, size * 1.45, size * 0.42, 0, a0, a0 + 1.4); ctx.stroke() }
      ctx.restore()
    }
    ctx.restore()
  })
}

export function drawHitSparks(ctx, hitSparks = [], camera = null) {
  if (!Array.isArray(hitSparks) || !hitSparks.length) return

  for (const spark of hitSparks) {
    const { x, y, category = "light", color, timer, maxTimer, lines, radius } = spark
    const mt    = maxTimer || timer || 10
    const alpha = Math.min(1, timer / Math.max(1, mt))
    const c     = color || "#fff1a8"
    const n     = lines  || _defaultLines(category)
    const r     = radius || _defaultRadius(category)

    ctx.save()
    ctx.globalAlpha = alpha
    ctx.strokeStyle = c
    ctx.lineWidth   = category === "ultimate" ? 4 : category === "clash" ? 3 : category === "special" ? 3 : 2
    if (category !== "light") { ctx.shadowBlur = 10; ctx.shadowColor = c }

    for (let i = 0; i < n; i++) {
      const angle = (Math.PI * 2 * i) / n
      const len   = r * (0.65 + (i % 3) * 0.18)
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len)
      ctx.stroke()
    }
    ctx.shadowBlur = 0

    if (category !== "light") {
      ctx.fillStyle = c + "44"
      ctx.beginPath(); ctx.arc(x, y, r * 0.32, 0, Math.PI * 2); ctx.fill()
    }

    if (category === "ultimate" || category === "clash") {
      const ringR = r * 0.4 + r * 1.6 * (1 - alpha)
      ctx.strokeStyle = c + "55"; ctx.lineWidth = 2
      ctx.beginPath(); ctx.arc(x, y, ringR, 0, Math.PI * 2); ctx.stroke()
    }

    if (category === "parry") {
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 3
      ctx.beginPath(); ctx.arc(x, y, r * (0.4 + 0.6 * (1 - alpha)), 0, Math.PI * 2); ctx.stroke()
    }

    ctx.restore()
  }
}

// `getHitbox(fighter)` (optional) returns the LIVE attack hitbox {x,y,w,h} or null when
// the fighter isn't attacking — so the red box tracks the real move (combat.getAttackHitbox)
// instead of the stale static fighter.attackBox. Blue = body/hurtbox (always).
export function drawTrainingCollisionBoxes(ctx, fighters = [], getHitbox = null) {
  if (!Array.isArray(fighters)) return
  fighters.forEach(fighter => {
    if (!fighter) return
    const x = fighter.x ?? 0
    const y = fighter.y ?? 0
    const w = fighter.width  ?? fighter.w ?? 80
    const h = fighter.height ?? fighter.h ?? 120

    ctx.save()
    ctx.strokeStyle = "rgba(90, 180, 255, 0.8)"   // body / hurtbox
    ctx.lineWidth   = 2
    ctx.strokeRect(x, y, w, h)

    // Live attack hitbox (only present mid-attack). Prefer the passed-in getter.
    const hb = (typeof getHitbox === "function" ? getHitbox(fighter) : null)
      || fighter.attackHitbox || null
    if (hb) {
      ctx.strokeStyle = "rgba(255, 90, 90, 0.9)"
      ctx.strokeRect(hb.x, hb.y, hb.w ?? hb.width, hb.h ?? hb.height)
    }
    ctx.restore()
  })
}

// ─────────────────────────────────────────────
// HUD — MK1 / Tekken-8 cinematic redesign (Stage 1)
// ─────────────────────────────────────────────
// Render-only per-fighter animation state: a DISPLAYED health value that eases
// toward the real fighter.health, plus a lagging "damage-trail" ghost value. This
// NEVER writes fighter.health — it reads it and animates what's drawn. Keyed by the
// live fighter object (persists across rounds; a round reset snaps the display UP to
// full via the heal branch, so no phantom trail). WeakMap → auto-GC, no leak.
const _hudAnim = new WeakMap()
// ─────────────────────────────────────────────────────────────────
// THEMED HUD PORTRAITS — resolve + cache a square portrait per fighter.
// Priority:  override → select/cut-in art → idle head-crop → letter fallback.
// The idle head-crop reads the fighter's LIVE idle sheet (via _skinAnim.idle.sheet
// when a form sets one), so the portrait FOLLOWS the active form/identity; if a
// form's sheet is not usable, the resolver keeps the base portrait. All results are
// cached by a signature so nothing is recomputed per frame. No art is ever generated —
// crops come only from sprites that already exist on disk.
// ─────────────────────────────────────────────────────────────────
const _formSheetCache = new Map()     // src → Image (form idle sheets not in the main manifest)
const _portraitCache  = new Map()     // signature → { canvas } | { img } | { fallback: canvas }
const _fallbackCache  = new Map()     // "L|#accent" → canvas

function _formSheetImage(src) {
  if (!src) return null
  if (!_formSheetCache.has(src)) { const im = new Image(); im.src = src; _formSheetCache.set(src, im) }
  return _formSheetCache.get(src)
}

// Live idle frame-0 source info for the fighter's CURRENT form. Prefers the form's own
// idle sheet (_skinAnim.idle.sheet); falls back to the manifest idle image. null if nothing usable.
function _liveIdleInfo(fighter) {
  const idleAnim = fighter?._skinAnim?.idle || fighter?.animationData?.idle || null
  const fw = idleAnim?.width  || 0
  const fh = idleAnim?.height || 0
  let img = idleAnim?.sheet ? _formSheetImage(idleAnim.sheet) : null
  if (!_imageReady(img)) img = getSpriteSheets?.(fighter?.rosterKey)?.idle || null
  if (!_imageReady(img)) return null
  return { img: samuraiThemeBody(fighter, idleAnim?.sheet || img.src, img), fw: fw || img.naturalWidth, fh: fh || img.naturalHeight }
}

// A short tag for the active form (the live idle sheet's basename), used for cache + override keys.
function _formTag(fighter) {
  const src = fighter?._skinAnim?.idle?.sheet || fighter?.animationData?.idle?.sheet || ""
  const m = String(src).split("/").pop() || ""
  return m.replace(/\.(png|webp|jpg|jpeg)$/i, "")
}

// Build a square head-and-shoulders crop (upper portion of the sprite's alpha bounding box,
// centered on the head), nearest-neighbour. Returns an offscreen canvas or null.
function _makeHeadCrop(img, fw, fh) {
  try {
    const tmp = document.createElement("canvas"); tmp.width = fw; tmp.height = fh
    const tc = tmp.getContext("2d")
    tc.imageSmoothingEnabled = false
    tc.drawImage(img, 0, 0, fw, fh, 0, 0, fw, fh)   // frame 0 is at (0,0)
    // alpha bounding box
    let minX = fw, minY = fh, maxX = -1, maxY = -1
    try {
      const data = tc.getImageData(0, 0, fw, fh).data
      for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
        if (data[(y * fw + x) * 4 + 3] > 16) {
          if (x < minX) minX = x; if (x > maxX) maxX = x
          if (y < minY) minY = y; if (y > maxY) maxY = y
        }
      }
    } catch (_) { maxX = -1 }   // cross-origin / headless → use nominal frame
    let cx, y0, side
    if (maxX >= minX && maxY >= minY) {
      const bw = maxX - minX + 1, bh = maxY - minY + 1
      side = Math.max(6, Math.round(bh * 0.42))   // upper ~42% of the body = head + shoulders
      cx   = (minX + maxX) / 2
      y0   = minY
    } else {
      side = Math.max(6, Math.round(fh * 0.40)); cx = fw / 2; y0 = 0
    }
    let x0 = Math.round(cx - side / 2)
    x0 = Math.max(0, Math.min(fw - 1, x0))
    const sw = Math.min(side, fw - x0), sh = Math.min(side, fh - y0)
    const out = document.createElement("canvas"); out.width = side; out.height = side
    const oc = out.getContext("2d"); oc.imageSmoothingEnabled = false
    oc.drawImage(tmp, x0, y0, sw, sh, 0, 0, sw, sh)
    return out
  } catch (_) { return null }
}

// A neutral silhouette portrait with the character's initial — the last-resort fallback.
function _makeFallbackPortrait(letter, accent) {
  const key = (letter || "?") + "|" + accent
  if (_fallbackCache.has(key)) return _fallbackCache.get(key)
  const S = 64, c = document.createElement("canvas"); c.width = S; c.height = S
  const g = c.getContext("2d")
  g.fillStyle = "rgba(14,18,24,0.95)"; g.fillRect(0, 0, S, S)
  // soft bust silhouette
  g.fillStyle = "rgba(255,255,255,0.10)"
  g.beginPath(); g.arc(S / 2, S * 0.40, S * 0.20, 0, Math.PI * 2); g.fill()
  g.beginPath(); g.ellipse(S / 2, S * 0.92, S * 0.34, S * 0.30, 0, 0, Math.PI * 2); g.fill()
  g.fillStyle = accent
  g.font = "800 30px Arial"; g.textAlign = "center"; g.textBaseline = "middle"
  g.globalAlpha = 0.92; g.fillText(String(letter || "?").toUpperCase(), S / 2, S * 0.42); g.globalAlpha = 1
  _fallbackCache.set(key, c)
  return c
}

// Resolve the drawable portrait for a fighter → { src: canvas|img, isFallback }.
function _resolveHudPortrait(fighter, accent) {
  { const _dt = dinoHudPortrait(fighter); if (_dt) return _dt }   // MSV1-DINO (Dino Thunder team skin only; null for everyone else)
  const key = String(fighter?.rosterKey || "").toLowerCase()
  // Ben transformed → that alien's profile picture (alienPortraits.js). Albedo keeps his own red / themed crop below.
  if (key === "ben10" && fighter?.transformed && fighter?.activeAlien) {
    const pic = getAlienPortrait(fighter.activeAlien)
    if (pic) return { src: pic, isFallback: false }
  }
  const tag = _formTag(fighter)
  const ov  = getPortraitOverride(key, tag)
  // Signature: form tag + override identity → recompute only when the form/override changes.
  const samuraiTheme = isSamuraiTheme(fighter?.skinId) ? fighter.skinId : ""
  const sig = key + "|" + tag + "|" + samuraiTheme + (ov?.src ? "|ov:" + ov.src : "") + (ov?.crop ? "|c" : "")
  const cached = _portraitCache.get(sig)
  if (cached) return cached.fallback ? { src: cached.fallback, isFallback: true } : { src: cached.canvas || cached.img, isFallback: false }

  // 1) OVERRIDE source image (+ optional crop)
  if (ov?.src && !samuraiTheme) {
    const im = getPortraitImageBySrc(ov.src)
    if (_imageReady(im)) {
      if (ov.crop) { const cc = _cropImage(im, ov.crop); if (cc) { _portraitCache.set(sig, { canvas: cc }); return { src: cc, isFallback: false } } }
      _portraitCache.set(sig, { img: im }); return { src: im, isFallback: false }
    }
  }

  // Detect whether a non-base form/identity is active (so we follow it via the live crop).
  const inForm = !!samuraiTheme || !!(fighter?._skinAnim && fighter?._baseSkinAnim && fighter._skinAnim !== fighter._baseSkinAnim)

  // 2) SELECT / CUT-IN ART — the base identity portrait (used unless a form overrides it).
  if (!inForm) {
    const art = getPortraitImage(key)
    if (_imageReady(art)) { _portraitCache.set(sig, { img: art }); return { src: art, isFallback: false } }
  }

  // 3) IDLE HEAD-CROP (follows the active form via its live idle sheet)
  const info = _liveIdleInfo(fighter)
  if (info) {
    let crop
    if (ov?.crop && !samuraiTheme) crop = _cropImage(info.img, ov.crop)
    else          crop = _makeHeadCrop(info.img, info.fw, info.fh)
    if (crop) { _portraitCache.set(sig, { canvas: crop }); return { src: crop, isFallback: false } }
  }
  // 3b) if we were in a form but its sheet isn't usable, keep the BASE select art
  if (inForm) {
    const art = getPortraitImage(key)
    if (_imageReady(art)) { return { src: art, isFallback: false } }   // not cached under form sig (transient)
  }

  // 4) FALLBACK — initial-letter silhouette (do NOT cache under a form sig that may resolve later)
  const letter = (fighter?.name || key || "?").trim()[0] || "?"
  return { src: _makeFallbackPortrait(letter, accent), isFallback: true }
}

// Load an arbitrary portrait source file (cached), separate from the rosterKey convention loader.
const _srcImageCache = new Map()
function getPortraitImageBySrc(src) {
  if (!src) return null
  if (!_srcImageCache.has(src)) { const im = new Image(); im.src = src; _srcImageCache.set(src, im) }
  return _srcImageCache.get(src)
}

// Draw a fighter's resolved portrait into a square [x,y,size] with an accent border.
// Shared by the themed 1v1 panel and the FFA (3–4 player) HUD. Nearest-neighbour (pixel-art).
// `flash` (0..1) adds a hot glow on the border for hit reactions. Presentation-only.
export function drawHudPortrait(ctx, fighter, x, y, size, accent, flash = 0, ko = false) {
  const p = _resolveHudPortrait(fighter, accent)
  const cut = Math.max(3, Math.round(size * 0.1))
  ctx.save()
  _bevelPath(ctx, x - 1, y - 1, size + 2, size + 2, cut)
  ctx.fillStyle = "rgba(4,6,10,0.92)"; ctx.fill()
  if (p && p.src) {
    ctx.save(); _bevelPath(ctx, x, y, size, size, cut); ctx.clip()
    ctx.imageSmoothingEnabled = false
    if (ko) { try { ctx.filter = "grayscale(1) brightness(0.72)" } catch (_) {} }   // KO → desaturated portrait
    const iw = p.src.width || p.src.naturalWidth || size, ih = p.src.height || p.src.naturalHeight || size
    const s = Math.max(size / iw, size / ih), dw = iw * s, dh = ih * s
    ctx.drawImage(p.src, x + (size - dw) / 2, y + (size - dh) * 0.18, dw, dh)
    ctx.filter = "none"; ctx.imageSmoothingEnabled = true
    ctx.restore()
  }
  _bevelPath(ctx, x, y, size, size, cut)
  ctx.strokeStyle = accent; ctx.lineWidth = 2
  if (flash > 0.01) { ctx.shadowBlur = 8 * flash; ctx.shadowColor = accent }
  ctx.stroke(); ctx.shadowBlur = 0
  ctx.restore()
}

// Crop a source image by a pixel rect → square offscreen canvas (nearest-neighbour).
function _cropImage(img, crop) {
  try {
    const { x = 0, y = 0, w, h } = crop || {}
    if (!(w > 0 && h > 0)) return null
    const c = document.createElement("canvas"); c.width = w; c.height = h
    const cc = c.getContext("2d"); cc.imageSmoothingEnabled = false
    cc.drawImage(img, x, y, w, h, 0, 0, w, h)
    return c
  } catch (_) { return null }
}

// Shrink a bold font until `text` fits within `maxW` (down to minPx), returning the px size.
// Keeps long names (e.g. "Shisui & Itachi (Kids)") on one line without overflow.
function _fitHudName(ctx, text, maxW, maxPx = 13, minPx = 8, weight = "800") {
  let px = maxPx
  while (px > minPx) {
    ctx.font = `${weight} ${px}px Arial`
    if (ctx.measureText(text).width <= maxW) break
    px -= 0.5
  }
  ctx.font = `${weight} ${px}px Arial`
  return px
}

// Darken/lighten a #rrggbb by `amt` (-1..1) — accent trims that stay readable on the dark panel.
function _shadeHex(hex, amt) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "")); if (!m) return hex
  const n = parseInt(m[1], 16)
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + (amt < 0 ? v * amt : (255 - v) * amt))))
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255)
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)
}

function _hudHealthAnim(fighter) {
  const maxHp  = Math.max(1, fighter.maxHealth || 100)
  const actual = Math.max(0, Math.min(maxHp, fighter.health ?? maxHp))
  let s = _hudAnim.get(fighter)
  if (!s || s.maxHp !== maxHp) {
    // First sight of this fighter (or a maxHP change → new match/round): seed the
    // display AT the real value so nothing animates on spawn.
    s = { dispHp: actual, trailHp: actual, lastActual: actual, hold: 0, flash: 0, shake: 0, punch: 0, heal: 0, big: false, maxHp }
    _hudAnim.set(fighter, s)
  }

  // A fresh drop this frame = a hit landed. Read the render-hint tier the damage
  // choke-point stamped (`_hudDmgTier`), pause the ghost, and on a BIG hit kick a
  // sharper flash + shake. Light hits get only the bar drain (flash/shake stay low).
  if (actual < s.lastActual - 0.01) {
    const big = fighter._hudDmgTier === "big"
    s.big  = big
    s.hold = 18                                  // ghost holds ~14 frames before draining
    s.flash = Math.max(s.flash, big ? 1 : 0.42)
    s.shake = Math.max(s.shake, big ? 1.25 : 0.6)   // a small SHAKE on every hit now (was big-only)
    s.punch = Math.max(s.punch, big ? 1 : 0.7)   // scale-PUNCH the bar on every hit (juicy pop)
  } else if (actual > s.lastActual + 0.01 && (actual - s.lastActual) < maxHp * 0.6) {
    s.heal = 1                                   // HP climbed by a plausible HEAL amount (not a full-bar round-reset refill) → edge glow + sparkles
  }
  s.lastActual = actual

  // FRONT bar: catch up to the real value quickly (a short, readable drain — not a snap).
  if (s.dispHp > actual)      s.dispHp += (actual - s.dispHp) * 0.34
  else                        s.dispHp += (actual - s.dispHp) * 0.5    // healing eases up faster
  if (Math.abs(s.dispHp - actual) < 0.4) s.dispHp = actual

  // GHOST (damage-trail) bar: lags behind — holds, then drains SLOWLY toward the front
  // bar so the just-lost chunk stays visible for a beat. Always >= front bar.
  if (s.trailHp > s.dispHp) {
    if (s.hold > 0) s.hold -= 1
    else            s.trailHp += (s.dispHp - s.trailHp) * 0.09
    if (Math.abs(s.trailHp - s.dispHp) < 0.4) s.trailHp = s.dispHp
  } else {
    s.trailHp = s.dispHp
  }

  s.flash = Math.max(0, s.flash - 0.06)
  s.shake = Math.max(0, s.shake - 0.08)
  s.punch = Math.max(0, s.punch - 0.095)   // quick pop, settles fast
  s.heal  = Math.max(0, s.heal  - 0.045)  // heal glow fades over ~22f
  return s
}

// HEAL feedback at the fill's LEADING edge: a soft green→white glow + a few rising sparkles while HP
// climbs. Presentation-only, deterministic (sparkle layout seeded by index, animated by the `heal` decay
// — no Math.random, no frame-flicker). edgeX = the advancing end of the fill.
function _hpHealFx(ctx, edgeX, topY, h, heal) {
  if (heal <= 0.02) return
  ctx.save()
  const gy = ctx.createLinearGradient(edgeX - 18, 0, edgeX + 6, 0)
  gy.addColorStop(0, "rgba(120,240,170,0)")
  gy.addColorStop(1, `rgba(206,255,224,${(0.75 * heal).toFixed(3)})`)
  ctx.fillStyle = gy; ctx.fillRect(edgeX - 18, topY - 2, 24, h + 4)
  ctx.globalCompositeOperation = "lighter"
  const rise = 1 - heal                                   // 0 at heal start → 1 as it fades
  for (let i = 0; i < 7; i++) {
    const seed = (((i + 1) * 2654435761) >>> 0)
    const sxo = ((seed % 19) - 9)                         // -9..9 horizontal spread
    const a = heal * (1 - rise * 0.3)
    if (a <= 0.02) continue
    const r = 1.8 + 2.6 * heal
    ctx.fillStyle = `rgba(212,255,226,${a.toFixed(3)})`
    ctx.beginPath(); ctx.arc(edgeX + sxo, topY + h * 0.5 - rise * h * 1.9, r, 0, Math.PI * 2); ctx.fill()
  }
  ctx.restore()
}

// Chamfered ("corner-cut") rect path — the angular MK/Tekken container silhouette,
// replacing the old fully-rounded rrect. `cut` = how much each corner is sliced.
function _bevelPath(ctx, x, y, w, h, cut = 6) {
  cut = Math.max(0, Math.min(cut, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + cut, y)
  ctx.lineTo(x + w - cut, y)
  ctx.lineTo(x + w, y + cut)
  ctx.lineTo(x + w, y + h - cut)
  ctx.lineTo(x + w - cut, y + h)
  ctx.lineTo(x + cut, y + h)
  ctx.lineTo(x, y + h - cut)
  ctx.lineTo(x, y + cut)
  ctx.closePath()
}

// Metallic panel backing: deep-black chamfered base + a thin bright accent edge-highlight
// (brushed-steel feel), instead of the old soft translucent rounded panel.
function _metalPanel(ctx, x, y, w, h, accent, cut = 7, flash = 0) {
  ctx.save()
  _bevelPath(ctx, x, y, w, h, cut)
  const g = ctx.createLinearGradient(0, y, 0, y + h)
  g.addColorStop(0, "rgba(20,24,30,0.90)")
  g.addColorStop(0.5, "rgba(9,11,15,0.88)")
  g.addColorStop(1, "rgba(4,5,8,0.92)")
  ctx.fillStyle = g; ctx.fill()
  // dark inner bevel line for depth
  _bevelPath(ctx, x + 1.5, y + 1.5, w - 3, h - 3, Math.max(0, cut - 1.5))
  ctx.strokeStyle = "rgba(0,0,0,0.55)"; ctx.lineWidth = 1; ctx.stroke()
  // bright accent edge-highlight (flashes hotter on a big hit)
  _bevelPath(ctx, x, y, w, h, cut)
  ctx.strokeStyle = accent; ctx.lineWidth = 1.4
  if (flash > 0.01) { ctx.shadowBlur = 10 * flash; ctx.shadowColor = accent }
  ctx.stroke()
  ctx.restore()
}

// Battle-worn, desaturated health palette (MK/Tekken metallic direction) — replaces the
// old bright flat green/amber/red. Each tier is drawn as a vertical dark→light gradient
// for a brushed-metal sheen. Thresholds unchanged (>50% / >25% / else).
function _hpGradient(ctx, x, y, w, h, ratio) {
  let top, bot
  if (ratio > 0.5)       { top = "#5bbd7e"; bot = "#2f7a4c" }   // steel-green
  else if (ratio > 0.25) { top = "#d7a13e"; bot = "#9c6a1e" }   // bronze-amber
  else                   { top = "#d64b4b"; bot = "#8f2626" }   // blood-red
  const g = ctx.createLinearGradient(0, y, 0, y + h)
  g.addColorStop(0, top); g.addColorStop(0.55, top); g.addColorStop(1, bot)
  return g
}

// ─────────────────────────────────────────────
// HUD — Health TOP, Energy BOTTOM
// ─────────────────────────────────────────────
// GOKU — TRANSFORMATION LADDER HUD: 7 level pips (lit up to the current form) just under the health bar +
// a thin UI-timer / post-UI-exhaustion bar directly beneath it. Presentation-only (reads sim state).
const _GOKU_PIPC = ["#cfd8e3", "#ffd84a", "#fff0a0", "#ffcf5a", "#ff6a4a", "#52c7ff", "#e6ecf8"]   // base→ui
// Green Arrow — Tech-meter badge (GA logo) + up to 3 drone status pips. Render-only.
// Mirrors _drawGokuLadderHud: gated on rosterKey, early-return for everyone else.
const _gaHudImgs = {}
function _gaImg(src) {
  let im = _gaHudImgs[src]
  if (!im) { im = new Image(); im.src = src; _gaHudImgs[src] = im }
  return im
}
const _GA_PIP_ICON = {
  overwatch: "./ga_overwatch_idle_sheet.png", bulwark: "./ga_bulwark_walk_sheet.png",
  aegis: "./ga_aegis_idle_sheet.png", kestrel: "./ga_kestrel_idle_sheet.png",
  skyhook: "./ga_skyhook_idle_sheet.png",
}
const _GA_PIP_COL = { overwatch: "#ff9a3c", bulwark: "#c05a4a", aegis: "#e0a93c", kestrel: "#4ad0e0", skyhook: "#ff6a2a" }
function _drawGreenArrowHud(ctx, fighter, barX, barW, barTopY, barH, flip) {
  if ((fighter?.rosterKey || "").toLowerCase() !== "green_arrow") return
  const badge = _gaImg("./green_arrow_logo.png")
  const bs = barH + 6
  const bx = flip ? (barX + barW - bs) : barX
  if (badge.complete && badge.naturalWidth > 0) {
    ctx.save(); ctx.globalAlpha = 0.95
    ctx.drawImage(badge, bx, barTopY - 1, bs, bs); ctx.restore()
  }
  // QUIVER indicator — the selected special arrow (procedural chip, not sprite art): N/F/B/G.
  const _gq = ["N", "F", "B", "G"], _gqc = ["#6fd0ff", "#fff07a", "#39d353", "#b79bff"]
  const qi = (fighter._gaQuiver || 0) % 4, qs = barH + 4
  const qx = flip ? (barX + barW - bs - qs - 2) : (barX + bs + 2)
  ctx.save()
  ctx.fillStyle = "rgba(0,0,0,0.5)"; ctx.fillRect(qx, barTopY, qs, qs)
  ctx.strokeStyle = _gqc[qi]; ctx.lineWidth = 1.5; ctx.strokeRect(qx + 0.5, barTopY + 0.5, qs - 1, qs - 1)
  ctx.fillStyle = _gqc[qi]; ctx.font = "bold 10px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle"
  ctx.fillText(_gq[qi], qx + qs / 2, barTopY + qs / 2 + 0.5); ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"
  ctx.restore()
  // DRONE ORDER indicator (FOCUS / GUARD / SWEEP) above the pips (procedural, not sprite art).
  { const _ord = (fighter._gaOrder || "focus").toUpperCase(), _oc = { FOCUS: "#ff6a2a", GUARD: "#5fe0ff", SWEEP: "#b79bff" }[_ord] || "#fff"; ctx.save(); ctx.font = "bold 8px monospace"; ctx.fillStyle = _oc; ctx.textAlign = flip ? "right" : "left"; ctx.fillText("\u25B8 " + _ord, flip ? (barX + barW) : barX, barTopY + barH + 2); ctx.textAlign = "left"; ctx.restore() }
  const pips = Array.isArray(fighter._gaDronePips) ? fighter._gaDronePips.slice(0, 3) : []
  const pw = 16, gap = 4, py = barTopY + barH + 3
  for (let i = 0; i < 3; i++) {
    const px = flip ? (barX + barW - pw - i * (pw + gap)) : (barX + i * (pw + gap))
    ctx.save()
    ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fillRect(px, py, pw, pw)
    const pip = pips[i]
    if (pip) {
      const col = _GA_PIP_COL[pip.type] || "#39d353"
      const alive = pip.alive !== false
      const icon = _GA_PIP_ICON[pip.type] ? _gaImg(_GA_PIP_ICON[pip.type]) : null
      if (icon && icon.complete && icon.naturalWidth > 0) {
        const fw = icon.naturalWidth / (pip.iconFrames || 4)
        ctx.globalAlpha = alive ? 1 : 0.3
        ctx.drawImage(icon, 0, 0, fw, icon.naturalHeight, px + 1, py + 2, pw - 2, pw - 4)
      } else {
        ctx.globalAlpha = alive ? 1 : 0.3
        ctx.fillStyle = col; ctx.fillRect(px + 2, py + 2, pw - 4, pw - 4)
      }
      ctx.globalAlpha = 1
      if (!alive && (pip.cdFrac || 0) > 0) {
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath()
        ctx.arc(px + pw / 2, py + pw / 2, pw / 2 - 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - pip.cdFrac))
        ctx.stroke()
      }
      ctx.strokeStyle = alive ? col : "rgba(255,255,255,0.25)"; ctx.lineWidth = 1
      ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, pw - 1)
    } else {
      ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.lineWidth = 1
      ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, pw - 1)
    }
    ctx.restore()
  }
}

function _drawGokuLadderHud(ctx, fighter, barX, barW, barTopY, barH, flip) {
  if ((fighter?.rosterKey || "").toLowerCase() !== "goku") return
  const gidx = fighter.transformIndex || 0
  // thin timer bar directly under the health bar: UI countdown (silver) or post-UI exhaustion (red).
  const tb = (fighter._gokuExhaust > 0) ? { frac: fighter._gokuExhaust / 360, col: "#ff6a4a" }
           : (gidx === 6 && fighter._gokuUITimer > 0) ? { frac: fighter._gokuUITimer / 900, col: "#e6ecf8" }
           : null
  if (tb) {
    const tbY = barTopY + barH + 1, tbH = 3
    ctx.fillStyle = "rgba(0,0,0,0.5)"; ctx.fillRect(barX, tbY, barW, tbH)
    const w = Math.max(0, Math.min(1, tb.frac)) * barW
    ctx.fillStyle = tb.col; ctx.shadowBlur = 5; ctx.shadowColor = tb.col
    ctx.fillRect(flip ? barX + barW - w : barX, tbY, w, tbH); ctx.shadowBlur = 0
  }
  // 7 level pips (row below the BREAK strip)
  const gy = barTopY + barH + (tb ? 22 : 17), gGap = 12, gR = 3.5
  ctx.textAlign = flip ? "right" : "left"; ctx.textBaseline = "middle"
  ctx.font = "700 8px Arial"; ctx.fillStyle = "rgba(170,205,255,0.9)"
  const gEdge = flip ? barX + barW : barX
  ctx.fillText("FORM", gEdge - (flip ? 0 : 0), gy)
  for (let i = 0; i < 7; i++) {
    const gx = flip ? gEdge - 34 - i * gGap : gEdge + 34 + i * gGap
    ctx.beginPath(); ctx.arc(gx, gy, gR, 0, Math.PI * 2)
    if (i <= gidx) { ctx.fillStyle = _GOKU_PIPC[i]; if (i === gidx) { ctx.shadowBlur = 7; ctx.shadowColor = _GOKU_PIPC[i] } }
    else ctx.fillStyle = "rgba(255,255,255,0.12)"
    ctx.fill(); ctx.shadowBlur = 0
    ctx.strokeStyle = "rgba(0,0,0,0.5)"; ctx.lineWidth = 1; ctx.stroke()
  }
  ctx.textBaseline = "alphabetic"
}

export function drawHealthAndEnergyBars(ctx, p1, p2, canvas, roundWins = { p1: 0, p2: 0 }, globalFrameCount = 0) {
  const cw = canvas?.width  || window.innerWidth
  const ch = canvas?.height || window.innerHeight

  function clamp(v, mn, mx) { return Math.max(mn, Math.min(mx, v)) }

  function rrect(ctx, x, y, w, h, r = 6) {
    r = Math.min(r, w / 2, h / 2)
    ctx.beginPath()
    ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r)
    ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
    ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r)
    ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y)
    ctx.closePath()
  }

  const barW  = clamp(cw * 0.28, 220, 420)
  const barH  = 20
  const enH   = 13
  const pad   = 14
  const hpY   = pad

  function drawHealthPanel(x, flip, fighter) {
    if (!fighter) return
    const maxHp = Math.max(1, fighter.maxHealth || 100)
    const ratio = clamp((fighter.health ?? maxHp) / maxHp, 0, 1)

    // Render-only animation: eased front value + lagging damage-trail ghost + hit reactions.
    const anim = _hudHealthAnim(fighter)
    const dispRatio  = clamp(anim.dispHp  / maxHp, 0, 1)
    const trailRatio = clamp(anim.trailHp / maxHp, 0, 1)

    // BIG-hit shake: nudge the whole panel a few px (decaying), distinct from a light hit's
    // drain-only feedback. Deterministic (sine on the global frame clock — no Math.random).
    const sx = anim.shake > 0.01 ? Math.sin(globalFrameCount * 1.9) * 5.0 * anim.shake : 0
    const sy = anim.shake > 0.01 ? Math.cos(globalFrameCount * 2.5) * 3.2 * anim.shake : 0
    ctx.save()
    if (sx || sy) ctx.translate(sx, sy)

    // P1 = blue (left), P2 = red (right). Colorblind mode swaps P2's red → orange (blue/orange = CVD-safe).
    const accent = _colorblindHud ? (flip ? "#ff9d2e" : "#4aa8e0") : (flip ? "#e06a6a" : "#4aa8e0")
    _metalPanel(ctx, x, hpY, barW + 20, barH + 26, accent, 8, anim.flash)

    // BIG-hit backing flash — a hot wash over the panel the frame a heavy/special/ult lands.
    if (anim.flash > 0.02) {
      ctx.save()
      _bevelPath(ctx, x, hpY, barW + 20, barH + 26, 8)
      ctx.fillStyle = `rgba(255,${Math.round(90 + 120 * (1 - anim.flash))},90,${0.38 * anim.flash})`
      ctx.fill()
      ctx.restore()
    }

    const nameX = flip ? x + barW + 12 : x + 8
    const nameAlign = flip ? "right" : "left"
    const nameColor = _colorblindHud ? (flip ? "#ffd39b" : "#7dd3fc") : (flip ? "#fca5a5" : "#7dd3fc")
    ctx.font = "bold 11px Arial"; ctx.textAlign = nameAlign; ctx.textBaseline = "alphabetic"
    ctx.fillStyle = nameColor
    ctx.fillText(fighter.hudName || fighter.name || (flip ? "P2" : "P1"), nameX, hpY + 12)

    // Track (deep-black chamfered well)
    ctx.fillStyle = "rgba(0,0,0,0.62)"
    _bevelPath(ctx, x + 8, hpY + 14, barW, barH, 4); ctx.fill()

    const trackX = x + 8
    // GHOST / damage-trail segment: draw the lagging value first (bright hot red-white) so the
    // just-lost chunk shows as a receding sliver between the front bar and the ghost bar.
    const ghostW = barW * trailRatio
    const ghostX = flip ? trackX + barW - ghostW : trackX
    ctx.save()
    _bevelPath(ctx, ghostX, hpY + 14, ghostW, barH, 4)
    const gg = ctx.createLinearGradient(0, hpY + 14, 0, hpY + 14 + barH)
    gg.addColorStop(0, "#ffffff"); gg.addColorStop(0.5, "#fff0f0"); gg.addColorStop(1, "#ffb3b3")   // WHITE pops (red/orange blend in) — the just-lost chunk reads clearly
    ctx.fillStyle = gg; ctx.shadowBlur = 11; ctx.shadowColor = "rgba(255,255,255,0.85)"
    ctx.fill()
    ctx.restore()

    // FRONT (main) bar — eased displayed value, battle-worn metallic gradient, over the ghost.
    const fillW = barW * dispRatio
    const fillX = flip ? trackX + barW - fillW : trackX
    if (fillW > 0.5) {
      const punchS = anim.punch > 0.01 ? 1 + 0.5 * anim.punch : 1    // PUNCH: fatten the bar briefly on every hit (bigger pop)
      ctx.save()
      if (punchS !== 1) { const cyf = hpY + 14 + barH / 2; ctx.translate(0, cyf); ctx.scale(1, punchS); ctx.translate(0, -cyf) }
      _bevelPath(ctx, fillX, hpY + 14, fillW, barH, 4)
      ctx.fillStyle = _hpGradient(ctx, fillX, hpY + 14, fillW, barH, dispRatio)
      ctx.fill()
      // top specular sheen line
      ctx.fillStyle = "rgba(255,255,255,0.18)"
      ctx.fillRect(fillX + 2, hpY + 15, Math.max(0, fillW - 4), 2)
      ctx.restore()
    }
    _hpHealFx(ctx, flip ? fillX : fillX + fillW, hpY + 14, barH, anim.heal)   // HEAL sparkles at the advancing edge

    ctx.restore()   // pop shake translate

    // BREAK-STOCK PIPS (universal combo-break resource): a small "BREAK" label + N pips in the panel's
    // bottom strip — filled = a break available this round, hollow = spent. Drawn for EVERY fighter
    // (including the meterless ones with no energy panel), so the resource is always visible.
    const stotal = COMBO_BREAKER.stocksPerRound
    const sleft  = Math.max(0, Math.min(stotal, fighter.comboBreakStocks ?? stotal))
    const pipY   = hpY + 14 + barH + 7
    const pipGap = 9, pipR = 3
    ctx.textBaseline = "middle"; ctx.textAlign = flip ? "right" : "left"
    ctx.font = "700 8px Arial"; ctx.fillStyle = "rgba(251,191,36,0.85)"
    const edge = flip ? x + barW + 12 : x + 8
    ctx.fillText("BREAK", edge, pipY)
    for (let i = 0; i < stotal; i++) {
      const pipX = flip ? edge - 38 - i * pipGap : edge + 38 + i * pipGap
      ctx.beginPath(); ctx.arc(pipX, pipY, pipR, 0, Math.PI * 2)
      ctx.fillStyle = i < sleft ? "#fbbf24" : "rgba(255,255,255,0.14)"; ctx.fill()
      ctx.strokeStyle = "rgba(0,0,0,0.45)"; ctx.lineWidth = 1; ctx.stroke()
    }
    ctx.textBaseline = "alphabetic"
    _drawGokuLadderHud(ctx, fighter, x + 8, barW, hpY + 14, barH, flip)   // GOKU form pips + UI/exhaust bar
    _drawGreenArrowHud(ctx, fighter, x + 8, barW, hpY + 14, barH, flip)   // GREEN ARROW Tech badge + drone pips
  }

  // THEMED health panel (HUD Style = Themed). Same data + animator as the classic panel, plus a
  // per-character PORTRAIT at the outer edge, a per-character ACCENT trim/name-plate, and a name that
  // shrinks to fit. Presentation-only — identical HP/anim reads; Classic uses drawHealthPanel untouched.
  const TH_PS = 52, TH_GAP = 8
  const tBarW = clamp(cw * 0.24, 190, 360)
  function drawThemedHealthPanel(flip, fighter) {
    if (!fighter) return
    const maxHp = Math.max(1, fighter.maxHealth || 100)
    const anim  = _hudHealthAnim(fighter)
    const dispRatio  = clamp(anim.dispHp  / maxHp, 0, 1)
    const trailRatio = clamp(anim.trailHp / maxHp, 0, 1)
    const ratio = clamp((fighter.health ?? maxHp) / maxHp, 0, 1)

    const panelW = tBarW + 20, panelH = barH + 26
    const portraitX = flip ? (cw - pad - TH_PS) : pad
    const panelX    = flip ? (cw - pad - TH_PS - TH_GAP - panelW) : (pad + TH_PS + TH_GAP)

    const accent = getHudAccent(fighter)
    // Colorblind HUD keeps the CVD-safe blue/orange SIDE pair for the panel edge (so P1/P2 stay
    // distinguishable); the character accent still colours the portrait border + name plate.
    const edgeCol = _colorblindHud ? (flip ? "#ff9d2e" : "#4aa8e0") : accent

    const sx = anim.shake > 0.01 ? Math.sin(globalFrameCount * 1.9) * 5.0 * anim.shake : 0
    const sy = anim.shake > 0.01 ? Math.cos(globalFrameCount * 2.5) * 3.2 * anim.shake : 0
    ctx.save(); if (sx || sy) ctx.translate(sx, sy)

    const _uf = !_colorblindHud   // UNIVERSE FRAME: the fighter's universe silhouette + skin + ornaments (hudFrames.js)
    if (_uf) hudFramePanel(ctx, fighter, panelX, hpY, panelW, panelH, edgeCol, flip, globalFrameCount, anim.flash)
    else _metalPanel(ctx, panelX, hpY, panelW, panelH, edgeCol, 8, anim.flash)
    if (anim.flash > 0.02) {
      ctx.save(); if (_uf) hudBarPath(ctx, fighter, panelX, hpY, panelW, panelH, flip); else _bevelPath(ctx, panelX, hpY, panelW, panelH, 8)
      ctx.fillStyle = `rgba(255,${Math.round(90 + 120 * (1 - anim.flash))},90,${0.38 * anim.flash})`; ctx.fill(); ctx.restore()
    }

    // NAME PLATE — accent-tinted chamfered strip behind a fitted name.
    const name = fighter.hudName || fighter.name || (flip ? "P2" : "P1")
    const npX = panelX + 6, npY = hpY + 1, npW = tBarW - 4, npH = 13
    ctx.save(); if (_uf) hudPlatePath(ctx, fighter, npX, npY, npW, npH, flip); else _bevelPath(ctx, npX, npY, npW, npH, 3)
    ctx.fillStyle = _withAlpha(_shadeHex(accent, -0.35), 0.55); ctx.fill()
    ctx.restore()
    const nameMaxW = npW - 10
    _fitHudName(ctx, name, nameMaxW, 11, 7, "800")
    ctx.textAlign = flip ? "right" : "left"; ctx.textBaseline = "middle"
    ctx.fillStyle = "#f4f7fb"; ctx.shadowBlur = 2; ctx.shadowColor = "rgba(0,0,0,0.8)"
    ctx.fillText(name, flip ? npX + npW - 9 : npX + 9, npY + npH / 2 + 0.5); ctx.shadowBlur = 0

    // TRACK + GHOST + FRONT bar (colour-by-health unchanged).
    const trackY = hpY + 15, trackX = panelX + 8
    const trackPath = () => { if (_uf) hudBarPath(ctx, fighter, trackX, trackY, tBarW, barH, flip); else _bevelPath(ctx, trackX, trackY, tBarW, barH, 4) }
    const clipRect = (rx, rw) => { trackPath(); ctx.clip(); ctx.beginPath(); ctx.rect(rx, trackY, rw, barH) }   // fills take the track's silhouette
    ctx.fillStyle = "rgba(0,0,0,0.62)"; trackPath(); ctx.fill()
    const ghostW = tBarW * trailRatio
    const ghostX = flip ? trackX + tBarW - ghostW : trackX
    ctx.save(); clipRect(ghostX, ghostW)
    const gg = ctx.createLinearGradient(0, trackY, 0, trackY + barH)
    gg.addColorStop(0, "#ffffff"); gg.addColorStop(0.5, "#fff0f0"); gg.addColorStop(1, "#ffb3b3")   // WHITE pops (red/orange blend in) — the just-lost chunk reads clearly
    ctx.fillStyle = gg; ctx.shadowBlur = 11; ctx.shadowColor = "rgba(255,255,255,0.85)"; ctx.fill(); ctx.restore()
    const fillW = tBarW * dispRatio
    const fillX = flip ? trackX + tBarW - fillW : trackX
    if (fillW > 0.5) {
      const punchS = anim.punch > 0.01 ? 1 + 0.5 * anim.punch : 1    // PUNCH: fatten the bar briefly on every hit (bigger pop)
      ctx.save()
      if (punchS !== 1) { const cyf = trackY + barH / 2; ctx.translate(0, cyf); ctx.scale(1, punchS); ctx.translate(0, -cyf) }
      clipRect(fillX, fillW)
      if (_colorblindHud) { ctx.fillStyle = _hpGradient(ctx, fillX, trackY, fillW, barH, dispRatio); ctx.fill() }   // colorblind HUD keeps the CVD-safe fill
      else fillThemedBar(ctx, fighter, 'hp', fillX, trackY, fillW, barH, dispRatio, globalFrameCount, { full: tBarW, flip })   // the character's own life bar (hudBars.js)
      ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(fillX + 2, trackY + 1, Math.max(0, fillW - 4), 2)
      ctx.restore()
    }
    _hpHealFx(ctx, flip ? fillX : fillX + fillW, trackY, barH, anim.heal)   // HEAL sparkles at the advancing edge
    if (_uf) hudFrameOverlay(ctx, fighter, trackX, trackY, tBarW, barH, accent, flip, globalFrameCount, 'hp')   // scroll rods / tsuba / ofuda / Dragon Ball …

    // BREAK pips (same resource read as classic).
    const stotal = COMBO_BREAKER.stocksPerRound
    const sleft  = Math.max(0, Math.min(stotal, fighter.comboBreakStocks ?? stotal))
    const pipY   = trackY + barH + 7, pipGap = 9, pipR = 3
    ctx.textBaseline = "middle"; ctx.textAlign = flip ? "right" : "left"
    ctx.font = "700 8px Arial"; ctx.fillStyle = "rgba(251,191,36,0.85)"
    const edge = flip ? panelX + tBarW + 12 : panelX + 8
    ctx.fillText("BREAK", edge, pipY)
    for (let i = 0; i < stotal; i++) {
      const pipX = flip ? edge - 38 - i * pipGap : edge + 38 + i * pipGap
      ctx.beginPath(); ctx.arc(pipX, pipY, pipR, 0, Math.PI * 2)
      ctx.fillStyle = i < sleft ? "#fbbf24" : "rgba(255,255,255,0.14)"; ctx.fill()
      ctx.strokeStyle = "rgba(0,0,0,0.45)"; ctx.lineWidth = 1; ctx.stroke()
    }
    ctx.textBaseline = "alphabetic"
    _drawGokuLadderHud(ctx, fighter, trackX, tBarW, trackY, barH, flip)   // GOKU form pips + UI/exhaust bar
    _drawGreenArrowHud(ctx, fighter, trackX, tBarW, trackY, barH, flip)   // GREEN ARROW Tech badge + drone pips

    // PORTRAIT at the outer edge, with an accent border (border uses the CVD-safe side colour when on).
    drawHudPortrait(ctx, fighter, portraitX, hpY, TH_PS, edgeCol, anim.flash)

    ctx.restore()   // pop shake
  }

  // COMBO-BREAK PROMPT (teach-the-system cue): the moment a fighter is BEING combo'd AND can actually afford
  // a break right now, flash a small "BREAK!" pill with that fighter's exact input beside their HUD — so a
  // player who doesn't know the system yet sees, in the moment, "you can escape right now, here's how." It is
  // purely presentational: canBreakNow() mirrors the SAME gates tryComboBreaker (combat.js) checks, but only
  // to decide whether to DRAW — it never touches the mechanic, threshold, or resource. Hidden the instant a
  // break isn't payable (no stock / not enough meter / cooldown), so it stays unobtrusive.
  function canBreakNow(fighter, opponent) {
    if (!fighter || !opponent) return false
    if ((fighter.hitstun || 0) <= 0) return false                                     // only while stunned
    const hasEnergy = fighter.traits?.hasEnergy !== false && (fighter.maxEnergy || 0) > 1
    const thr = hasEnergy ? COMBO_BREAKER.threshold : COMBO_BREAKER.meterlessThreshold
    if ((opponent.comboCounter || 0) < thr) return false                              // only vs a REAL combo
    if ((fighter.comboBreakStocks || 0) <= 0) return false                            // needs a break STOCK
    if (hasEnergy && (fighter.energy || 0) < COMBO_BREAKER.energyCost) return false    // meter-cost gate
    if (!hasEnergy && (fighter.comboBreakerCd || 0) > 0) return false                  // cooldown-cost gate
    return true
  }
  function drawBreakPrompt(fighter, opponent, x, flip, pbw = barW) {
    if (!canBreakNow(fighter, opponent)) return
    const cc = fighter.controls || {}
    const label = `⛓ BREAK!  ${prettyKey(cc.block)} + ${prettyKey(cc.special)}`
    ctx.save()
    ctx.font = "800 12px Arial"
    const padX = 10, hgt = 20
    const boxW = ctx.measureText(label).width + padX * 2
    const bx   = flip ? (x + pbw + 20 - boxW) : x                    // right-align under P2's panel, left under P1's
    const by   = hpY + 14 + barH + 18                                 // just below the BREAK-pip strip
    const pulse = 0.5 + 0.5 * Math.sin(globalFrameCount * 0.3)        // deterministic flash (no Math.random)
    rrect(ctx, bx, by, boxW, hgt, 6)
    ctx.fillStyle = `rgba(28,16,0,${0.6 + 0.18 * pulse})`; ctx.fill()
    ctx.lineWidth = 1.5; ctx.strokeStyle = `rgba(251,191,36,${0.55 + 0.45 * pulse})`
    ctx.shadowBlur = 9 * pulse; ctx.shadowColor = "#fbbf24"; ctx.stroke(); ctx.shadowBlur = 0
    ctx.fillStyle = `rgba(255,226,138,${0.85 + 0.15 * pulse})`
    ctx.textAlign = "left"; ctx.textBaseline = "middle"
    ctx.fillText(label, bx + padX, by + hgt / 2 + 0.5)
    ctx.restore()
  }

  // BOSS HUD variant (Stage 20): when a fighter is an arcade boss, the human player keeps a normal
  // panel and the boss gets a single wide, red, center-draining bar across the top with its name —
  // replacing the standard two-portrait layout. A branch, NOT a fork of the HUD.
  const boss = (p2 && p2._isBoss) ? p2 : (p1 && p1._isBoss) ? p1 : null
  function drawBossBar(fighter) {
    const maxHp = Math.max(1, fighter.maxHealth || 100)
    const anim  = _hudHealthAnim(fighter)
    const ratio      = clamp(anim.dispHp  / maxHp, 0, 1)
    const trailRatio = clamp(anim.trailHp / maxHp, 0, 1)
    const wBar = clamp(cw * 0.52, 360, 800), x = (cw - wBar) / 2, y = hpY + 8, h = 24
    const sx = anim.shake > 0.01 ? Math.sin(globalFrameCount * 1.7) * 3.5 * anim.shake : 0
    ctx.save(); if (sx) ctx.translate(sx, 0)
    ctx.font = "800 20px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"
    ctx.shadowBlur = 8; ctx.shadowColor = "rgba(0,0,0,0.75)"; ctx.fillStyle = "#ffd0d0"
    ctx.fillText((fighter.name || "BOSS").toUpperCase(), cw / 2, y - 8); ctx.shadowBlur = 0
    _metalPanel(ctx, x - 5, y - 5, wBar + 10, h + 10, "#e05454", 9, anim.flash)
    ctx.fillStyle = "rgba(0,0,0,0.62)"; _bevelPath(ctx, x, y, wBar, h, 5); ctx.fill()
    // center-out ghost (damage-trail), then the front bar on top
    const ghostW = wBar * trailRatio
    _bevelPath(ctx, x + (wBar - ghostW) / 2, y, ghostW, h, 5)
    ctx.fillStyle = "rgba(255,120,120,0.85)"; ctx.shadowBlur = 6; ctx.shadowColor = "rgba(255,80,80,0.7)"; ctx.fill(); ctx.shadowBlur = 0
    const fillW = wBar * ratio, grad = ctx.createLinearGradient(x, 0, x + wBar, 0)
    grad.addColorStop(0, "#5a1414"); grad.addColorStop(0.5, "#d64b4b"); grad.addColorStop(1, "#5a1414")
    ctx.fillStyle = grad; _bevelPath(ctx, x + (wBar - fillW) / 2, y, fillW, h, 5); ctx.fill()   // center-out drain
    ctx.font = "700 10px Arial"; ctx.textAlign = "center"; ctx.fillStyle = "#ff6b6b"; ctx.fillText("◆ BOSS ◆", cw / 2, y + h + 14)
    ctx.restore()
  }
  const themed = _hudThemed
  const tPanelW  = tBarW + 20
  const p1PanelX = themed ? (pad + TH_PS + TH_GAP) : pad
  const p2PanelX = themed ? (cw - pad - TH_PS - TH_GAP - tPanelW) : (cw - pad - barW - 20)
  const breakW   = themed ? tBarW : barW
  if (boss) {
    const human = boss === p2 ? p1 : p2
    if (themed) drawThemedHealthPanel(false, human); else drawHealthPanel(pad, false, human)   // the human player, on the left
    drawBossBar(boss)
    drawBreakPrompt(human, boss, p1PanelX, false, breakW)
  } else {
    if (themed) { drawThemedHealthPanel(false, p1); drawThemedHealthPanel(true, p2) }
    else        { drawHealthPanel(pad, false, p1); drawHealthPanel(cw - pad - barW - 20, true, p2) }
    drawBreakPrompt(p1, p2, p1PanelX, false, breakW)
    drawBreakPrompt(p2, p1, p2PanelX, true, breakW)
  }

  const pipCX = cw / 2, pipY = hpY + 22, pipR = 7, pipGap = 20, maxWins = 2
  for (let i = 0; !boss && i < maxWins; i++) {   // boss fights are a single round → no round pips
    const px1 = pipCX - pipGap - pipR - i * (pipR * 2 + 5)
    ctx.beginPath(); ctx.arc(px1, pipY, pipR, 0, Math.PI*2)
    const p1Won = i < (roundWins?.p1 || 0)
    ctx.fillStyle = p1Won ? "#7dd3fc" : "rgba(255,255,255,0.10)"; ctx.fill()
    if (p1Won) { ctx.shadowBlur=10; ctx.shadowColor="#7dd3fc"; ctx.strokeStyle="#bae6fd"; ctx.lineWidth=1.5; ctx.stroke(); ctx.shadowBlur=0 }

    const px2 = pipCX + pipGap + pipR + i * (pipR * 2 + 5)
    ctx.beginPath(); ctx.arc(px2, pipY, pipR, 0, Math.PI*2)
    const p2Won = i < (roundWins?.p2 || 0)
    ctx.fillStyle = p2Won ? "#fca5a5" : "rgba(255,255,255,0.10)"; ctx.fill()
    if (p2Won) { ctx.shadowBlur=10; ctx.shadowColor="#fca5a5"; ctx.strokeStyle="#fecaca"; ctx.lineWidth=1.5; ctx.stroke(); ctx.shadowBlur=0 }
  }
  if (!boss) {
    ctx.font="bold 12px Arial"; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillStyle="rgba(255,255,255,0.5)"
    ctx.fillText(`RD ${(roundWins?.p1||0)+(roundWins?.p2||0)+1}`, pipCX, pipY)
  }

  const enY = ch - enH - pad - 14

  function drawEnergyPanel(x, flip, fighter, pbw = barW) {
    if (!fighter) return
    // Maki Zenin: the ONLY roster character with no resource meter at all — not
    // even a "no-meter flavor" label (Toji/Shinobu draw an empty flavored bar).
    // Skip the entire panel → she renders HP-only, distinct from every other UI.
    if (fighter.traits?.hideResourceMeter) return
    const ec      = fighter.energyConfig || {}
    // Universe-specific energy resource name. Precedence: an explicit energyConfig.label (Rick's
    // "Bullshit Science Energy") wins; otherwise derive the flavor name from the character's
    // traits.energyType (the existing per-character field) via ENERGY_TYPE_LABELS; else generic.
    // Ben/Albedo are relabeled to OMNITRIX/ULTIMATRIX by the transform-device block below.
    let   label   = resolveEnergyLabel(fighter)
    let   mainCol = ec.color   || "#38bdf8"
    const emptyC  = ec.emptyColor || "rgba(255,255,255,0.08)"
    let   glowC   = ec.glowColor  || mainCol
    const hasEnergy = (fighter.maxEnergy || 0) > 0 && ec.regenRate !== "none"
    const flavor    = noMeterFlavor(fighter)   // "HEAVENLY RESTRICTION" (JJK) / "TOTAL CONCENTRATION" (Demon Slayer) / null

    // Transform device (Ben/Albedo): this meter IS the drain gauge. Relabel and
    // recolor it to read as the Omnitrix/Ultimatrix, and reflect its 3 live
    // states — transformed (draining), CHARGING (refilling, vulnerable), and the
    // forced-revert RECHARGE lockout while human.
    const isDevice = fighter.rosterKey === "ben10" || fighter.rosterKey === "albedo"
    const charging = isDevice && !!fighter.isCharging
    const reverted = isDevice && fighter.transformed === false
    if (isDevice) {
      const albedo = fighter.rosterKey === "albedo"
      mainCol = albedo ? "#ef4444" : "#22c55e"
      glowC   = mainCol
      const device = albedo ? "ULTIMATRIX" : "OMNITRIX"
      const inTimeout = (fighter.omnitrix?.timeoutCooldown || 0) > 0   // 6s forced-revert lockout
      if (albedo) {
        label = charging ? "CHARGING" : reverted ? "RECHARGE" : "ULTIMATRIX"
        if (reverted) mainCol = "#f59e0b"
      } else {
        // BEN 10 (Phase 8): the Omnitrix Power bar also shows the current FORM — the variant name while
        // human (Alien Force / Classic / Prime) or the active ALIEN while transformed — plus a Vow mark.
        // All read straight from GAME_STATE (fighter._benVariant / activeAlienName / omnitrix); no new
        // render-layer state.
        const variantName = ({ classic: "Classic", prime: "Prime", alienforce: "Alien Force" })[fighter._benVariant] || "Alien Force"
        const vow = fighter.omnitrix?.vowActive ? " ⟡" : ""   // ⟡ = Binding Vow active
        label = charging  ? `CHARGING · ${variantName}`
              : inTimeout ? `TIMEOUT · ${variantName}${vow}`
              : reverted  ? `${device} · ${variantName}${vow}`
              : `${(fighter.activeAlienName || "ALIEN").toUpperCase()}${vow}`
        if (reverted) mainCol = "#f59e0b"   // amber while human (recharging / locked)
      }
    }

    const _ufE = _hudThemed && !_colorblindHud   // UNIVERSE FRAME on the energy panel too (hudFrames.js)
    if (_ufE) hudFramePanel(ctx, fighter, x, enY - 14, pbw + 20, enH + 22, getHudAccent(fighter), flip, globalFrameCount, 0)
    else _metalPanel(ctx, x, enY - 14, pbw + 20, enH + 22, flip ? "#e06a6a" : "#4aa8e0", 7, 0)

    const labelX = flip ? x + pbw + 12 : x + 8
    const labelAlign = flip ? "right" : "left"
    ctx.font = "bold 9px Arial"; ctx.textAlign = labelAlign; ctx.textBaseline = "alphabetic"

    if (flavor) {
      ctx.fillStyle = "rgba(107,114,128,0.6)"
      ctx.fillText(flavor, labelX, enY - 2)
      ctx.fillStyle = "#111827"
      rrect(ctx, x + 8, enY, pbw, enH, 4); ctx.fill()
      return
    }

    ctx.fillStyle = (ec.color || "#38bdf8") + "bb"
    // Ultimate-cooldown hint (optional): while the universal recast lockout ticks,
    // append "· ULT Ns" to the meter label so ULT-not-ready is visible even at full meter.
    const ultCd = (fighter.ultimateCooldown || 0) > 0 ? `  · ULT ${Math.ceil(fighter.ultimateCooldown / 60)}s` : ""
    // Naruto (Seventh) — surface the Kurama-Bond level in the meter label (e.g. "Chakra · Bond 2").
    const bondTag = ((fighter.rosterKey || "").toLowerCase() === "naruto_seventh" && (fighter._n7Bond || 0) > 0)
      ? `  · Bond ${fighter._n7Bond}` : ""
    ctx.fillText(label + bondTag + ultCd, labelX, enY - 2)
    if (fighter.rosterKey === 'luffy') {
      const pips = fighter._luffy?.pips || 0
      const px = flip ? x + 44 : x + pbw - 38
      ctx.save(); ctx.textAlign = 'center'; ctx.font = 'bold 8px Arial'
      const ls = fighter._luffy
      const snap = ls && ls.pips > 0 && !ls.snapUsed && (ls.snapQueued || (ls.snapUntil > 0 && ls.clock <= ls.snapUntil))
      ctx.fillStyle = snap ? '#fff1b8' : '#c6a25d'
      ctx.fillText(snap ? (ls.snapQueued ? 'SNAP QUEUED' : 'SNAPBACK') : 'WIND-UP', flip ? px + 66 : px - 43, enY - 2)
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.arc(px + i * 14, enY - 6, 5, 0, Math.PI * 2)
        ctx.fillStyle = i < pips ? '#ffd166' : '#252f40'; ctx.fill()
        ctx.strokeStyle = '#c6a25d'; ctx.lineWidth = 1; ctx.stroke()
        ctx.fillStyle = i < pips ? '#181c24' : '#eeeeee'; ctx.fillText(String(i + 1), px + i * 14, enY - 3)
      }
      ctx.restore()
    }

    drawZoroHud(ctx, fighter, { x, enY, pbw, flip })
    drawBuggyHud(ctx, fighter, { x, enY, pbw, flip })
    drawSanjiHud(ctx, fighter, { x, enY, pbw, flip })
    drawArlongHud(ctx, fighter, { x, enY, pbw, flip })
    drawSpdRedHud(ctx, fighter, { x, enY, pbw, flip })
    drawNinjaHud(ctx, fighter, { x, enY, pbw, flip, hpY, barH })   // MSV1 Ninja Power bar under health (ninjas only)
    drawNinjaStormHud(ctx, fighter, { x, enY, pbw, flip })   // MSv2
    drawHeatblastHud(ctx, fighter, { x, enY, enH, pbw, flip })   // Heatblast (ben10/albedo in the Heatblast form only)
    { const _rd = benReadyForm(fighter); if (_rd && _rd.drawHud) _rd.drawHud(ctx, fighter, { x, enY, enH, pbw, flip }) }   // READY Omnitrix form gauge (Megawhatt Voltage); no-op otherwise
    drawBenBreathHud(ctx, fighter, { x: x + 8, y: hpY + barH + 26 + 3, w: pbw, flip })   // STORM TIDE breath bar just under this fighter's health panel (benFlood.js; no-op without a flood)
    noteSupermanEnergyPanel(fighter, { x, enY, pbw, flip })   // Superman: Heat Vision laser bar sits above this panel (drawn last by game.js)
    if (!hasEnergy) return

    const maxEn  = Math.max(1, fighter.maxEnergy || 100)
    // Naruto's chakra is ONE shared pool (fighter.energy is the single source of
    // truth) split evenly across live bodies (him + clones). Spawning a clone
    // spends NOTHING — it only DIVIDES the displayed share, so the bar drops to
    // the per-body split (½ with 1 clone, ⅓ with 2, ¼ with 3) with NO net pool
    // loss. Chakra is permanently lost only when a clone is DESTROYED
    // (summons.loseCloneShare shrinks the pool). Mirrors spendNarutoChakra's
    // gate (usable share = energy / bodies), so the bar shows what you can spend.
    const bodies = (fighter.rosterKey === "naruto" || fighter.rosterKey === "naruto3d") ? 1 + countShadowClones(fighter) : 1
    const ratio  = animeMeterRatio(fighter, clamp((fighter.energy || 0) / (maxEn * bodies), 0, 1), globalFrameCount)   // ANIME JUICE: the fill races, then crawls the last bit (display only)
    const isCrit = ratio < 0.15
    const isHigh = ratio > 0.80

    ctx.fillStyle = emptyC
    if (_ufE) hudBarPath(ctx, fighter, x + 8, enY, pbw, enH, flip); else rrect(ctx, x + 8, enY, pbw, enH, 4)
    ctx.fill()

    let fillColor = mainCol
    if (isCrit) {
      const pulse = Math.sin(globalFrameCount * 0.2) * 0.5 + 0.5
      fillColor = _lerpHex(mainCol, emptyC, pulse * 0.5)
    }

    if (isHigh) {
      ctx.shadowBlur  = 8
      ctx.shadowColor = glowC
    }

    // CHARGING: bright pulsing fill + strong glow so the refill (and its
    // can't-defend vulnerability window) is unmistakable.
    if (charging) {
      const pulse = Math.sin(globalFrameCount * 0.4) * 0.5 + 0.5
      fillColor = _lerpHex(mainCol, "#ffffff", 0.35 + pulse * 0.45)
      ctx.shadowBlur  = 14
      ctx.shadowColor = glowC
    }

    const fillW = pbw * ratio
    const fillX = flip ? x + 8 + pbw - fillW : x + 8
    if (_hudThemed && !_colorblindHud && !charging && fillW > 0.5) {   // THEMED: the character's own energy bar (hudBars.js); the crit pulse fades it
      ctx.save(); if (isCrit) ctx.globalAlpha = 0.55 + 0.45 * (Math.sin(globalFrameCount * 0.2) * 0.5 + 0.5)
      hudBarPath(ctx, fighter, x + 8, enY, pbw, enH, flip); ctx.clip(); ctx.beginPath(); ctx.rect(fillX, enY, fillW, enH); fillThemedBar(ctx, fighter, 'en', fillX, enY, fillW, enH, ratio, globalFrameCount, { colour: isDevice ? mainCol : null, full: pbw, flip, segs: Math.max(1, Math.round((fighter.maxEnergy || 100) / 25)) }); ctx.restore()
    } else {
    ctx.fillStyle = fillColor
    rrect(ctx, fillX, enY, fillW, enH, 4); ctx.fill()
    }
    ctx.shadowBlur = 0
    if (_ufE) hudFrameOverlay(ctx, fighter, x + 8, enY, pbw, enH, getHudAccent(fighter), flip, globalFrameCount, 'en')   // universe ornaments on the energy bar
    drawSanjiHeatFill(ctx, fighter, { fillX, enY, fillW, enH, x, pbw, flip })   // Sanji: the Heat bar warms blue→orange→white (render-only; sanji only)

    // Device: notch at the minimum energy needed to (re)transform (mirrors
    // fighters.js TRANSFORM_ENERGY.MIN_TRANSFORM_ENERGY = 15 of 100), so the
    // player can see when a forced-reverted fighter may transform again.
    if (isDevice) {
      const notch = 0.15
      const nx = flip ? x + 8 + pbw - pbw * notch : x + 8 + pbw * notch
      ctx.strokeStyle = reverted ? "#fde047" : "rgba(255,255,255,0.5)"
      ctx.lineWidth = 1.5
      ctx.beginPath(); ctx.moveTo(nx, enY - 1); ctx.lineTo(nx, enY + enH + 1); ctx.stroke()
    }

    // MINATO — Flying Raijin teleport-mark indicator: 3 pips on the chakra-bar label line, anchored
    // to the side OPPOSITE the resource label (which sits on the flip side). Filled yellow = a placed
    // mark; hollow = empty slot; the SELECTED mark's pip gets a white ring (cycled by a Charge-tap).
    // Always shown for Minato so the mechanic is discoverable even with 0 marks.
    if ((fighter.rosterKey || "").toLowerCase() === "minato") {
      const marks = fighter._frMarks || []
      const selm  = Math.min(Math.max(fighter._frSel || 0, 0), 2)
      const pipR = 3.5, gap = 12, py = enY - 5
      // p1 (label left) → pips near the RIGHT of the bar; p2 (label right) → pips near the LEFT.
      const startX = flip ? x + 14 : x + 8 + pbw - 2 * gap
      ctx.save(); ctx.textBaseline = "middle"; ctx.textAlign = "left"
      ctx.font = "bold 8px Arial"; ctx.fillStyle = "#fde047"
      ctx.fillText("⚡", startX - 12, py)
      for (let i = 0; i < 3; i++) {
        const cx = startX + i * gap
        const placed = i < marks.length
        ctx.beginPath(); ctx.arc(cx, py, pipR, 0, Math.PI * 2)
        if (placed) { ctx.fillStyle = "#fde047"; ctx.fill() }
        else { ctx.strokeStyle = "rgba(253,224,71,0.45)"; ctx.lineWidth = 1.5; ctx.stroke() }
        if (placed && i === selm) { ctx.beginPath(); ctx.arc(cx, py, pipR + 2.5, 0, Math.PI * 2); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5; ctx.stroke() }
      }
      ctx.restore()
    }

    // CHROLLO — Bandit's Echo mark badge (Stage 2). When a special/ultimate has landed on Chrollo, its
    // exact move is "marked" (copyable, single-use) — show a purple badge with the source name + tier so
    // the player knows an Echo is armed and WHICH move it will fire. Independent of Skill Hunter's HUD.
    // Sits above the resource bar, anchored toward the label side (mirrors Minato's pip placement logic).
    if ((fighter.rosterKey || "").toLowerCase() === "chrollo" && fighter._beMark) {
      const m = fighter._beMark
      const label = `◈ ECHO: ${m.displayName || m.rosterKey} ${m.isUltimate ? "ULT" : "SP"}`
      ctx.save()
      ctx.font = "bold 10px Arial"; ctx.textBaseline = "middle"
      const tw = ctx.measureText(label).width
      const bw = tw + 14, bh = 16, by = enY - bh - 6
      const bx = flip ? x + pbw + 20 - bw : x
      rrect(ctx, bx, by, bw, bh, 5)
      ctx.fillStyle = "rgba(74,46,92,0.85)"; ctx.fill()                 // Chrollo Phantom-Troupe purple
      ctx.strokeStyle = "#c084fc"; ctx.lineWidth = 1.2; ctx.stroke()
      ctx.shadowBlur = 8; ctx.shadowColor = "#a855f7"
      ctx.strokeStyle = "#c084fc"; ctx.lineWidth = 1.2; rrect(ctx, bx, by, bw, bh, 5); ctx.stroke()
      ctx.shadowBlur = 0
      ctx.textAlign = "left"; ctx.fillStyle = "#f5e9ff"
      ctx.fillText(label, bx + 7, by + bh / 2 + 0.5)
      ctx.restore()
    }
  }

  // Boss has infinite meter → its energy panel is meaningless; the human player keeps theirs.
  if (boss) { drawEnergyPanel(themed ? p1PanelX : pad, false, boss === p2 ? p1 : p2, breakW) }
  else if (themed) { drawEnergyPanel(p1PanelX, false, p1, tBarW); drawEnergyPanel(p2PanelX, true, p2, tBarW) }
  else { drawEnergyPanel(pad, false, p1); drawEnergyPanel(cw - pad - barW - 20, true, p2) }
}

// Simple hex color lerp helper
function _lerpHex(a, b, t) {
  try {
    const pr = (hex) => {
      const n = hex.replace("#","")
      if (n.length < 6) return [128,128,128]
      return [parseInt(n.slice(0,2),16),parseInt(n.slice(2,4),16),parseInt(n.slice(4,6),16)]
    }
    const [ar,ag,ab] = pr(a), [br,bg,bb] = pr(b)
    const r = Math.round(ar+(br-ar)*t), g = Math.round(ag+(bg-ag)*t), bv = Math.round(ab+(bb-ab)*t)
    return `#${r.toString(16).padStart(2,"0")}${g.toString(16).padStart(2,"0")}${bv.toString(16).padStart(2,"0")}`
  } catch (_) { return a }
}

function _defaultLines(cat) {
  if (cat === "ultimate" || cat === "clash") return 16
  if (cat === "special" || cat === "parry")  return 10
  if (cat === "heavy")  return 8
  return 6
}

function _defaultRadius(cat) {
  if (cat === "ultimate" || cat === "clash") return 40
  if (cat === "special" || cat === "parry")  return 28
  if (cat === "heavy")   return 22
  return 14
}

// ─────────────────────────────────────────────
// CONTROLS INFO (bottom-left)
// ─────────────────────────────────────────────
export function drawControlsInfo(ctx, canvas, p1 = null) {
  const { height: h } = getCanvasSize(canvas)

  // Ben 10: the Omnitrix inputs are otherwise undiscoverable in a match — show them (presentation-only).
  const ben = isBenDevice(p1)
  const heatblast = ben && p1?.transformed && p1?.activeAlien === "heatblast"
  const megawhatt = ben && p1?.transformed && p1?.activeAlien === "megawhatt"
  const xlr8 = ben && p1?.transformed && p1?.activeAlien === "xlr8"
  const ghostfreak = ben && p1?.transformed && p1?.activeAlien === "ghostfreak"
  const jetray = ben && p1?.transformed && p1?.activeAlien === "jetray"
  const extra = ben ? (heatblast ? 112 : megawhatt ? 128 : xlr8 ? 128 : ghostfreak ? 128 : jetray ? 144 : 96) : 0   // Jetray +16: clear of his EYE LASER heat bar
  const panelY = h - 170 - extra
  ctx.save()
  ctx.fillStyle = "rgba(0,0,0,0.45)"
  ctx.fillRect(18, panelY, 310, 110 + extra)
  ctx.strokeStyle = "rgba(255,255,255,0.18)"
  ctx.strokeRect(18, panelY, 310, 110 + extra)

  ctx.fillStyle   = "#ffffff"
  ctx.font        = "700 14px Arial"
  ctx.textAlign   = "left"
  ctx.fillText("Controls", 32, panelY + 22)

  ctx.font      = "12px Arial"
  ctx.fillStyle = "rgba(255,255,255,0.82)"
  ctx.fillText("Move: A/D   Jump/Up: W   Crouch: S   Block: ;", 32, panelY + 42)
  ctx.fillText("Light: J   Heavy: K   Special: L   Ultimate: U", 32, panelY + 58)
  ctx.fillText("Grab: O   Charge: P   Dash: double-tap A/D", 32, panelY + 74)
  ctx.fillText("Specials are directional — hold a dir + L", 32, panelY + 90)
  if (ben) {
    ctx.fillStyle = "#7dff6a"
    ctx.fillText("Omnitrix (tap S, S, then ONE key):", 32, panelY + 108)
    // PICK FIVE: the 5 dial keys name the player's own picked loadout (slot order), not a fixed roster
    const _omxNames = (p1?.omnitrix?.aliens || []).map(k => ({ swampfire: "Swampfire", heatblast: "Heatblast", megawhatt: "Megawhatt", goop: "Goop", xlr8: "XLR8", eyeguy: "Eyeguy", ghostfreak: "Ghostfreak", alienx: "Alien X", brainstorm: "Brainstorm", terraspin: "Terraspin", wildvine: "Wildvine", jetray: "Jetray", diamondhead_ov: "Diamondhead", upgrade_ov: "Upgrade", feedback_ov: "Feedback", humongousaur: "Humongousaur", arcticguana: "Arcticguana", benwolf: "BenWolf", bigchill: "Big Chill", ripjaws: "Ripjaws", rath: "Rath", waterhazard: "Water Hazard", highbreed: "Highbreed", wildmutt_ov: "Wildmutt" })[k] || k)
    const _omxKeys = ["J", "K", "L", "O", "P"].map((k, i) => _omxNames[i] ? `${k} ${_omxNames[i]}` : null).filter(Boolean)
    ctx.fillText(_omxKeys.slice(0, 3).join("  "), 32, panelY + 124)
    { const _dna = p1?._dna, _dn = _dna?.scanKey ? `U ${_dna.scanName || "DNA copy"}` : "↓+U scan the foe → U"
      ctx.fillText(`${_omxKeys.slice(3).join("  ")}  ${_dn}   ; = back to Ben`, 32, panelY + 140) }   // 6th slot: the DNA-scanned foe (dnaScan.js)
    ctx.fillText("(pad: ↓↓ then Light/Heavy/Special/Grab/Charge/Block)", 32, panelY + 156)
    if (heatblast) {
      ctx.fillStyle = "#ffb347"
      ctx.fillText("Heatblast: L Fireball  fwd+L Rocket  S+L Supernova", 32, panelY + 188)
      ctx.fillText("Air L = Blaze Flight   ; + K = Heat Absorb   U = Meteor", 32, panelY + 204)
    }
    if (megawhatt) {
      ctx.fillStyle = "#fde047"
      ctx.fillText("Megawhatt: L Spark Ball  fwd+L Live Wire", 32, panelY + 188)
      ctx.fillText("back+L Thunder Strike   hold S+L = Ground Draw", 32, panelY + 204)
      ctx.fillText("Air: hold W = fly   ; + K = Discharge   U = Blackout", 32, panelY + 220)
    }
    if (xlr8) {
      ctx.fillStyle = "#38bdf8"
      ctx.fillText("XLR8: L Sonic Slash  fwd+L Blur Step  back+L Tail Whip", 32, panelY + 188)
      ctx.fillText("S+L Mach Cyclone   Air L = Sonic Dive", 32, panelY + 204)
      ctx.fillText("P + L = Flash Time (slow-mo)   U = Time Sprint", 32, panelY + 220)
    }
    if (jetray) {
      ctx.fillStyle = "#facc15"
      ctx.fillText("Jetray: tap P = fly / land   hold L = Eye Laser (aims itself)", 32, panelY + 188)
      ctx.fillText("S+L Tail Lasers   fwd fwd+L Wing Dash   Air S+L Sonic Dive", 32, panelY + 204)
      ctx.fillText("P + L = Flash Time   back back+J Barrel Roll   U = Cosmic Drag", 32, panelY + 220)
    }
    if (ghostfreak) {
      ctx.fillStyle = "#e7e5e4"
      ctx.fillText("Ghostfreak: L Gale  fwd+L Possess  S+L Wail", 32, panelY + 188)
      ctx.fillText("back+L Phantom Rise   Air L = Cold Touch", 32, panelY + 204)
      ctx.fillText("; + J = Phase   Air: hold W = float   U = Fear Feast", 32, panelY + 220)
    }
  }
  ctx.restore()
}

// ─────────────────────────────────────────────
// COUNTDOWN
// ─────────────────────────────────────────────
export function drawCountdown(ctx, canvas, countdown = 0) {
  if (countdown <= 0) return
  const { width: w, height: h } = getCanvasSize(canvas)
  const seconds = Math.ceil(countdown / 60)
  ctx.save()
  ctx.textAlign    = "center"
  ctx.textBaseline = "middle"
  ctx.font         = "900 96px Arial"
  ctx.fillStyle    = "rgba(255,255,255,0.95)"
  ctx.shadowBlur   = 24
  ctx.shadowColor  = "rgba(120,170,255,0.42)"
  ctx.fillText(String(seconds), w / 2, h / 2)
  ctx.restore()
}

// ─────────────────────────────────────────────
// TRAINING OVERLAY (top-left, below health bar)
// ─────────────────────────────────────────────
export function drawTrainingOverlay(ctx, canvas, info = {}) {
  const { width: w } = getCanvasSize(canvas)

  const fd = info.frameData
  const fdLine = !fd
    ? "Move: —  (start/active/recovery)"
    : fd.cast
      ? `Move: ${fd.who} ${fd.name}  [ultimate/cast]`   // ults/specials: no standard frame data, show the move name
      : `${fd.who} ${fd.name}: ${fd.startup}/${fd.active}/${fd.recovery}  [${fd.phase} ${fd.elapsed}/${fd.total}]`

  // FRAME ADVANTAGE (Track B): the last measured on-hit / on-block advantage. Set the dummy to
  // "block" [F4] to read on-block numbers; "stand" reads on-hit. Positive = you recover first.
  const adv = info.advantage
  const advFresh = adv && (info.curFrame == null || (info.curFrame - (adv.frame || 0)) < 180)
  const advLine = adv
    ? `Adv: ${adv.value >= 0 ? "+" : ""}${adv.value} ${adv.onBlock ? "on block" : "on hit"}  (${adv.who} ${adv.move})`
    : "Adv: —  (land/block a move to measure)"

  const lines = [
    "Training Mode",
    `Combo: ${info.combo ?? 0}    Last Dmg: ${info.damage ?? 0}`,
    fdLine,
    advLine,
    `Infinite HP/EN: ${info.infinite ? "ON" : "OFF"} [F3]`,
    `Dummy: ${info.dummy ?? "stand"} [F4]    Reset [F2]`,
    ...(info.rec != null ? [`Record [F9] · Play [F10]: ${info.rec}`] : []),
    ...(info.callInMult != null ? [`Call-In Mult: ${info.callInMult.toFixed(2)}   [ lower / ] raise`] : []),
    `Frame: ${info.frame ?? 0}`
  ]

  const p1Inputs = Array.isArray(info.p1Inputs) ? info.p1Inputs.join(" ") : ""
  const p2Inputs = Array.isArray(info.p2Inputs) ? info.p2Inputs.join(" ") : ""

  const panelY = 70
  const panelW = 320
  const panelH = lines.length * 18 + 84   // grows with the line count (frame-adv line added)

  ctx.save()
  ctx.fillStyle = "rgba(0,0,0,0.5)"
  ctx.fillRect(16, panelY, panelW, panelH)
  ctx.strokeStyle = "rgba(255,255,255,0.16)"
  ctx.strokeRect(16, panelY, panelW, panelH)

  ctx.fillStyle = "#fff"
  ctx.font      = "13px Arial"
  ctx.textAlign = "left"

  lines.forEach((line, i) => {
    // Highlight the live frame-data line (i===2) and the frame-advantage line (i===3).
    if (i === 2) ctx.fillStyle = fd ? "#ffe08a" : "rgba(255,255,255,0.55)"
    else if (i === 3) ctx.fillStyle = !adv ? "rgba(255,255,255,0.45)" : !advFresh ? "rgba(180,190,210,0.6)" : (adv.value >= 0 ? "#8ef0a0" : "#ff9a9a")
    else ctx.fillStyle = "#fff"
    ctx.fillText(line, 28, panelY + 22 + i * 18)
  })

  const inY = panelY + 22 + lines.length * 18 + 4
  if (p1Inputs) {
    ctx.fillStyle = "#7fd3ff"
    ctx.fillText(`P1: ${p1Inputs}`, 28, inY)
  }
  if (p2Inputs) {
    ctx.fillStyle = "#ff9f9f"
    ctx.fillText(`P2: ${p2Inputs}`, 28, inY + 18)
  }
  if (Array.isArray(info.history) && info.history.length && w >= 980) {
    ctx.fillStyle = "rgba(255,255,255,0.75)"
    ctx.fillText(`Last: ${info.history[0]?.display || "Neutral"}`, 28, inY + 36)
  }

  // COMBO-BREAK DRILL tip: when the dummy is set to "combo", spell out the escape input right under
  // the panel so the player knows what the flashing ⛓ BREAK! prompt is asking for.
  if (info.dummy === "combo") {
    const keys = `${prettyKey(info.breakBlock)} + ${prettyKey(info.breakSpecial)}`
    const tipY = panelY + panelH + 10
    ctx.fillStyle = "rgba(20,12,0,0.72)"; ctx.fillRect(16, tipY, panelW, 26)
    ctx.strokeStyle = "rgba(251,191,36,0.6)"; ctx.strokeRect(16, tipY, panelW, 26)
    ctx.fillStyle = "#ffe08a"; ctx.font = "bold 12px Arial"
    ctx.fillText(`⛓ Being combo'd? BREAK OUT: ${keys}`, 28, tipY + 17)
  }

  ctx.restore()
}

// ─────────────────────────────────────────────
// ROUND BREAK / MATCH END
// ─────────────────────────────────────────────
export function drawRoundBreak(ctx, canvas, winnerText = "ROUND BREAK", prog = null) {
  const { width: w, height: h } = getCanvasSize(canvas)
  ctx.save()
  // ROUND WALK-BACK (game.js _roundWalkBack): the fighters get up and walk back to their marks during the break, so
  // the result is a banner across the TOP (no full-screen dim) that fades out before the next round's countdown.
  // prog (0..1 through the break) is optional; without it the banner just stays up.
  const a = prog == null ? 1 : Math.min(1, prog / 0.08, Math.max(0, (0.95 - prog) / 0.15))
  ctx.globalAlpha = a
  const y = h * 0.2, bh = 92, g = ctx.createLinearGradient(0, 0, w, 0)
  g.addColorStop(0, "rgba(8,12,28,0)"); g.addColorStop(0.25, "rgba(8,12,28,0.78)"); g.addColorStop(0.75, "rgba(8,12,28,0.78)"); g.addColorStop(1, "rgba(8,12,28,0)")
  ctx.fillStyle = g; ctx.fillRect(0, y - bh / 2, w, bh)
  ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fillRect(w * 0.2, y - bh / 2, w * 0.6, 2); ctx.fillRect(w * 0.2, y + bh / 2 - 2, w * 0.6, 2)
  drawCenteredText(ctx, winnerText,              w / 2, y - 6, { font: "800 42px Arial", fill: "#ffffff" })
  drawSubText(ctx, "Prepare for the next round", w / 2, y + 30, { font: "18px Arial" })
  ctx.restore()
}

export function drawMatchEnd(ctx, canvas, winnerText = "MATCH OVER") {
  const { width: w, height: h } = getCanvasSize(canvas)
  ctx.save()
  ctx.fillStyle = "rgba(0,0,0,0.52)"
  ctx.fillRect(0, 0, w, h)
  drawPanel(ctx, w / 2 - 280, h / 2 - 110, 560, 220, {
    radius: 24, fill: "rgba(8,12,28,0.82)", stroke: "rgba(255,255,255,0.18)", lineWidth: 2
  })
  drawCenteredText(ctx, winnerText,                           w / 2, h / 2 - 18, { font: "900 46px Arial", fill: "#ffffff" })
  drawSubText(ctx, "Click or press Enter to return to title", w / 2, h / 2 + 42, { font: "18px Arial", fill: "rgba(220,230,255,0.80)" })
  ctx.restore()
}

// ─────────────────────────────────────────────────────────────────
// NEW — PAUSE MENU
// Call drawPauseMenu(ctx, canvas, selectedIndex) from game.js
// when gameState === "paused"
// ─────────────────────────────────────────────────────────────────
export function drawPauseMenu(ctx, canvas, selectedIndex = 0) {
  _mkAdvance()
  const cw = canvas?.width  || window.innerWidth
  const ch = canvas?.height || window.innerHeight

  // FROSTED BACKDROP: blur the live battle behind the menu so it reads as a genuine pause state (draw
  // the canvas onto itself through a blur filter), then a dark dim + vignette on top. Falls back to a
  // plain dim if ctx.filter is unavailable.
  try {
    ctx.save()
    ctx.filter = "blur(7px) brightness(0.7)"
    ctx.drawImage(canvas, 0, 0, cw, ch)
    ctx.restore()
  } catch (_) {}
  ctx.fillStyle = "rgba(4,7,14,0.52)"
  ctx.fillRect(0, 0, cw, ch)
  const vig = ctx.createRadialGradient(cw / 2, ch / 2, ch * 0.2, cw / 2, ch / 2, ch * 0.75)
  vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(0,0,0,0.5)")
  ctx.fillStyle = vig; ctx.fillRect(0, 0, cw, ch)

  const items = [
    { label: "Resume",        sub: "Continue the match" },
    { label: "Restart Round", sub: "Reset this round" },
    { label: "Restart Match", sub: "Rematch from round 1, same fighters" },
    { label: "Controls",      sub: "Opens the Controls Lab (controls.html)" },
    { label: "Training Mode", sub: "Practice vs a frozen dummy" },
    { label: "Character Select", sub: "Pick new fighters (keeps mode + stage)" },
    { label: "Profile",       sub: "Your Big-Five personality" },
    { label: "Report an Issue", sub: "Send a bug / feedback note (beta)" },
    { label: "Quit to Menu",  sub: "Return to the title screen" }
  ]
  // rows shrink to fit short windows (11 items): 58px buttons + 10px gaps when there is room
  const step    = Math.max(40, Math.min(68, Math.floor((ch - 150) / items.length)))
  const itemH   = step - Math.min(10, Math.round(step * 0.15))
  const itemGap = step - itemH
  const panelW = 380
  const panelH = 88 + items.length * step + 30
  const panelX = cw / 2 - panelW / 2
  const panelY = ch / 2 - panelH / 2

  // Angular metallic panel (matches menu/card language).
  _metalPanel(ctx, panelX, panelY, panelW, panelH, _MK_ACCENT, 16, 0.4)

  ctx.font         = "900 28px Arial"
  ctx.textAlign    = "center"
  ctx.textBaseline = "middle"
  ctx.fillStyle    = "#f1f5f9"
  ctx.shadowBlur   = 14
  ctx.shadowColor  = _MK_ACCENT
  ctx.fillText("PAUSED", cw / 2, panelY + 44)
  ctx.shadowBlur   = 0

  // accent divider under the title
  const grd = ctx.createLinearGradient(panelX + 32, 0, panelX + panelW - 32, 0)
  grd.addColorStop(0, "rgba(74,168,224,0)"); grd.addColorStop(0.5, _MK_ACCENT); grd.addColorStop(1, "rgba(74,168,224,0)")
  ctx.fillStyle = grd; ctx.fillRect(panelX + 32, panelY + 66, panelW - 64, 2)

  const startY  = panelY + 88

  // Same geometry as before (hit-testing untouched) — restyled with the shared MK button + hover anim.
  items.forEach((item, i) => {
    const iy = startY + i * (itemH + itemGap)
    const ix = panelX + 24
    const iw = panelW - 48
    drawMkButton(ctx, { x: ix, y: iy, w: iw, h: itemH }, {
      label: item.label, subLabel: item.sub, active: i === selectedIndex, accent: _MK_ACCENT, id: `pause:${i}`, cut: 12
    })
  })

  ctx.font      = "13px Arial"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillStyle = "rgba(200,210,230,0.5)"
  ctx.fillText("↑↓ / W S  to navigate   •   Enter / J to select   •   Esc to resume", cw / 2, panelY + panelH - 18)
}

function _roundRectPath(ctx, x, y, w, h, r = 10) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + w - radius, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius)
  ctx.lineTo(x + w, y + h - radius)
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
  ctx.lineTo(x + radius, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

export const PAUSE_MENU_ITEMS = ["resume", "restartRound", "restartMatch", "controls", "trainingMode", "charSelect", "profile", "reportIssue", "quitToMenu"]

// Small local word-wrapper (returns lines that fit maxW at the ctx's current font).
function _wrapText(ctx, text, maxW, maxLines = 99) {
  const words = String(text || "").split(/\s+/).filter(Boolean)
  const lines = []; let cur = ""
  for (const wd of words) {
    const test = cur ? cur + " " + wd : wd
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = wd; if (lines.length >= maxLines) break } else cur = test
  }
  if (cur && lines.length < maxLines) lines.push(cur)
  return lines
}

// ═════════════════════════════════════════════════════════════════════════
// PERSONALITY PROFILE (Part 1 #3) — Big-Five pentagon radar.
// opts = { traits, tipiComplete, eventCount, backHover }
//   traits = personality.summarize() output: { O:{mu,confidence,...}|null, C, E, A, N }
// mu is on the 1..7 TIPI scale; confidence is 0..100. Low-confidence axes render fainter + dashed
// (spoke, vertex, and label all lose weight) so uncertain traits are visually distinct — the chart
// never renders every trait at equal weight regardless of how sure the inference is.
// ═════════════════════════════════════════════════════════════════════════
const _PROFILE_TRAITS = [
  { k: "O", label: "Openness" },
  { k: "C", label: "Conscientiousness" },
  { k: "E", label: "Extraversion" },
  { k: "A", label: "Agreeableness" },
  { k: "N", label: "Neuroticism" }
]
export function getProfileBackButton(canvas) {
  const { width: w, height: h } = getCanvasSize(canvas)
  return { id: "back", x: w / 2 - 228, y: h - 72, w: 220, h: 48 }
}
// Second button on the Profile screen → opens the APPEARANCE / theme picker (kept OFF the main menu so
// that already-long list doesn't overflow; "your reading + your look" pair naturally here).
export function getProfileThemesButton(canvas) {
  const { width: w, height: h } = getCanvasSize(canvas)
  return { id: "themes", x: w / 2 + 8, y: h - 72, w: 220, h: 48 }
}
export function drawProfileScreen(ctx, canvas, opts = {}) {
  _mkAdvance()
  const { width: w, height: h } = getCanvasSize(canvas)
  const traits = opts.traits || {}
  ctx.clearRect(0, 0, w, h)
  drawRiftAmbientBackdrop(ctx, canvas)   // themed backdrop (bg gradient + rift spiral + motes)
  drawMenuParticles(ctx, canvas)   // Part 4: ambient themed motes, consistent with the menu identity
  // Reframed as "The Choir's Reading" (Part 2) — the lore's own explanation for who is reading this data.
  drawHeader(ctx, canvas, "THE CHOIR'S READING", "The Choir doesn't create your pattern — it only listens.")

  const cx = w / 2, cy = h * 0.47, R = Math.min(h * 0.28, w * 0.20)

  // OVERALL CONFIDENCE → how "settled" the pattern is. At zero-confidence (a brand-new player) the shape
  // is an unstable fragment: it shivers, flickers, sits faint + dashed. As real behavioural evidence
  // accumulates, `settle`→1 and the pentagon solidifies + sharpens (fragments becoming something whole).
  const _confs = _PROFILE_TRAITS.map(t => traits[t.k]?.confidence || 0)
  const avgConf = _confs.reduce((a, b) => a + b, 0) / (_confs.length || 1)
  const settle  = Math.min(1, avgConf / 60)          // fully settled by ~60% average confidence
  const instab  = 1 - settle                          // 1 = brand-new / unread, 0 = fully read
  // Per-vertex jitter: each trait shivers by ITS OWN uncertainty, so a trait the Choir has read sits
  // still while one it hasn't keeps forming. All five axes now accumulate from play (E/N from combat
  // style + composure; O from novelty/variety; C from flawless-vs-reckless; A from restraint vs. ultimates).
  const vjit = (conf, i, ph) => { const vi = 1 - Math.min(1, (conf || 0) / 100); return vi > 0.02 ? Math.sin(_mkFrame * 0.33 + i * 2.1 + ph) * vi * 9 : 0 }
  const flicker = instab > 0.02 ? (0.5 + 0.5 * (0.5 + 0.5 * Math.sin(_mkFrame * 0.55))) * (0.6 + 0.4 * settle) + 0.15 : 1

  // BREATHING HALO behind the radar — a soft accent glow that pulses; brighter the more the Choir has read.
  const breathe = 0.5 + 0.5 * Math.sin(_mkFrame * 0.045)
  const halo = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * (1.5 + 0.25 * breathe))
  halo.addColorStop(0, _accentRGBA(0.12 + 0.16 * settle * (0.6 + 0.4 * breathe)))
  halo.addColorStop(0.6, _accent2RGBA(0.05 + 0.06 * settle))
  halo.addColorStop(1, "transparent")
  ctx.save(); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, R * 1.8, 0, Math.PI * 2); ctx.fill(); ctx.restore()

  // RADAR SWEEP — a slow rotating wedge ("the Choir listening"), a faint accent cone trailing behind a
  // bright leading edge. Purely cosmetic + deterministic (driven by _mkFrame). Reads as living instrumentation.
  {
    const sweep = (_mkFrame * 0.02) % (Math.PI * 2)
    ctx.save(); ctx.translate(cx, cy)
    const wedge = ctx.createLinearGradient(0, 0, Math.cos(sweep) * R, Math.sin(sweep) * R)
    wedge.addColorStop(0, _accentRGBA(0.0)); wedge.addColorStop(1, _accentRGBA(0.14 + 0.12 * settle))
    ctx.fillStyle = wedge
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, sweep - 0.5, sweep); ctx.closePath(); ctx.fill()
    // bright leading spoke
    ctx.strokeStyle = _accentRGBA(0.35 + 0.35 * settle); ctx.lineWidth = 1.5
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(sweep) * R, Math.sin(sweep) * R); ctx.stroke()
    ctx.restore()
  }

  // Concentric pentagon grid rings (25/50/75/100%).
  for (let ring = 1; ring <= 4; ring++) {
    const rr = R * ring / 4
    ctx.beginPath()
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr; i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py) }
    ctx.closePath(); ctx.strokeStyle = `rgba(${_THEME.ring},0.12)`; ctx.lineWidth = 1; ctx.stroke()
  }

  // Axes + collect value vertices. Confidence drives every visual weight (spoke/vertex/label).
  const verts = []
  _PROFILE_TRAITS.forEach((t, i) => {
    const ts   = traits[t.k]
    const mu   = ts ? ts.mu : 4
    const conf = ts ? ts.confidence : 0
    const strong = conf >= 50
    const frac = Math.max(0.03, Math.min(1, (mu - 1) / 6))
    const a  = -Math.PI / 2 + i * 2 * Math.PI / 5
    const ax = cx + Math.cos(a) * R, ay = cy + Math.sin(a) * R
    ctx.save()
    ctx.strokeStyle = strong ? _accentRGBA(0.5) : `rgba(${_THEME.ring},0.18)`
    if (!strong) ctx.setLineDash([4, 4])
    ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ax, ay); ctx.stroke()
    ctx.restore()
    // Vertex jitters by its OWN confidence (unread → shivers, read → still). Instability metaphor.
    verts.push({ vx: cx + Math.cos(a) * R * frac + vjit(conf, i, 0), vy: cy + Math.sin(a) * R * frac + vjit(conf, i, 1.7), conf, mu, label: t.label, ax, ay, a })
  })

  // Value polygon — faint/flickering/dashed when unsettled, solid + bright when the reading has settled.
  ctx.save()
  ctx.globalAlpha = flicker
  ctx.beginPath(); verts.forEach((v, i) => i === 0 ? ctx.moveTo(v.vx, v.vy) : ctx.lineTo(v.vx, v.vy)); ctx.closePath()
  ctx.fillStyle = _accentRGBA(0.05 + 0.13 * settle); ctx.fill()
  ctx.strokeStyle = _accent2RGBA(0.32 + 0.42 * settle); ctx.lineWidth = 1.2 + 1.3 * settle
  if (instab > 0.45) ctx.setLineDash([5, 5])
  ctx.stroke()
  ctx.restore()

  // Per-vertex marker + label — confident traits: bright glowing dot + solid label; uncertain: faint
  // dashed hollow ring + dimmed label.
  verts.forEach(v => {
    const strong = v.conf >= 50
    ctx.save()
    if (strong) { ctx.fillStyle = _MK_ACCENT2; ctx.shadowBlur = 10; ctx.shadowColor = _MK_ACCENT; ctx.beginPath(); ctx.arc(v.vx, v.vy, 5, 0, Math.PI * 2); ctx.fill() }
    else { ctx.strokeStyle = `rgba(${_THEME.ring},0.6)`; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(v.vx, v.vy, 4, 0, Math.PI * 2); ctx.stroke() }
    ctx.restore()
    const lx = v.ax + Math.cos(v.a) * 20, ly = v.ay + Math.sin(v.a) * 20
    const align = Math.abs(Math.cos(v.a)) < 0.25 ? "center" : (Math.cos(v.a) > 0 ? "left" : "right")
    const wgt = Math.min(1, v.conf / 100)
    drawCenteredText(ctx, v.label, lx, ly - 7, { font: "800 13px Arial", fill: `rgba(226,232,245,${0.4 + 0.6 * wgt})`, align })
    drawCenteredText(ctx, `${v.mu.toFixed(1)} · ${Math.round(v.conf)}%`, lx, ly + 9, { font: "11px Arial", fill: `rgba(150,190,235,${0.35 + 0.5 * wgt})`, align })
  })

  // Legend + in-voice status. TIPI answer (Part 2): the reading is behavioural-ONLY by design — the Choir
  // reads what you do, it doesn't ask you questions. So there's no "no questionnaire yet" apology; a fresh
  // pattern reads as UNSETTLED, and sharpens as the Choir catches more of it.
  const legY = h - 118
  drawCenteredText(ctx, "● read   ◌ still forming (fainter / dashed)", w / 2, legY, { font: "12px Arial", fill: "rgba(190,205,230,0.6)" })
  const n = opts.eventCount || 0
  const status = n === 0
    ? "The Choir hasn't caught your pattern yet — fight, and it will begin to listen."
    : settle >= 0.999
      ? `The Choir has read your pattern clearly — ${n} fragments gathered.`
      : `The Choir is still listening — ${n} fragment${n === 1 ? "" : "s"} caught, the pattern still forming.`
  drawCenteredText(ctx, status, w / 2, legY + 20, { font: "12px Arial", fill: "rgba(150,180,220,0.6)" })

  drawMkButton(ctx, getProfileBackButton(canvas), { label: "BACK", active: opts.backHover, id: "profileback", cut: 12 })
  drawMkButton(ctx, getProfileThemesButton(canvas), { label: "🎨 APPEARANCE", active: opts.themesHover, accent: _MK_ACCENT2, id: "profilethemes", cut: 12 })
  drawFooterHint(ctx, canvas, "Traits are inferred passively from your play — no data leaves this device")
}

// ═════════════════════════════════════════════════════════════════════════
// APPEARANCE / THEMES (UI theme picker) — a grid of LIVE-PREVIEW cards, each
// rendering a miniature of its own themed backdrop (gradient + drifting glows +
// motes + a little radar echo) so you see exactly what you're choosing before you
// commit. opts = { activeKey, hoverIndex, backHover }
// ═════════════════════════════════════════════════════════════════════════
export function getThemesBackButton(canvas) {
  const { width: w, height: h } = getCanvasSize(canvas)
  return { x: w / 2 - 110, y: h - 66, w: 220, h: 46 }
}
// Responsive card grid (3 columns; rows wrap). Returns rects carrying the theme + index.
// The picker list = the 6 fixed palettes + a "Character" auto-entry that follows your selected fighter
// (its swatch shows the current character palette so you can see whose colours are in play).
function _themePickerList() {
  const charPal = theme.characterThemePalette()
  return [...theme.allThemes(), { ...charPal, key: "character", name: "Character", blurb: "Follows your selected fighter's colours" }]
}
export function getThemeCardRects(canvas) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const list = _themePickerList()
  const cols = w < 900 ? 2 : 3
  const rows = Math.ceil(list.length / cols)
  const marginX = Math.max(40, w * 0.06), top = 150, bottom = h - 92
  const gap = 22
  const gridW = w - marginX * 2
  const cardW = (gridW - gap * (cols - 1)) / cols
  const availH = bottom - top
  const cardH = Math.min(232, (availH - gap * (rows - 1)) / rows)
  const out = []
  list.forEach((t, i) => {
    const c = i % cols, r = Math.floor(i / cols)
    out.push({ x: marginX + c * (cardW + gap), y: top + r * (cardH + gap), w: cardW, h: cardH, key: t.key, index: i, palette: t })
  })
  return out
}
// Draw a themed backdrop MINIATURE inside a clipped rounded rect using an ARBITRARY palette
// `pal` (not the active theme), so every card previews its own look.
function _drawThemeMini(ctx, x, y, w, h, pal, t) {
  ctx.save()
  roundRect(ctx, x, y, w, h, 14); ctx.clip()
  // base gradient
  const bg = ctx.createLinearGradient(0, y, 0, y + h)
  bg.addColorStop(0, pal.bgTop); bg.addColorStop(1, pal.bgBottom)
  ctx.fillStyle = bg; ctx.fillRect(x, y, w, h)
  // two drifting parallax glows
  ctx.save(); ctx.globalAlpha = 0.5
  const gx1 = x + w * (0.28 + 0.08 * Math.sin(t)), gy1 = y + h * (0.34 + 0.06 * Math.cos(t * 0.8))
  const g1 = ctx.createRadialGradient(gx1, gy1, 4, gx1, gy1, w * 0.55)
  g1.addColorStop(0, pal.glowA); g1.addColorStop(1, "transparent"); ctx.fillStyle = g1; ctx.fillRect(x, y, w, h)
  const gx2 = x + w * (0.74 - 0.08 * Math.cos(t * 0.9)), gy2 = y + h * (0.6 + 0.06 * Math.sin(t))
  const g2 = ctx.createRadialGradient(gx2, gy2, 4, gx2, gy2, w * 0.5)
  g2.addColorStop(0, pal.glowB); g2.addColorStop(1, "transparent"); ctx.fillStyle = g2; ctx.fillRect(x, y, w, h)
  ctx.restore()
  // drifting motes in the theme palette
  for (let i = 0; i < 14; i++) {
    const sp = 0.3 + (i % 4) * 0.16
    const px = x + ((i * 47.3 + _mkFrame * sp * 0.7) % (w + 20)) - 10
    const py0 = ((i * 31.1 - _mkFrame * sp * 0.6) % (h + 20)); const py = y + (py0 < 0 ? py0 + h + 20 : py0)
    const rr = 0.8 + (i % 3) * 0.8
    ctx.globalAlpha = 0.45
    ctx.fillStyle = pal.particles[i % pal.particles.length]
    ctx.beginPath(); ctx.arc(px, py, rr, 0, Math.PI * 2); ctx.fill()
  }
  ctx.globalAlpha = 1
  // a small rotating radar echo (pentagon) — the personality-screen signature, tinted to the theme
  const cx = x + w * 0.5, cy = y + h * 0.46, R = Math.min(w, h) * 0.22, rot = t * 0.5
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot)
  ctx.strokeStyle = theme.rgba(pal.accentRGB, 0.5); ctx.lineWidth = 1.4
  ctx.beginPath()
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; const r2 = R * (0.55 + 0.42 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 1.7))); const pxp = Math.cos(a) * r2, pyp = Math.sin(a) * r2; i === 0 ? ctx.moveTo(pxp, pyp) : ctx.lineTo(pxp, pyp) }
  ctx.closePath()
  ctx.fillStyle = theme.rgba(pal.accentRGB, 0.12); ctx.fill(); ctx.stroke()
  ctx.restore()
  // glossy top sheen — a soft light gradient over the upper third for a "polished glass" read
  const gloss = ctx.createLinearGradient(x, y, x, y + h * 0.5)
  gloss.addColorStop(0, "rgba(255,255,255,0.10)"); gloss.addColorStop(1, "transparent")
  ctx.fillStyle = gloss; ctx.fillRect(x, y, w, h * 0.5)
  // travelling diagonal sheen — each card sweeps on its own phase (staggered by `t`) for a lively grid
  ctx.save(); roundRect(ctx, x, y, w, h, 14); ctx.clip()
  const sx = x - w * 0.6 + (((_mkFrame * 3 + t * 40) % (w * 2.4)))
  ctx.translate(sx, y); ctx.rotate(0.35)
  const sh = ctx.createLinearGradient(-30, 0, 30, 0)
  sh.addColorStop(0, "transparent"); sh.addColorStop(0.5, "rgba(255,255,255,0.07)"); sh.addColorStop(1, "transparent")
  ctx.fillStyle = sh; ctx.fillRect(-30, -h, 60, h * 3)
  ctx.restore()
  ctx.restore()
}
export function drawThemesScreen(ctx, canvas, opts = {}) {
  _mkAdvance()
  const { width: w, height: h } = getCanvasSize(canvas)
  ctx.clearRect(0, 0, w, h)
  drawRiftAmbientBackdrop(ctx, canvas)      // the LIVE (currently-active) theme behind the picker
  drawMenuParticles(ctx, canvas)
  drawHeader(ctx, canvas, "APPEARANCE", "Choose your look — every menu recolours instantly.")

  const cards = getThemeCardRects(canvas)
  const activeKey = opts.activeKey || theme.activeThemeKey()
  const tGlobal = _mkFrame * 0.02
  cards.forEach((c) => {
    const isActive = c.key === activeKey
    const isHover  = opts.hoverIndex === c.index
    const pal = c.palette
    const pop = (isHover ? 1 : 0)
    // hover lift: scale a touch around the card centre
    ctx.save()
    if (pop) { const s = 1 + 0.03 * pop; ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.scale(s, s); ctx.translate(-(c.x + c.w / 2), -(c.y + c.h / 2)) }
    // live preview
    _drawThemeMini(ctx, c.x, c.y, c.w, c.h - 44, pal, tGlobal + c.index)
    // info strip below the preview
    const stripY = c.y + c.h - 44
    ctx.save(); roundRect(ctx, c.x, stripY, c.w, 44, 12); ctx.fillStyle = "rgba(6,10,20,0.9)"; ctx.fill(); ctx.restore()
    drawCenteredText(ctx, pal.name, c.x + 14, stripY + 17, { font: "800 16px Arial", fill: pal.text, align: "left" })
    drawCenteredText(ctx, pal.blurb, c.x + 14, stripY + 34, { font: "11px Arial", fill: pal.textDim, align: "left" })
    // accent swatch chips (accent + accent2), right side of the strip
    const chip = (cxp, col) => { ctx.save(); ctx.beginPath(); ctx.arc(cxp, stripY + 22, 8, 0, Math.PI * 2); ctx.fillStyle = col; ctx.shadowBlur = 8; ctx.shadowColor = col; ctx.fill(); ctx.restore() }
    chip(c.x + c.w - 44, pal.accent); chip(c.x + c.w - 22, pal.accent2)
    // frame: active = bright glowing accent border + ✓ badge; hover = brightened; else faint
    const pulse = 0.6 + 0.4 * Math.sin(_mkFrame * 0.12)
    ctx.save()
    roundRect(ctx, c.x, c.y, c.w, c.h, 14)
    if (isActive) { ctx.shadowBlur = 22 * pulse; ctx.shadowColor = pal.accent; ctx.strokeStyle = pal.accent; ctx.lineWidth = 3 }
    else if (isHover) { ctx.shadowBlur = 14; ctx.shadowColor = pal.accent; ctx.strokeStyle = theme.rgba(pal.accentRGB, 0.85); ctx.lineWidth = 2 }
    else { ctx.strokeStyle = theme.rgba(pal.accentRGB, 0.35); ctx.lineWidth = 1.4 }
    ctx.stroke()
    ctx.restore()
    if (isActive) {
      const bw = 92, bx = c.x + c.w / 2 - bw / 2, by = c.y + 12
      ctx.save(); roundRect(ctx, bx, by, bw, 26, 13); ctx.fillStyle = pal.accent; ctx.shadowBlur = 12 * pulse; ctx.shadowColor = pal.accent; ctx.fill(); ctx.restore()
      drawCenteredText(ctx, "✓ ACTIVE", c.x + c.w / 2, by + 17, { font: "800 13px Arial", fill: "#0a0a12" })
    }
    ctx.restore()
  })

  drawMkButton(ctx, getThemesBackButton(canvas), { label: "BACK", active: opts.backHover, id: "themesback", cut: 12 })
  drawFooterHint(ctx, canvas, "Click a theme to apply it — your choice is saved on this device")
}

// ═════════════════════════════════════════════════════════════════════════
// CHARACTER ACADEMY — additive. A scrollable character GRID (search + universe filter + progress ring) and a
// per-character LESSON page (grouped moves, each with SHOW ME / TRY IT / FREE PRACTICE). Canvas-drawn (list + detail
// layout). game.js owns the state + the match drill; these functions are pure renderers + layout.
// ═════════════════════════════════════════════════════════════════════════
function _progressRing(ctx, cx, cy, r, frac, accent) {
  ctx.save()
  ctx.lineWidth = 3
  ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke()
  if (frac > 0) {
    ctx.strokeStyle = accent || "#7dd3fc"; ctx.shadowBlur = 8; ctx.shadowColor = accent || "#7dd3fc"
    ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, frac)); ctx.stroke()
  }
  ctx.restore()
}
export function getAcademyBackButton(canvas) {
  const { width: w, height: h } = getCanvasSize(canvas)
  return { id: "back", x: 40, y: h - 60, w: 190, h: 42 }
}
// CONTROLS LAB link (bottom-right of the Academy GRID screen) — opens controls.html.
export function getAcademyLabButton(canvas) {
  const { width: w, height: h } = getCanvasSize(canvas)
  return { id: "controlsLab", x: w - 40 - 250, y: h - 60, w: 250, h: 42 }
}
// "WATCH BRUTALITIES" button (bottom-right of the char screen) — opens the deterministic gallery reel.
export function getAcademyWatchBrutButton(canvas) {
  const { width: w, height: h } = getCanvasSize(canvas)
  return { id: "watchbrut", x: w - 40 - 250, y: h - 60, w: 250, h: 42 }
}
// GRID layout: returns the search box rect, universe filter chip rects, and the character card rects.
export function academyGridLayout(canvas, roster = [], scroll = 0, filters = []) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const searchRect = { x: 40, y: 96, w: Math.min(360, w * 0.4), h: 34 }
  const filterRects = []
  let fx = searchRect.x + searchRect.w + 18
  for (const f of filters) { const cw = Math.max(54, ctxMeasureApprox(f) + 24); filterRects.push({ id: f, x: fx, y: 98, w: cw, h: 30 }); fx += cw + 8 }
  const gridX = 40, gridY = 150, gridW = w - 80, gridH = h - gridY - 74
  const cardW = 168, cardH = 64, gap = 14
  const cols = Math.max(1, Math.floor((gridW + gap) / (cardW + gap)))
  const cards = []
  roster.forEach((c, i) => {
    const col = i % cols, row = Math.floor(i / cols)
    cards.push({ key: c.key, char: c, x: gridX + col * (cardW + gap), y: gridY + row * (cardH + gap) - scroll, w: cardW, h: cardH })
  })
  const rowsN = Math.ceil(roster.length / cols)
  const contentH = rowsN * (cardH + gap)
  return { searchRect, filterRects, cards, gridX, gridY, gridW, gridH, contentH, cols }
}
function ctxMeasureApprox(s) { return String(s).length * 7 }   // cheap width estimate for chip sizing (no ctx yet)
export function drawAcademyGridScreen(ctx, canvas, opts = {}) {
  _mkAdvance()
  const { width: w, height: h } = getCanvasSize(canvas)
  const roster = opts.roster || []
  ctx.clearRect(0, 0, w, h)
  drawRiftAmbientBackdrop(ctx, canvas, { top: "#0a0718", bottom: "#140d24" })
  drawMenuParticles(ctx, canvas)
  drawHeader(ctx, canvas, "CHARACTER ACADEMY", "Pick a fighter — learn every move with a demo and a hands-on drill")
  const L = academyGridLayout(canvas, roster, opts.scroll || 0, opts.filters || [])

  // Search box
  const sr = L.searchRect
  _bevelPath(ctx, sr.x, sr.y, sr.w, sr.h, 8); ctx.fillStyle = "rgba(10,12,26,0.7)"; ctx.fill()
  ctx.strokeStyle = opts.searchFocus ? "rgba(140,200,255,0.8)" : "rgba(140,200,255,0.3)"; ctx.lineWidth = 1.2; ctx.stroke()
  const q = opts.search || ""
  drawCenteredText(ctx, q ? q + (opts.searchFocus && (Math.floor(_mkFrame / 30) % 2) ? "|" : "") : "Search fighters…", sr.x + 12, sr.y + sr.h / 2, { font: q ? "600 15px Arial" : "italic 14px Arial", fill: q ? "#eaf2ff" : "rgba(170,190,220,0.5)", align: "left" })

  // Universe filter chips
  for (const chip of L.filterRects) {
    const on = chip.id === (opts.universe || "All")
    _bevelPath(ctx, chip.x, chip.y, chip.w, chip.h, 7); ctx.fillStyle = on ? "rgba(120,200,255,0.24)" : "rgba(20,24,40,0.55)"; ctx.fill()
    ctx.strokeStyle = on ? "rgba(120,200,255,0.8)" : "rgba(120,140,180,0.3)"; ctx.lineWidth = 1; ctx.stroke()
    drawCenteredText(ctx, chip.id, chip.x + chip.w / 2, chip.y + chip.h / 2, { font: on ? "800 12px Arial" : "600 12px Arial", fill: on ? "#ffffff" : "rgba(200,214,240,0.75)" })
  }

  // Card grid (clipped + scrolled)
  ctx.save()
  _bevelPath(ctx, L.gridX - 6, L.gridY - 6, L.gridW + 12, L.gridH + 12, 10); ctx.clip()
  for (const card of L.cards) {
    if (card.y + card.h < L.gridY - 10 || card.y > L.gridY + L.gridH + 10) continue
    const sel = card.key === opts.hoverKey
    const accent = card.char.accent || "#6aa8e0"
    _bevelPath(ctx, card.x, card.y, card.w, card.h, 9)
    ctx.fillStyle = sel ? _withAlpha(accent, 0.3) : "rgba(14,18,34,0.7)"; ctx.fill()
    ctx.strokeStyle = _withAlpha(accent, sel ? 0.9 : 0.45); ctx.lineWidth = sel ? 1.6 : 1; ctx.stroke()
    drawCenteredText(ctx, card.char.name, card.x + 14, card.y + 26, { font: "800 15px Arial", fill: "#f1f5f9", align: "left", maxWidth: card.w - 60 })
    drawCenteredText(ctx, card.char.universeLabel || "", card.x + 14, card.y + 46, { font: "600 11px Arial", fill: _withAlpha(accent, 0.9), align: "left" })
    // progress ring
    const pr = opts.progressFor ? opts.progressFor(card.key) : { done: 0, total: 0 }
    const frac = pr.total ? pr.done / pr.total : 0
    _progressRing(ctx, card.x + card.w - 26, card.y + card.h / 2, 15, frac, accent)
    drawCenteredText(ctx, `${pr.done}/${pr.total}`, card.x + card.w - 26, card.y + card.h / 2, { font: "700 9px Arial", fill: frac >= 1 ? "#9effc0" : "rgba(220,230,248,0.85)" })
  }
  ctx.restore()
  if (!roster.length) drawCenteredText(ctx, "No fighters match your search.", w / 2, L.gridY + 60, { font: "700 16px Arial", fill: "rgba(200,214,240,0.6)" })
  if (L.contentH > L.gridH) drawCenteredText(ctx, "scroll ↕", w / 2, L.gridY + L.gridH + 14, { font: "11px Arial", fill: "rgba(150,180,220,0.5)" })

  drawMkButton(ctx, getAcademyBackButton(canvas), { label: "BACK", active: opts.backHover, id: "acadback", cut: 10 })
  drawMkButton(ctx, getAcademyLabButton(canvas), { label: "CONTROLS LAB ▸", active: false, id: "acadlab", cut: 10 })
  drawFooterHint(ctx, canvas, "Click a fighter to open their lessons  ·  type to search  ·  Esc to exit")
}

// CHARACTER page layout: section headers + lesson rows; each lesson row carries SHOW / TRY / FREE button rects.
export function academyCharLayout(canvas, groups = [], scroll = 0) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const listX = 40, listY = 150, listW = w - 80, listH = h - listY - 74
  const rows = []
  let cy = listY - scroll
  const rowH = 52, btnW = 92, btnH = 30
  for (const g of groups) {
    rows.push({ type: "header", label: g.section, x: listX, y: cy, w: listW, h: 26 }); cy += 30
    for (const l of g.lessons) {
      if (l.cat === "brutality") {   // a single WATCH button (opens the gallery reel at this finisher)
        const ww = 140, wx = listX + listW - ww - 12
        rows.push({ type: "row", lesson: l, x: listX, y: cy, w: listW, h: rowH, brutality: true,
          watchRect: { id: "watch", x: wx, y: cy + (rowH - btnH) / 2, w: ww, h: btnH } })
        cy += rowH + 6; continue
      }
      const bx = listX + listW - (btnW * 3 + 24)
      const row = { type: "row", lesson: l, x: listX, y: cy, w: listW, h: rowH,
        showRect: l.cat === "passive" ? null : { id: "show", x: bx, y: cy + (rowH - btnH) / 2, w: btnW, h: btnH },
        tryRect:  l.cat === "passive" ? null : { id: "try",  x: bx + btnW + 12, y: cy + (rowH - btnH) / 2, w: btnW, h: btnH },
        freeRect: { id: "free", x: bx + (btnW + 12) * 2, y: cy + (rowH - btnH) / 2, w: btnW, h: btnH } }
      rows.push(row); cy += rowH + 6
    }
    cy += 10
  }
  const contentH = (cy + scroll) - listY
  return { rows, listX, listY, listW, listH, contentH }
}
export function drawAcademyCharScreen(ctx, canvas, opts = {}) {
  _mkAdvance()
  const { width: w, height: h } = getCanvasSize(canvas)
  const groups = opts.groups || []
  const accent = opts.accent || "#6aa8e0"
  ctx.clearRect(0, 0, w, h)
  drawRiftAmbientBackdrop(ctx, canvas, { top: "#0a0718", bottom: "#140d24" })
  drawMenuParticles(ctx, canvas)
  drawHeader(ctx, canvas, (opts.charName || "FIGHTER").toUpperCase(), opts.summary || "Pick a move — SHOW ME to watch it, TRY IT to do it")
  const L = academyCharLayout(canvas, groups, opts.scroll || 0)
  const device = opts.device || "keyboard"

  ctx.save()
  _bevelPath(ctx, L.listX - 6, L.listY - 6, L.listW + 12, L.listH + 12, 10); ctx.fillStyle = "rgba(8,10,22,0.55)"; ctx.fill(); ctx.clip()
  for (const r of L.rows) {
    if (r.y + r.h < L.listY - 10 || r.y > L.listY + L.listH + 10) continue
    if (r.type === "header") {
      drawCenteredText(ctx, r.label.toUpperCase(), r.x + 6, r.y + 15, { font: "800 13px Arial", fill: _withAlpha(accent, 0.95), align: "left" })
      ctx.strokeStyle = _withAlpha(accent, 0.25); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(r.x + 6, r.y + 24); ctx.lineTo(r.x + r.w - 6, r.y + 24); ctx.stroke()
      continue
    }
    const l = r.lesson, done = (!r.brutality && opts.isDone) ? opts.isDone(l.id) : false
    if (r.brutality) {   // a finisher entry — ☠ styling + a single WATCH button
      _bevelPath(ctx, r.x, r.y, r.w, r.h, 8); ctx.fillStyle = "rgba(40,14,20,0.6)"; ctx.fill(); ctx.strokeStyle = "rgba(255,90,90,0.4)"; ctx.lineWidth = 1; ctx.stroke()
      drawCenteredText(ctx, "☠", r.x + 16, r.y + r.h / 2, { font: "800 18px Arial", fill: "#ff6a6a" })
      drawCenteredText(ctx, l.name, r.x + 34, r.y + 18, { font: "900 15px Arial", fill: "#ffd7d7", align: "left", maxWidth: r.w * 0.6 })
      drawCenteredText(ctx, l.desc || "", r.x + 34, r.y + 37, { font: "700 12px Arial", fill: "rgba(255,170,170,0.8)", align: "left", maxWidth: r.w * 0.6 })
      if (r.watchRect) drawMkButton(ctx, r.watchRect, { label: "▶ WATCH", active: false, id: "w" + l.id, cut: 7, small: true })
      continue
    }
    _bevelPath(ctx, r.x, r.y, r.w, r.h, 8); ctx.fillStyle = done ? "rgba(40,90,60,0.35)" : "rgba(16,20,36,0.6)"; ctx.fill()
    if (done) { ctx.strokeStyle = "rgba(120,255,170,0.5)"; ctx.lineWidth = 1; ctx.stroke(); drawCenteredText(ctx, "✓", r.x + 16, r.y + r.h / 2, { font: "800 18px Arial", fill: "#9effc0" }) }
    drawCenteredText(ctx, l.name, r.x + 34, r.y + 18, { font: "800 15px Arial", fill: "#f1f5f9", align: "left", maxWidth: r.w * 0.44 })
    drawCenteredText(ctx, opts.inputLabel ? opts.inputLabel(l) : l.input, r.x + 34, r.y + 37, { font: "700 12px Arial", fill: _withAlpha(accent, 0.95), align: "left" })
    ctx.save(); ctx.font = "12px Arial"
    const dl = _wrapText(ctx, l.desc || "", r.w * 0.44)[0] || ""
    drawCenteredText(ctx, dl, r.x + 34 + r.w * 0.46, r.y + r.h / 2, { font: "12px Arial", fill: "rgba(200,214,240,0.72)", align: "left", maxWidth: r.w * 0.2 }); ctx.restore()
    if (r.showRect) drawMkButton(ctx, r.showRect, { label: "SHOW ME", active: false, id: "s" + l.id, cut: 7, small: true })
    if (r.tryRect)  drawMkButton(ctx, r.tryRect,  { label: "TRY IT",  active: false, id: "t" + l.id, cut: 7, small: true })
    if (r.freeRect) drawMkButton(ctx, r.freeRect, { label: "PRACTICE", active: false, id: "f" + l.id, cut: 7, small: true })
  }
  ctx.restore()
  if (L.contentH > L.listH) drawCenteredText(ctx, "scroll ↕", w / 2, L.listY + L.listH + 14, { font: "11px Arial", fill: "rgba(150,180,220,0.5)" })
  drawMkButton(ctx, getAcademyBackButton(canvas), { label: "BACK", active: opts.backHover, id: "acadcharback", cut: 10 })
  if (opts.canPreviewBrut) drawMkButton(ctx, getAcademyWatchBrutButton(canvas), { label: "☠ WATCH BRUTALITIES", active: opts.watchBrutHover, id: "acadwatchbrut", cut: 10 })
  const brut = opts.canPreviewBrut ? "  ·  B = WATCH BRUTALITIES" : ""
  drawFooterHint(ctx, canvas, `Device: ${device}  ·  SHOW ME = watch · TRY IT = do it · PRACTICE = free training${brut}  ·  Esc to go back`)
}

// DRILL overlay — drawn over the live Academy match (SHOW ME / TRY IT). info = { mode, moveName, inputLabel,
// inputs (live pressed list), state ("arm"|"pass"|"fail"), flash, hint, demoSpeed }.
export function drawAcademyDrillOverlay(ctx, canvas, info = {}) {
  const { width: w, height: h } = getCanvasSize(canvas)
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0)
  // top banner
  const bw = Math.min(680, w - 40), bx = (w - bw) / 2, by = 16
  _bevelPath(ctx, bx, by, bw, 62, 12); ctx.fillStyle = "rgba(8,10,22,0.82)"; ctx.fill()
  ctx.strokeStyle = "rgba(120,200,255,0.4)"; ctx.lineWidth = 1.4; ctx.stroke()
  const tag = info.mode === "showme" ? "SHOW ME" : "TRY IT"
  const header = info.stepLabel ? `${tag}  ·  ${info.parentName || ""}  ·  ${info.stepLabel}` : tag
  drawCenteredText(ctx, header, bx + 16, by + 20, { font: "800 13px Arial", fill: "#7dd3fc", align: "left" })
  drawCenteredText(ctx, info.moveName || "", bx + 16, by + 42, { font: "900 20px Arial", fill: "#ffffff", align: "left", maxWidth: bw * 0.6 })
  drawCenteredText(ctx, info.inputLabel || "", bx + bw - 16, by + 31, { font: "800 18px Arial", fill: "#ffe08a", align: "right" })
  // live input strip
  if (info.inputs) drawCenteredText(ctx, "Inputs: " + (info.inputs || "—"), w / 2, by + 78, { font: "700 13px Arial", fill: "rgba(180,220,255,0.9)" })
  // SHOW ME speed note
  if (info.mode === "showme" && info.demoSpeed && info.demoSpeed < 1) drawCenteredText(ctx, "½ speed", bx + bw / 2, by + 20, { font: "800 11px Arial", fill: "rgba(255,220,140,0.9)" })
  // multi-step: a step cleared → advancing
  if (info.state === "stepdone") {
    ctx.globalAlpha = Math.min(1, (info.flash || 0) / 24)
    drawCenteredText(ctx, "✓ step done — next…", w / 2, h * 0.42, { font: "900 34px Arial", fill: "#9effc0", shadowBlur: 16, shadowColor: "#2fff88" })
    ctx.globalAlpha = 1
  }
  // result flash
  if (info.state === "pass") {
    ctx.globalAlpha = Math.min(1, (info.flash || 0) / 20)
    drawCenteredText(ctx, "NICE!", w / 2, h * 0.42, { font: "900 56px Arial", fill: "#9effc0", shadowBlur: 24, shadowColor: "#2fff88" })
    drawCenteredText(ctx, "✓", w / 2, h * 0.42 - 70, { font: "900 44px Arial", fill: "#9effc0" })
    ctx.globalAlpha = 1
  }
  if (info.hint) {
    const hw = Math.min(620, w - 60), hx = (w - hw) / 2, hy = h - 96
    _bevelPath(ctx, hx, hy, hw, 40, 9); ctx.fillStyle = "rgba(60,40,10,0.85)"; ctx.fill(); ctx.strokeStyle = "rgba(255,200,90,0.6)"; ctx.lineWidth = 1; ctx.stroke()
    drawCenteredText(ctx, "💡 " + info.hint, w / 2, hy + 20, { font: "700 13px Arial", fill: "#ffe8b0" })
  }
  const foot = info.mode === "showme" ? "Esc: back   ·   watch the inputs" : "Esc: back   ·   do the move   ·   it retries automatically"
  drawCenteredText(ctx, info.brutHint ? foot + "   ·   " + info.brutHint : foot, w / 2, h - 30, { font: "600 12px Arial", fill: "rgba(200,214,240,0.7)" })
  // which finisher the preview is playing (B)
  if (info.brutName) drawCenteredText(ctx, "☠ " + info.brutName, w / 2, by + 100, { font: "900 16px Arial", fill: "rgba(255,120,120,0.95)", shadowBlur: 10, shadowColor: "#5a0000" })
  ctx.restore()
}

// BRUTALITY GALLERY overlay — the clean "recordings" chrome while the reel auto-plays (no training HUD).
// info = { name, index, total, charName }. name is null during the brief gap between clips.
export function drawBrutalityReelOverlay(ctx, canvas, info = {}) {
  const { width: w, height: h } = getCanvasSize(canvas)
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0)
  // top title chip
  const label = `${(info.charName || "").toUpperCase()}  ·  BRUTALITY ${info.index || 1}/${info.total || 1}`
  drawCenteredText(ctx, label, w / 2, 26, { font: "800 13px Arial", fill: "rgba(170,200,255,0.85)" })
  // the finisher's name (big), once the clip is actually playing
  if (info.name) drawCenteredText(ctx, info.name, w / 2, 52, { font: "900 26px Arial", fill: "#ff5a5a", shadowBlur: 14, shadowColor: "#5a0000" })
  // controls footer
  drawCenteredText(ctx, "◀ / ▶  prev · next      Esc  back", w / 2, h - 26, { font: "700 13px Arial", fill: "rgba(210,222,245,0.8)" })
  ctx.restore()
}

// ═════════════════════════════════════════════════════════════════════════
// TUTORIAL / HOW TO PLAY
// Key LABELS are derived from the live control map passed in (controls) so the
// page stays in sync with whatever bindings the engine actually uses — nothing
// is hardcoded as a separate string. The prose explains how the engine truly
// behaves (combined inputs like up+attack, hold-down to block, parry on heavy).
// ═════════════════════════════════════════════════════════════════════════

// Pretty-print a raw key binding ("arrowup", "shift", "j") for display.
function prettyKey(k) {
  if (k == null) return "—"
  const map = {
    arrowup: "↑", arrowdown: "↓", arrowleft: "←", arrowright: "→",
    " ": "Space", shift: "Shift", control: "Ctrl", escape: "Esc", enter: "Enter"
  }
  const s = String(k).toLowerCase()
  if (map[s]) return map[s]
  return s.length === 1 ? s.toUpperCase() : s.charAt(0).toUpperCase() + s.slice(1)
}
// Combine two bindings into "A + B".
function comboKeys(a, b) { return `${prettyKey(a)} + ${prettyKey(b)}` }

// Build the page list. c = live controls map (P1_CONTROLS). Each "row" is
// [actionLabel, keyLabel, description]. keyLabel is always derived from c.
function buildTutorialPages(c = {}) {
  return [
    {
      title: "MOVEMENT", accent: "#7fd3ff",
      blurb: "Stay mobile — spacing wins fights. Dash to close gaps or bait attacks.",
      rows: [
        ["Move left / right", `${prettyKey(c.left)} / ${prettyKey(c.right)}`, "Walk and control spacing."],
        ["Jump",              prettyKey(c.jump),  "Tap to leap; some fighters can double-jump."],
        ["Crouch",            prettyKey(c.down),  "Lowers your profile — also the guard input (see Defense)."],
        ["Dash",              "double-tap " + prettyKey(c.left) + "/" + prettyKey(c.right),  "Toward the foe = forward dash; away = backdash retreat. Some characters teleport on a toward double-tap."]
      ]
    },
    {
      title: "ATTACKS", accent: "#ffd27f",
      blurb: "Normals are direction-sensitive: the same buttons do different moves on the ground, in the air, or with up/down held.",
      rows: [
        ["Light attack", prettyKey(c.light), "Fast poke. Chains into combos."],
        ["Heavy attack", prettyKey(c.heavy), "Slower, bigger damage and knockback."],
        ["Up attack (launcher)", comboKeys(c.up, c.light), "Hold Up + an attack to pop the enemy airborne."],
        ["Air attack",   `${prettyKey(c.light)} (airborne)`, "Press Light while jumping to juggle."],
        ["Down-air spike", `${prettyKey(c.heavy)} (airborne)`, "Press Heavy in the air to slam them down."],
        ["Grab / throw", comboKeys(c.down, c.light), "Beats blocking. Hold Down + Light up close."]
      ]
    },
    {
      title: "DEFENSE", accent: "#86efac",
      blurb: "You can't act out of hitstun, so blocking, parries, and the combo breaker are how you survive pressure.",
      rows: [
        ["Block", `Hold ${prettyKey(c.block)}`, "Hold the dedicated guard button to block. Blocking bleeds small CHIP damage but stops the combo."],
        ["Parry", `${prettyKey(c.heavy)} (timed)`, "Tap Heavy just as an attack STARTS up to deflect it and stagger the attacker."],
        ["Tech roll", `${prettyKey(c.left)} / ${prettyKey(c.right)} on knockdown`, "Hold a direction as you land to roll and recover safely."],
        ["Combo breaker", comboKeys(c.block, c.special), "Stuck in a combo? While in hitstun on a 3+ hit combo, press Block + Special to BURST OUT — you get i-frames and knock the attacker away. Watch for the flashing ⛓ BREAK! prompt by your health bar — it only shows when you can actually afford it."],
        ["BREAK stock", "2 per round", "Each breaker spends one BREAK pip (under your health bar) plus meter — or a short cooldown for meterless fighters. Use it to escape the nastiest strings, not every hit."]
      ]
    },
    {
      title: "METER & SPECIALS", accent: "#c4b5fd",
      blurb: "Specials and Ultimates spend your energy meter (it also regenerates slowly). Bigger moves cost more.",
      rows: [
        ["Special", prettyKey(c.special),   "Signature move — costs energy. Some are projectiles."],
        ["Ultimate", prettyKey(c.ultimate), "Highest-cost finisher. Save meter for it."],
        ["Charge energy", `Hold ${prettyKey(c.charge)}`, "Stand and build meter (leaves you open)."],
        ["Transform", prettyKey(c.transform), "Enter a stronger form (e.g. Super Saiyan) — boosts damage."]
      ]
    },
    {
      title: "COMBOS & GIMMICKS", accent: "#ff9fc4",
      blurb: "Launch, jump, juggle: Up-attack → jump → air attacks → down-air spike is the core combo. Each fighter also has a unique system.",
      rows: [
        ["Combo scaling", "—", "Each hit in a combo does a little less — open with your heavy hitters."],
        ["Gojo: Infinity", prettyKey(c.toggle), "Toggle a field that slows anything approaching you."],
        ["Ben 10: Omnitrix", `${prettyKey(c.charge)} + ${prettyKey(c.down)}/${prettyKey(c.left)}/${prettyKey(c.right)}`, "Transform straight to a loadout slot's alien (Charge + that slot's direction) — deliberate, no cycling."],
        ["Domain Expansion", "—", "Some fighters can activate a damage-boosting domain — watch the meter bar."]
      ]
    }
  ]
}

let _tutorialPageCache = null
let _tutorialCacheKey  = null
function getTutorialPages(controls) {
  // Re-derive only if the bindings object identity changes (cheap & in-sync).
  if (controls !== _tutorialCacheKey) {
    _tutorialPageCache = buildTutorialPages(controls)
    _tutorialCacheKey  = controls
  }
  return _tutorialPageCache
}

export function getTutorialPageCount(controls) {
  return getTutorialPages(controls).length
}

export function getTutorialButtons(canvas) {
  const { width: w, height: h } = getCanvasSize(canvas)
  return [
    { id: "prev", label: "‹ BACK",  x: 24,             y: h - 70, w: 150, h: 48 },
    { id: "next", label: "NEXT ›",  x: w - 24 - 150,   y: h - 70, w: 150, h: 48 },
    { id: "menu", label: "MAIN MENU", x: w / 2 - 90,   y: h - 70, w: 180, h: 48 }
  ]
}

// opts = { page, controls, mouse }
export function drawTutorialScreen(ctx, canvas, opts = {}) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const pages = getTutorialPages(opts.controls)
  const page  = clamp(opts.page || 0, 0, pages.length - 1)
  const P     = pages[page]

  _mkAdvance()
  ctx.clearRect(0, 0, w, h)
  drawMkAmbientBackdrop(ctx, canvas, { top: "#0a1020", bottom: "#1a1530" })
  drawHeader(ctx, canvas, "HOW TO PLAY", `${P.title}   —   page ${page + 1} of ${pages.length}`)

  // Progression bar — angular segments; the CURRENT step is bright + accent-glowing, others dimmed.
  const segW = 34, segH = 6, segGap = 8, segY = 134
  const segX0 = w / 2 - (pages.length * (segW + segGap) - segGap) / 2
  for (let i = 0; i < pages.length; i++) {
    const sx = segX0 + i * (segW + segGap)
    const cur = i === page, done = i < page
    _bevelPath(ctx, sx, segY, segW, segH, 2)
    if (cur) { ctx.save(); ctx.shadowBlur = 12; ctx.shadowColor = P.accent; ctx.fillStyle = P.accent; ctx.fill(); ctx.restore() }
    else { ctx.fillStyle = done ? _withAlpha(P.accent, 0.5) : "rgba(255,255,255,0.14)"; ctx.fill() }
  }

  // Content panel — angular metallic, edge keyed to the page accent.
  const panelX = clamp(w * 0.5 - 430, 40, w)
  const panelW = Math.min(860, w - panelX * 2)
  const panelY = 168
  const panelH = h - panelY - 100
  _metalPanel(ctx, panelX, panelY, panelW, panelH, P.accent, 16, 0.25)

  const pad = 28
  let cy = panelY + 34
  drawCenteredText(ctx, P.title, panelX + pad, cy, { font: "800 24px Arial", fill: P.accent, align: "left", baseline: "middle" })
  cy += 30
  cy = wrapText(ctx, P.blurb, panelX + pad, cy, panelW - pad * 2, 20, { font: "15px Arial", fill: "rgba(220,230,255,0.82)" })
  cy += 14

  // Rows: action | KEY chip | description
  const keyColX = panelX + pad + 230
  const descX   = keyColX + 150
  for (const [action, keyLabel, desc] of P.rows) {
    ctx.save(); ctx.textBaseline = "middle"
    ctx.textAlign = "left"; ctx.font = "700 15px Arial"; ctx.fillStyle = "#ffffff"
    ctx.fillText(action, panelX + pad, cy)
    // key chip — angular beveled
    ctx.font = "700 14px Arial"
    const chipW = Math.max(46, ctx.measureText(keyLabel).width + 22)
    _bevelPath(ctx, keyColX, cy - 14, chipW, 28, 7); ctx.fillStyle = _withAlpha(P.accent, 0.16); ctx.fill()
    _bevelPath(ctx, keyColX, cy - 14, chipW, 28, 7); ctx.strokeStyle = P.accent; ctx.lineWidth = 1.5; ctx.stroke()
    ctx.fillStyle = "#eaf1ff"; ctx.textAlign = "center"
    ctx.fillText(keyLabel, keyColX + chipW / 2, cy)
    ctx.restore()
    cy = wrapText(ctx, desc, descX, cy, panelX + panelW - pad - descX, 18, { font: "14px Arial", fill: "rgba(220,230,255,0.75)" })
    cy += 12
  }

  // Nav buttons (hover highlight via mouse)
  const m = opts.mouse
  for (const b of getTutorialButtons(canvas)) {
    const active = m ? _inRect(m.x, m.y, b) : false
    drawMkButton(ctx, b, { label: b.label, active, accent: P.accent, id: `tut:${b.id}`, cut: 12 })
  }
  drawFooterHint(ctx, canvas, "← / → to flip pages • Esc returns to the menu")
}

// ═════════════════════════════════════════════════════════════════════════
// ACCOUNT SCREEN (front-end stub — see account.js)
// opts = { account, draftName, message, accounts, mouse, caretOn }
// ═════════════════════════════════════════════════════════════════════════
export function getAccountButtons(canvas) {
  const { width: w, height: h } = getCanvasSize(canvas)
  const cx = w / 2
  return [
    { id: "generate", label: "GENERATE ACCOUNT", x: cx - 170, y: 360, w: 340, h: 56 },
    { id: "new",      label: "NEW / SWITCH",      x: cx - 170, y: 430, w: 160, h: 48 },
    { id: "menu",     label: "MAIN MENU",         x: cx + 10,  y: 430, w: 160, h: 48 }
  ]
}

export function drawAccountScreen(ctx, canvas, opts = {}) {
  _mkAdvance()
  const { width: w, height: h } = getCanvasSize(canvas)
  const cx = w / 2
  ctx.clearRect(0, 0, w, h)
  drawMkAmbientBackdrop(ctx, canvas, { top: "#08111f", bottom: "#101a33" })
  drawHeader(ctx, canvas, "ACCOUNT", "Local profile (no server yet — saved in memory only)")

  // Current account banner (angular metallic; green edge when logged in)
  const acc = opts.account
  const bannerW = 520, bannerX = cx - bannerW / 2, bannerY = 150
  _metalPanel(ctx, bannerX, bannerY, bannerW, 70, acc ? "#86efac" : _MK_ACCENT, 12, 0)
  if (acc) {
    drawCenteredText(ctx, `Logged in as ${acc.username}`, bannerX + 20, bannerY + 28, { font: "800 20px Arial", fill: "#bbf7d0", align: "left", baseline: "middle" })
    drawCenteredText(ctx, `id: ${acc.accountId}`, bannerX + 20, bannerY + 50, { font: "12px Arial", fill: "rgba(220,230,255,0.6)", align: "left", baseline: "middle" })
  } else {
    drawCenteredText(ctx, "No account yet — type a username and generate one.", cx, bannerY + 35, { font: "16px Arial", fill: "rgba(220,230,255,0.75)" })
  }

  // Username entry field
  const fieldW = 340, fieldX = cx - fieldW / 2, fieldY = 270, fieldH = 56
  drawCenteredText(ctx, "USERNAME", fieldX, fieldY - 14, { font: "700 13px Arial", fill: "#8fb3ff", align: "left", baseline: "middle" })
  drawPanel(ctx, fieldX, fieldY, fieldW, fieldH, { fill: "rgba(255,255,255,0.06)", stroke: _MK_ACCENT, lineWidth: 2, bevel: true, bevelCut: 10 })
  const draft = String(opts.draftName || "")
  const caret = opts.caretOn ? "|" : ""
  ctx.save(); ctx.textBaseline = "middle"; ctx.textAlign = "left"
  ctx.font = "700 22px Arial"
  ctx.fillStyle = draft ? "#ffffff" : "rgba(220,230,255,0.4)"
  ctx.fillText(draft ? draft + caret : "enter name…" , fieldX + 16, fieldY + fieldH / 2)
  ctx.restore()

  // Buttons
  const m = opts.mouse
  for (const b of getAccountButtons(canvas)) {
    const active = m ? _inRect(m.x, m.y, b) : false
    drawMkButton(ctx, b, { label: b.label, active, accent: b.id === "generate" ? "#86efac" : _MK_ACCENT, cut: 12 })
  }

  // Message / saved-accounts count
  if (opts.message) {
    drawCenteredText(ctx, opts.message, cx, 510, { font: "15px Arial", fill: "#ffd27f" })
  }
  const count = normalizeToArray(opts.accounts).length
  if (count > 0) drawFooterHint(ctx, canvas, `${count} local account${count === 1 ? "" : "s"} this session • type to edit name • Enter to generate`)
  else           drawFooterHint(ctx, canvas, "Type a username • Enter to generate • Esc to go back")
}
