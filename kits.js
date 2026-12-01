import { AX_COST, AX_GOD, AX_REWIND, AX_PERSONAS } from './alienx.js'   // Alien X Move List / Controls Lab rows (alienXKitRows)
import { JB } from './jesusBrawler.js'   // Jesus Divine Brawler Lab rows (jesusBrawlerRows)
import { SAMURAI_ID, SAMURAI_NAMES, SAMURAI_FORMS, SAMURAI_ELEMENTS, SAMURAI_ZORDS, SAMURAI_ZORD_COST } from './samuraiData.js'
import { KRYBOT_KIT } from './krybotKit.js'
import { SPD_BLUE_KIT } from './spdBlueKit.js'
import { SPD_GREEN_KIT } from './spdGreenKit.js'
import { DASH_PARR_KIT } from './dashParrKit.js'
import { SPD_PINK_KIT } from './spdPinkKit.js'
import { MMPR_PINK_KIT } from './mmprPinkKit.js'   // Pink Ranger (mmpr_pink) Move List
import { MMPR_BLACK_KIT } from './mmprBlackKit.js'   // Black Ranger (mmpr_black) Move List
import { GREEN_RANGER_KIT } from './greenRangerKit.js'   // Green Ranger (green_ranger) Move List
import { MMPR_WHITE_KIT } from './mmprWhiteKit.js'   // White Ranger (mmpr_white) Move List
import { SPD_YELLOW_KIT } from './spdYellowKit.js'   // S.P.D. Yellow (spd_yellow) Move List
import { NS_RED_KIT, NS_YELLOW_KIT } from './nsKit.js'   // MSV1 Ninja Storm move lists
import { NS_CGPT_KIT } from './nsCgptKit.js'   // NS CGPT move list
import { NS_DUO_KIT } from './nsKit.js'   // MSV1-MERGE Shane & Dustin move list (active form + TAB toggle)
import { TRIO_KIT } from './nsTrioKit.js'   // NS TRIO Tori / Blake / Cam move list
import { DINO_KIT } from './dinoKit.js'   // MSV1-DINO Dino Thunder Rangers move list
import { NINJA_STORM_KIT } from './ninjaStormKit.js'   // MSv2 Ninja Storm Rangers move list
import { GOJO_SHINJUKU_KIT } from './gojoShinjukuKit.js'   // MSV1-GOJO Satoru Gojo (Shinjuku Arc) move list
import { SUKUNA_SHINJUKU_KIT } from './sukunaShinjukuKit.js'   // MSV1-SUKUNA Ryomen Sukuna (Shinjuku Arc) move list
import { INVINCIBLE_KIT } from './invincibleKit.js'   // MSV1-INVINCIBLE Invincible (Mark Grayson) move list
import { OMNIMAN_VILTRUM_KIT } from './omnimanViltrumKit.js'   // MSV1-OMNIMAN Omni-Man (Viltrumite) move list
import { CYBORG_KIT } from './cyborgKit.js'   // Cyborg (cyborg) Move List
import { BEAST_BOY_KIT } from './beastBoyKit.js'   // Beast Boy (beast_boy) Move List
import { RAVEN_KIT } from './ravenKit.js'   // Raven (raven) Move List
import { STARFIRE_KIT } from './starfireKit.js'   // Starfire (starfire) Move List
import { ROBIN_KIT } from './robinKit.js'   // Robin (robin) Move List
import { MEGUMI_KIT } from './megumiKit.js'   // Megumi Fushiguro (megumi_fushiguro) Move List
import { HIGURUMA_KIT } from './higurumaKit.js'   // Higuruma (higuruma) Move List
import { SYNDROME_KIT } from './syndromeKit.js'   // Syndrome (syndrome) Move List
import { DSEYL_KIT } from './dseylKit.js'   // Dseyl (dseyl) Move List
import { FROZONE_KIT } from './frozoneKit.js'   // Frozone (frozone) Move List
import { ENOCH_KIT } from './enochKit.js'   // Enoch (enoch) Move List
import { MR_KIT } from './mrIncredibleKit.js'
import { BATMAN_KIT } from './batmanKit.js'   // Batman (batman, rebuilt) Move List
import { VIOLET_KIT } from './violetKit.js'   // Violet Parr (violet) Move List
import { ELASTIGIRL_KIT } from './elastigirlKit.js'   // Elastigirl (elastigirl) Move List
// kits.js
// ─────────────────────────────────────────────────────────────────
// MOVE LIST / KIT PROFILES — human-readable per-character data shown on the
// in-game MOVE LIST screen (reached from the main menu after pressing PLAY).
//
// This is PRESENTATION data only — it never touches combat. Every character
// follows the same template so each one is "equally fleshed out":
//   type, energy, difficulty, summary, passive,
//   basics[]   (no-cost melee: Light / Heavy / Up-Attack launcher / Air / Down-Air / Grab)
//   specials[] (energy-cost; input scheme below)
//   mobility   (a movement special)
//   ultimate   (JJK characters = a Domain Expansion)
//   combos[]
//
// INPUT SCHEME (matches abilities.js):
//   Special          → special #1
//   Down + Special   → special #2
//   Forward + Special→ special #3 / mobility
//   Ultimate         → ultimate (needs a full meter)
// The advanced characters (goku/naruto/gojo/sukuna/omololu) ALSO
// accept fighting-game motions (QCF, DP, etc.) shown in their move inputs.
//
// COMBO-STRING GRAMMAR (combo-string standardization Stage F): the Move List teaches each
// character's ACTUAL combo grammar, sourced from comboStandard.js `classify()`:
//   • rekka (Fwd+Heavy)       → "Forward + Heavy" opener, re-tap Heavy to chain into a launcher
//   • standard-string (L,L,H) → "Light, Light, Heavy" dial-a-combo (the Heavy folds into the launcher)
//   • zoner                   → single-poke; pressure comes from specials, not an auto-combo
// The fallback kit (getKit) synthesizes the right one automatically so every kit-less char is accurate.
// ─────────────────────────────────────────────────────────────────
import { classify } from "./comboStandard.js"
import { padHelpRows, PAD_GLYPHS } from "./padLayout.js"   // controller help is GENERATED from the one layout table

// Global control reference (shown on the Move List "Controls" panel).
export const CONTROL_REFERENCE = {
  // ── Corrected 2026-10-06 to match the REAL bindings (game.js P1_CONTROLS/P2_CONTROLS; the in-battle
  // strip ui.js:4192). The old table had drifted (Special/Ultimate swapped, phantom Shift/G, wrong Grab/
  // Charge). P1 = left-hand cluster, P2 = right-hand cluster — no shared keys (single-keyboard 2P safe). ──
  keyboardP1: [
    ["Move",            "A / D"],
    ["Jump / Up",       "W"],
    ["Crouch",          "S"],
    ["Block",           ";"],
    ["Light / Heavy",   "J / K"],
    ["Special",         "L"],
    ["Ultimate",        "U"],
    ["Grab / Charge",   "O / P"],
    ["Dash",            "double-tap A/D"],
    ["Clone Summon",    "↓↓↑ + Special"]
  ],
  keyboardP2: [
    ["Move",            "← / →"],
    ["Jump / Up",       "↑"],
    ["Crouch",          "↓"],
    ["Block",           "/"],
    ["Light / Heavy",   "1 / 2"],
    ["Special",         "4"],
    ["Ultimate",        "5"],
    ["Grab / Charge",   "6 / 7"],
    ["Dash",            "double-tap ← →"],
    ["Clone Summon",    "↓↓↑ + Special"]
  ],
  // Generated from padLayout.js PAD_LAYOUT (generic PlayStation glyphs; game.js _controlRefForPad swaps in
  // the connected pad's family). Never hand-write controller rows here — that is how they drifted before.
  controller: padHelpRows(PAD_GLYPHS.generic),
  howToSpecials: [
    "Special button = the character's 1st special.",
    "Hold ↓ + Special = 2nd special.",
    "Hold → (toward foe) + Special = 3rd special / mobility move.",
    "Ultimate button (full meter) = ultimate / domain expansion.",
    "Up-Attack (↑ + Light/Heavy) launches the opponent; Jump to follow up.",
    "CLONES — ↓↓↑ + Special stages a clone formation; then hold a direction + Special to pick:",
    "   Neutral = Pure Attack · ↓ = Deception · ↑ = Defensive · Back = Ranged · Fwd = Grab · Ultimate = Swarm.",
    "Persistent clones (P1 / clone chars): , create · . disperse · / swap. For 2P on one keyboard, use a gamepad for P2."
  ]
}

import { KEVIN_KIT } from './kevinKit.js'
import { squadKit, mmprSquadKit, nsSquadKit } from './spdSquadKit.js'   // S.P.D. Rangers squad Move List (built from the six Rangers' kits)
import { cloneFighterKitRows } from "./cloneFighterSets.js"   // CLONE FIGHTERS kit rows (data-only module, no cycle)

export const KITS = {
  kevin_levin: KEVIN_KIT,
  spd_blue: SPD_BLUE_KIT,
  spd_green: SPD_GREEN_KIT,
  dash_parr: DASH_PARR_KIT,
  spd_pink: SPD_PINK_KIT,
  mmpr_black: MMPR_BLACK_KIT,
  green_ranger: GREEN_RANGER_KIT,
  mmpr_white: MMPR_WHITE_KIT,
  spd_yellow: SPD_YELLOW_KIT,
  ns_red: NS_RED_KIT, ns_yellow: NS_YELLOW_KIT,   // MSV1
  ninja_storm_cgpt: NS_CGPT_KIT,   // NS CGPT
  windrangers: NS_DUO_KIT,   // MSV1-MERGE
  ns_trio: TRIO_KIT,   // NS TRIO
  dinothunder: DINO_KIT,   // MSV1-DINO
  ninja_storm_rangers: NINJA_STORM_KIT,   // MSv2
  gojo_shinjuku: GOJO_SHINJUKU_KIT,   // MSV1-GOJO
  sukuna_shinjuku: SUKUNA_SHINJUKU_KIT,   // MSV1-SUKUNA
  invincible: INVINCIBLE_KIT,   // MSV1-INVINCIBLE
  omniman_viltrum: OMNIMAN_VILTRUM_KIT,   // MSV1-OMNIMAN
  cyborg: CYBORG_KIT,
  beast_boy: BEAST_BOY_KIT,
  raven: RAVEN_KIT,
  starfire: STARFIRE_KIT,
  robin: ROBIN_KIT,
  megumi_fushiguro: MEGUMI_KIT,
  higuruma: HIGURUMA_KIT,
  syndrome: SYNDROME_KIT,
  dseyl: DSEYL_KIT,
  frozone: FROZONE_KIT,
  enoch: ENOCH_KIT,
  mr_incredible: MR_KIT,
  batman: BATMAN_KIT,
  violet: VIOLET_KIT,
  elastigirl: ELASTIGIRL_KIT,
  mmpr_pink: MMPR_PINK_KIT,
  krybot: KRYBOT_KIT,
  zoro: {
    type:'Swordsman / Stance Fighter', energy:'Spirit', difficulty:'3',
    summary:'Nothing happened. The Three-Sword Style swordsman: heavy blades, slow feet. Spirit builds from every sword hit (+5), every hit taken (+3) and +1/s; spend it on iai techniques, the Santoryu stance and ASHURA.',
    passive:{ name:"Conqueror's Haki", effect:"Once per match, the moment HP drops under 25%: a 40-frame haki pulse pushes the foe back, cancels projectiles and summons in range and stuns on hit for 1s." },
    basics:[
      {name:'Jab',input:'Light',desc:'40 dmg, 5f, +1 on block.'},
      {name:'Slash',input:'Light → Light (or Forward + Light)',desc:'65 dmg, 8f, −3 on block.'},
      {name:'Heavy slash',input:'Heavy',desc:'90 dmg, 13f, −6 on block, launches.'},
      {name:'Low thrust',input:'Down + Light',desc:'50 dmg, 7f, low.'},
      {name:'Rising slash',input:'Up + Heavy / Up-Attack',desc:'75 dmg, 9f anti-air launcher; jump-cancel on hit.'},
      {name:'Air slash',input:'Air Light',desc:'60 dmg jump-in (air Down = plunge).'},
      {name:'Yakkodori',input:'Back + Light',desc:'85 dmg, 15f, long-range (124px) sword-wind slash that shoves the foe far away. -6 on block.'},
      {name:'Nitoryu Air Cross',input:'Air Heavy',desc:'70 dmg, 9f, bigger two-sword downward cross.'},
      {name:'Iai Backstep',input:'Back + Heavy',desc:'Free evade: ~95px back, invulnerable frames 1-6, no hitbox.'},
      {name:'Wake-up reversal',input:'Forward + Heavy',desc:'70 dmg, 6f, 6 invulnerable frames, −12 on block.'},
      {name:'Grab / Throw',input:'Grab',desc:'Shared grab and throw.'}
    ],
    specials:[
      {name:'Nitoryu: Nigiri',input:'Up + Special',cost:12,desc:'80 dmg, 8f two-sword anti-air launcher, invulnerable frames 1-4, −14 on block.'},
      {name:'Taka Nami "Falcon Wave"',input:'↓↘→ + Special',cost:10,desc:'Flying slash, 55 dmg, ~60% screen. One at a time.'},
      {name:'Oni Giri "Demon Cut"',input:'→→ + Special (or Forward + Special)',cost:12,desc:'Crossed-swords dash THROUGH the foe, 90 dmg, ends behind them. Whiff = long recovery.'},
      {name:'Tatsu Maki "Dragon Twister"',input:'↓↓ + Special (or Down + Special, also airborne)',cost:20,desc:'Travelling tornado, 10 dmg per tick every 8f, drags foes in. Max 2 out. Santoryu: twin tornado.'},
      {name:'Tora Gari "Tiger Hunt"',input:'↓↙← + Special (or Back + Special)',cost:15,desc:'Leaping lunge, 85 dmg, low cut (+15% vs crouching).'},
      {name:'Shishi Sonson "Lion\'s Song"',input:'↓↘→↗ + Special',cost:18,desc:'Iai counter: 30-frame window; a melee strike is negated and Zoro draws through for 110. Whiff = long recovery.'},
      {name:'NAP',input:'Hold Down + Heavy (40f)',cost:0,desc:'Sleeps: +15 Spirit over 90f, fully vulnerable, any hit wakes him.'},
      {name:'SANTORYU',input:'Special + Heavy together',cost:15,desc:'Three-sword stance for 10s (4s cooldown): +12% damage, +8% knockback, twin Tatsu Maki, ASHURA unlocked.'}
    ],
    mobility:{name:'Swordsman footwork',input:'Move / double-tap dash',cost:0,desc:'Slow walk, the slowest dash, a low heavy jump. His only evasion is Oni Giri and the reversal.'},
    ultimate:{name:'ASHURA: Ichibugin / Rengoku Onigiri',input:'↓↘→↓↘→ + Special (or Ultimate) — Santoryu only',cost:100,desc:'Must connect on the first cut. Three dash cuts through the foe (70 each), then Rengoku Onigiri (150): 360 raw. Full Spirit, then a 4s Spirit lockout.'},
    combos:[
      {name:'Falcon string',sequence:'Jab → Slash → Heavy slash (launch) → Taka Nami',desc:'The L, L, H string into the flying slash.'},
      {name:'Dragon route',sequence:'Low thrust → Rising slash → jump → Air slash → Tatsu Maki',desc:'Air route; the tornado catches the fall.'},
      {name:'Demon turn',sequence:'Oni Giri → turn around Heavy slash → Tora Gari',desc:'Pass through, punish from behind.'},
      {name:'Ashura (Santoryu)',sequence:'Heavy slash → twin Tatsu Maki → ASHURA',desc:'Full Spirit finisher.'}
    ]
  },
  buggy: {
    type:'Trickster / Part Zoner', energy:'Chop', difficulty:'4',
    summary:'Bara Bara no Mi! Blades pass straight through him and his body comes apart on command. Chop builds from knife hits (+4), part hits (+3), nullified slashes (+6) and +1.5/s; spend it on detached parts, cannonballs and the Buggy Ball Barrage.',
    passive:{ name:'Bara Bara no Mi (Chop-Chop Fruit)', effect:'SLASH attacks deal ZERO damage: he splits along the cut and gains 6 Chop. Blunt, projectile, energy, grab and Haki-imbued attacks hit normally. 3 nullified slashes inside 5s force a 1s reassembly — no block, no immunity.' },
    basics:[
      {name:'Jab',input:'Light',desc:'38 dmg knife, 5f, +1 on block.'},
      {name:'Knife slash',input:'Light → Light (or Forward + Light)',desc:'60 dmg, 8f, −3 on block.'},
      {name:'Heavy carve',input:'Heavy',desc:'85 dmg, 12f, −6 on block, launches.'},
      {name:'Low knife',input:'Down + Light',desc:'45 dmg, 7f, low.'},
      {name:'Clown kick',input:'Down + Heavy',desc:'55 dmg, 8f (blunt).'},
      {name:'Acrobatic kick',input:'Up + Heavy / Up-Attack',desc:'75 dmg, 10f anti-air launcher (blunt).'},
      {name:'Air knife',input:'Air Light',desc:'55 dmg jump-in (air Down = dive).'},
      {name:'Bara Bara Split Cut',input:'Back + Heavy',desc:'60 dmg, 11f: his body splits ~60px back while the knife hand lunges out (170px reach). Punishes walk-ins.'},
      {name:'Bara Bara Air Carve',input:'Air Heavy',desc:'70 dmg, 9f, detached forearm extends the knife (long reach).'},
      {name:'Wake-up reversal',input:'Forward + Heavy',desc:'70 dmg, 6 invulnerable frames, −12 on block.'},
      {name:'Roll',input:'Double-tap dash',desc:'8 invulnerable frames.'},
      {name:'Grab / Throw',input:'Grab',desc:'Shared grab and throw.'}
    ],
    specials:[
      {name:'Chop-Chop Cannon',input:'↓↘→ + Special (or Forward + Special)',cost:18,desc:'His hand flies 60% of the screen (70, passes through), hovers 2s. Special again: a 45 stab from wherever it hovers — park it behind the foe for a pincer.'},
      {name:'Chop-Chop Festival',input:'↓↓ + Special (or Down + Special)',cost:25,desc:'Pieces orbit him for 4s: 12 dmg slash ticks; walks at 60%; cannot be grabbed.'},
      {name:'Buggy Ball',input:'↓↙← + Special (or Back + Special)',cost:22,desc:'16f arcing cannonball, 95 dmg blunt explosion, hits OTG. Hold Forward / Back to lengthen / shorten the arc.'},
      {name:'Quick Escape',input:'↓↘→ + Heavy',cost:15,desc:'Legs stay planted (they kick), he reassembles 25% of the screen away (Forward held: toward the foe). 20 invulnerable frames.'},
      {name:'Knife Fan',input:'→→ + Special (or neutral Special)',cost:12,desc:'Three thrown knives, 30 each (slash). Max 6 on screen.'},
      {name:'Cape Flourish',input:'↓↙← + Heavy',cost:10,desc:'Stops one projectile; inside its first 8 frames the projectile is reflected for 40.'},
      {name:'Lookout',input:'Up + Special',cost:8,desc:'His head floats off and chomps (35) anything close for 5s.'},
      {name:'Recall',input:'Special, Special (double-tap) with a part out',cost:0,desc:'Every part flies home; 30% of its Chop back, scaled by its remaining HP.'}
    ],
    mobility:{name:'Detachable body',input:'Move / double-tap dash',cost:0,desc:'Average walk, a short roll. Max 2 parts off the body; a 3rd retires the oldest. A part broken to 0 HP snaps back for 25 chip and a 6s cooldown.'},
    ultimate:{name:'Chop-Chop Special: Buggy Ball Barrage',input:'↓↘→↓↘→ + Special (or Ultimate)',cost:100,desc:'He splits apart and the cannon cart wheels in: 4 Buggy Balls in a spread (55) with hand stabs between shots (20), then the spinning knife-ball rush (90). 370 raw. Parts recalled; 3s Chop lockout.'},
    combos:[
      {name:'Knife string',sequence:'Jab → Knife slash → Heavy carve → Knife Fan',desc:'The L, L, H string into thrown knives.'},
      {name:'Low cannon',sequence:'Low knife → Clown kick → Cannon → Stab',desc:'Low into the hand, then the follow-up stab.'},
      {name:'Pincer',sequence:'Cannon (parked behind) → Knife Fan → Stab from behind',desc:'Knives from the front, the hand from behind.'},
      {name:'Festival route',sequence:'Buggy Ball → dash → Acrobatic kick → Festival',desc:'Ball, chase, launch, orbit.'},
      {name:'Blade punish',sequence:'Nullify a slash → Heavy carve → SUPER',desc:'Let the sword pass through, carve, cash in.'}
    ]
  },
  sanji: {
    type:'Rushdown / Chain Specialist', energy:'Heat', difficulty:'4',
    summary:'Black Leg Sanji never uses his hands — every attack is a kick. Heat builds from kicks landed (+4) and blocked (+2), +0.5/s, and +8 per Course step. Ignite DIABLE JAMBE for burning kicks, and route the six butcher\'s cuts in order to open a free super.',
    passive:{ name:'The Course', effect:'Six cuts: COLLIER → ÉPAULE → CÔTELETTE → SELLE → POITRINE → GIGOT. Landing them in order (inside a combo or across neutral) lights a pip each (+8 Heat). Out of order drops a step; 3s without landing resets. All six → 5s window where the super is FREE (↓↘→ + Special or Ultimate).' },
    basics:[
      {name:'1 · Collier (neck)',input:'Light',desc:'45 dmg, 6f, +1 on block.'},
      {name:'Flanchet Shot',input:'Back + Light',desc:'70 dmg, 13f turning back-kick that blasts the foe away (big push, spacing reset). Not a Course step. -4 on block.'},
      {name:'2 · Épaule (shoulder)',input:'Forward + Light',desc:'60 dmg, 9f, −3 on block.'},
      {name:'3 · Côtelette (ribs)',input:'Heavy',desc:'70 dmg, 10f, −4 on block.'},
      {name:'4 · Selle (hip)',input:'Forward + Heavy',desc:'65 dmg, 9f, −2 on block.'},
      {name:'5 · Poitrine (chest)',input:'Back + Heavy',desc:'80 dmg, 12f, −5 on block, launches.'},
      {name:'6 · Gigot (leg)',input:'Down-Forward + Light',desc:'50 dmg, 7f, low.'},
      {name:'Crouch kick',input:'Down + Light',desc:'40 dmg, 6f, low.'},
      {name:'Anti-air knee',input:'Up + Heavy / Up-Attack',desc:'75 dmg, 8f launcher.'},
      {name:'Air kick',input:'Air Light (air Down = drop kick)',desc:'65 dmg jump-in.'},
      {name:'Axe-Heel Stomp',input:'Air Heavy',desc:'80 dmg, 9f, bigger downward heel.'},
      {name:'Handstand spin',input:'Down + Heavy',desc:'70 dmg, 10f; spins through a close foe (cross-up).'},
      {name:'Wake-up crescent',input:'Special (neutral)',desc:'70 dmg, 6 invulnerable frames, −12 on block.'},
      {name:'Diable Jambe',input:'Special + Heavy (≥50 Heat)',desc:'Ignite the leg: 12s of +25% kicks (+40% the first 3s), burn 3/20f, +10% run, drains 4 Heat/s.'}
    ],
    specials:[
      {name:'Mouton Shot',input:'↓↘→ + Special',cost:15,desc:'Running jump kick, 110 dmg, hard knockdown. Whiffs are punishable.'},
      {name:'Anti-Manner Kick Course',input:'→ · → + Special',cost:18,desc:'Upward overhead kick, 100 dmg, crumples the foe in place.'},
      {name:'Premier Hachis',input:'↓↙← + Special',cost:22,desc:'Eight rapid low kicks (15 each), holds the foe.'},
      {name:'Concasse',input:'Air ↓ · ↓ + Special',cost:20,desc:'Heel-first dive, 120 dmg ground bounce. Lit: leaves a 2s burning patch (5/20f).'},
      {name:'Sky Walk',input:'Air ↓↘→ + Heavy',cost:12,desc:'Kicks off the air itself — up to 2 extra jumps per airborne sequence.'},
      {name:'Plate Kick',input:'↓↙← + Heavy',cost:10,desc:'Volleys a plate of meat in a low arc, 45 dmg. Max 3 on screen.'}
    ],
    mobility:{name:'Black Leg footwork',input:'Move / double-tap dash',cost:0,desc:'Walk 5.9, run 8.6, light (0.85 weight): he flies further when hit. Sky Walk for air mobility.'},
    ultimate:{name:'PARTY TABLE KICK COURSE',input:'↓↘→↓↘→ + Special (or Ultimate) at 100 Heat',cost:100,desc:'Spinning handstand: must connect the first cut, then six cuts from every angle (55 each) into a heel-drop finisher (90; 130 with Diable Jambe). All Heat spent, 3s Heat lockout, Diable Jambe ends.'},
    combos:[
      {name:'Safe route',sequence:'Collier → Épaule → Côtelette → Mouton Shot',desc:'3 Course steps, hard knockdown. 127 dmg.'},
      {name:'Low launch',sequence:'Gigot → Selle → Poitrine → ↑ (jump-cancel) → Air kick → Concasse',desc:'Low opener, launch, ground bounce. 157 dmg.'},
      {name:'THE FULL COURSE',sequence:'Collier → Épaule → Côtelette → Selle → Poitrine → Gigot → ↓↘→ + Special',desc:'All six pips, then the FREE Party Table Kick Course. 271 dmg from 0 Heat.'},
      {name:'Diable route',sequence:'Special + Heavy → Anti-Manner Kick → Premier Hachis → Mouton Shot',desc:'Lit (×1.25) and burning. 138 dmg + burn.'},
      {name:'Sky route',sequence:'Jump → Sky Walk → Sky Walk → Concasse',desc:'Air pressure from a quarter-screen away. 72 dmg.'}
    ]
  },
  arlong: {
    type:'Heavy Bruiser / Zone Control', energy:'Tide', difficulty:'3',
    summary:'The Saw-Tooth Shark. Slow and huge on dry land, deadly in water: every special leaves a shallow pool, and inside his own water he hits 15% harder, moves 25% faster and swims through attacks. Tide builds from karate hits (+5), blade hits (+3), +1/s and +2/s more in water.',
    passive:{ name:'Fishman in his Element', effect:'Up to 3 water zones (18% of the screen, 8s; overlapping zones merge, max 30%). In his water: +15% damage, +25% speed, +2 Tide/s, the dash becomes an 8-frame invulnerable SWIM. Foes in his water slide 10% further backwards. FISHMAN DURABILITY: of any single hit over 100, the first 60 is cut by 20%. TOOTH REGROWTH: 3 teeth, bites spend one, one regrows every 4s, Shark On Darts refills them all; at 0 teeth bites become a 40 headbutt.' },
    basics:[
      {name:'Jab',input:'Light',desc:'45 dmg, 6f, +1 on block (blunt).'},
      {name:'Fishman straight',input:'Light → Light (or Forward + Light)',desc:'70 dmg, 9f, −3 on block (blunt).'},
      {name:'Kiribachi swing',input:'Heavy',desc:'90 dmg, 13f, −5 on block (slash).'},
      {name:'Heavy saw arc',input:'Down + Heavy',desc:'110 dmg, 16f, −8 on block, launches (slash).'},
      {name:'Low saw',input:'Down + Light',desc:'55 dmg, 8f, low (slash).'},
      {name:'Rising claw',input:'Up + Heavy / Up-Attack',desc:'80 dmg, 10f anti-air (blunt).'},
      {name:'Air saw',input:'Air Light',desc:'70 dmg jump-in (slash).'},
      {name:'Shark Grip',input:'Charge + Back',desc:'90 dmg command throw: 7f, UNBLOCKABLE, knocks down. Short grounded reach; whiff = 32f recovery.'},
      {name:'Tough Hide Ram',input:'Charge + Forward',cost:25,desc:'110 dmg, 22f: fishman hide ARMORS the whole startup (damage still taken; launchers/throws/ultimates beat it) as he charges ~64px. -10 on block.'},
      {name:'Shark Tail Sweep',input:'Back + Light',desc:'80 dmg, 12f, long LOW sweep (118px) that knocks down. -10 on block.'},
      {name:'Shark Dive Claw',input:'Air Heavy',desc:'90 dmg, 10f, blunt claw dive (works with or without Kiribachi).'},
      {name:'Lunge punch',input:'Forward + Heavy (at range)',desc:'85 dmg, 11f, advances (blunt).'},
      {name:'Wake-up reversal',input:'Back + Heavy',desc:'75 dmg, 6 invulnerable frames, −12 on block (slash).'},
      {name:'BITE',input:'Forward + Heavy (close)',desc:'100 dmg, spends a tooth, bleeds 4 per 20f for 2s (slash). 0 teeth: 40 headbutt.'},
      {name:'Swim-dash',input:'Double-tap dash (in water)',desc:'8 invulnerable frames.'},
      {name:'Grab / Throw',input:'Grab',desc:'Shared grab and throw.'}
    ],
    specials:[
      {name:'Shark On Tooth',input:'↓↘→ + Special (or Special, up close)',cost:15,desc:'Spinning lunge bite, 120 (slash), spends a tooth; a water zone opens under the foe on hit.'},
      {name:'Shark On Darts',input:'→→ + Special (or Forward + Special)',cost:20,desc:'Nose-first torpedo across 65% of the screen, 135 (blunt), passes THROUGH and ends behind the foe. Refills every tooth on hit; zone where he stops. Long recovery.'},
      {name:'Gosenmaigawara Seiken',input:'↓↙← + Special (or Back + Special)',cost:25,desc:'Compressed water shockwave over 40% of the screen, 115 (blunt); 15 chip even on block. Zone in front of him.'},
      {name:'Tidal Sweep',input:'↓↓ + Special (or Down + Special)',cost:20,desc:'Low Kiribachi sweep, 80 (slash), knockdown; the wave leaves a zone.'},
      {name:'Kiribachi Throw / Recall',input:'↓↘→ + Heavy',cost:18,desc:'The saw spins across the screen, 85 (slash), and plants where it stops. While it is planted his blade normals become faster FISHMAN KARATE (blunt, −15%). ↓↘→ + Heavy again recalls it along the ground (70); Heavy beside it picks it up.'},
      {name:'Water Shot',input:'↓↙← + Heavy (or Up + Special, or Special at range)',cost:12,desc:'Fast water jet, 50, half-screen range (projectile).'}
    ],
    mobility:{name:'Fishman stride',input:'Move / double-tap dash',cost:0,desc:'4.4 walk and a heavy jump out of water; inside his own water everything is 25% faster and the dash becomes an invulnerable swim.'},
    ultimate:{name:'ARLONG PARK',input:'↓↘→↓↘→ + Special (or Ultimate)',cost:100,desc:'The stage floods. Four torpedo strikes from different angles (60 each), then he surfaces with the Kiribachi overhead (120): 360 raw. Invulnerable; the flood recedes into one zone; 3s Tide lockout.'},
    combos:[
      {name:'Saw string',sequence:'Jab → Fishman straight → Kiribachi swing → Heavy saw arc',desc:'The L, L, H, ↓H string.'},
      {name:'Low tide',sequence:'Low saw → Fishman straight → Tidal Sweep',desc:'Low into knockdown + a zone.'},
      {name:'Torpedo refill',sequence:'Jab → Fishman straight → Shark On Darts',desc:'Ends behind the foe with all teeth back.'},
      {name:'Bite route',sequence:'Jab → BITE (→H close) → Shark On Tooth',desc:'Two teeth, bleed, water under them.'},
      {name:'Park',sequence:'Jab → Fishman straight → ARLONG PARK',desc:'Full-Tide cash-out.'}
    ]
  },
  spd_red: {
    type:'Teleport Rushdown / Judge', energy:'Delta', difficulty:'4',
    summary:'S.P.D. Emergency! Jack Landors blinks across the stage on two teleport charges, punishes from behind with crossups, and fills a JUDGMENT meter that can seal a weakened foe in a containment card. Delta builds from hits (+4), blocked hits (+2), +1.5/s, and +5 for every teleport dodge. 950 HP, no armour, no reflect.',
    passive:{ name:'Phase Blink + Judgment', effect:'BLINK: double-tap ←/→ (11f: 3 startup, 5 invulnerable, 3 recovery) travels 22% of the screen, passes through the foe (PHASE STEP: they face the wrong way for 8f), works in the air, costs no Delta. 2 charges, each refills in 1.5s. DODGE: blinking through a live hitbox or projectile pays +5 Delta and +15% on the next attack within 20f. JUDGMENT: 1 point per hit, 20 to fill; A+B+Special freezes time for 0.5s and scans. GUILTY (foe at or under 30% HP): sealed in the gem card for 3s, the card soaks 50% of every hit, released at the far side. INNOCENT: +40 Delta and one re-attempt. Once per round; a Ranger foe is always innocent.' },
    basics:[
      {name:'Jab',input:'Light',desc:'40 dmg, 5f, +1 on block (blunt).'},
      {name:'Straight',input:'Light → Light (or Forward + Light)',desc:'60 dmg, 8f, −3 on block (blunt).'},
      {name:'Kick',input:'Heavy (or Light, Light, Light)',desc:'65 dmg, 9f, −3 on block (blunt).'},
      {name:'Heavy kick',input:'Forward + Heavy',desc:'85 dmg, 12f, −5 on block, launches; hold Up on hit to jump after them (blunt).'},
      {name:'Low kick',input:'Down + Light',desc:'45 dmg, 7f, low (blunt).'},
      {name:'Rising kick',input:'Up + Heavy / Up-Attack',desc:'80 dmg, 9f anti-air (blunt).'},
      {name:'Air kick',input:'Air Light / Heavy',desc:'65 dmg (blunt). Air Down: flip kick.'},
      {name:'Acrobatic flip',input:'Back + Heavy',desc:'Back-handspring roll, 8 invulnerable frames.'},
      {name:'Wake-up reversal',input:'Down + Heavy (or any attack while standing up)',desc:'70 dmg, 6 invulnerable frames, −12 on block (blunt).'},
      {name:'Grab / Throw',input:'Grab',desc:'Shared grab and throw.'}
    ],
    specials:[
      {name:'Delta Blaster',input:'Down + Special (neutral / air too)',cost:10,desc:'Full-screen bolt, 50 (projectile). Up to 4 of his bolts on screen.'},
      {name:'Rapid Fire',input:'Hold Down + Special',cost:20,desc:'5 tracer bolts × 25 at 10/s with a deterministic spread (projectile).'},
      {name:'Delta Charge',input:'→→ + Special',cost:15,desc:'Handstand dash kick across 40% of the screen, 95, knockdown (blunt). Blink-cancel on hit or block (1 charge).'},
      {name:'Phase Strike',input:'↓↘→ + Special',cost:18,desc:'Phases through the foe and kicks from behind, 100 (blunt). Always crosses up; invulnerable frames 0-9.'},
      {name:'Sky Uppercut',input:'Up + Special',cost:20,desc:'Rising split kick, 110, launches (blunt). Blink out of the airborne recovery.'},
      {name:'Deltamax Strike',input:'↓↙← + Special',cost:25,desc:'Beam across 70% of the screen, 120 (energy). Erases enemy projectiles; 18f startup.'},
      {name:'JUDGMENT',input:'Light + Heavy + Special (meter full)',cost:0,desc:'Time stops, the morpher scans: GUILTY seals them, INNOCENT pays 40 Delta.'}
    ],
    mobility:{name:'Blink',input:'Double-tap ← / →',cost:0,desc:'2 charges, 1.5s refill each. Hold the direction after a ground blink to run (8.4 px/f).'},
    ultimate:{name:'S.P.D. EMERGENCY: DELTA SQUAD FULL POWER',input:'↓↘→↓↘→ + Special (or Ultimate)',cost:100,desc:'Three blink strikes from three angles (55 each), then the Deltamax beam (180; 220 after a GUILTY verdict this round). Spends all Delta; 3s Delta lockout; both teleport charges refill.'},
    combos:[
      {name:'Charge out',sequence:'Jab → Straight → Kick → Delta Charge → →→ blink',desc:'Knockdown, then blink to safety. 117 dmg.'},
      {name:'Sky route',sequence:'Low kick → Heavy kick → (hold ↑) Air kick → Sky Uppercut',desc:'Low launch into the air. 138 dmg.'},
      {name:'Phase beam',sequence:'Phase Strike → Jab → Straight → Deltamax Strike',desc:'Crossup into the beam. 150 dmg.'},
      {name:'Dodge punish',sequence:'Delta Blaster → blink through their attack → Heavy kick (+15%) → Sky Uppercut',desc:'126 dmg.'},
      {name:'Sentence',sequence:'Under 30% → JUDGMENT (GUILTY) → Jab → Straight → Deltamax → Super',desc:'The 220 beam.'}
    ]
  },
  luffy: {
    type:'Elastic Brawler', energy:'Stamina', difficulty:'Medium',
    summary:'Wind up. Let loose. A fearless pirate whose elastic body turns punches, kicks, and wild ideas into unpredictable attacks. Close the distance and turn a clean opening into a flowing combo.',
    passive:{ name:'Wind-Up', effect:'0–3 pips. Each distinct grounded unblocked normal gives one pip; decay starts after 180 simulation frames, then every 120. Stamina: +3 per clean normal instance and +2/s in eligible neutral. Charge earns no Stamina.' },
    basics:[
      {name:'Quick Knuckle → Body Hook → Stretch Finish',input:'Light, fresh Light, fresh Light',desc:'5/6/9f startup; three stages maximum. Retap during confirmed recovery; holding never chains.'},
      {name:'Coiled Straight',input:'Heavy',desc:'14f wind-up, long reach, 26f recovery. Confirm can cancel into neutral Special or Ultimate.'},
      {name:'Gomu Gomu no Kazaguruma',input:'↓↙← + Heavy',desc:'Windmill leg-grab command throw: 7f, UNBLOCKABLE, knocks down. Short grounded reach; whiff = 32f recovery.'},
      {name:'Gomu Gomu no Ono',input:'Back + Light',desc:'18f rubber-armored axe kick: absorbs hits during startup (damage still taken), knocks down.'},
      {name:'Gomu Gomu no Kane',input:'Forward + Light',desc:'14f stretched-neck headbutt, mid range, heavy hitstun. Committed.'},
      {name:'Rubber Sweep',input:'Down + Light',desc:'8f low, short reach, no launcher.'},
      {name:'Gomu Gomu no Muchi',input:'Down + Heavy',desc:'13f long sweeping leg whip; hits low and knocks down.'},
      {name:'Rubber Hop',input:'Back + Heavy',desc:'Free evade: bounces ~85px back, invulnerable frames 1-6, no hitbox.'},
      {name:'Rising Stretch',input:'Up-Attack / Up + Heavy',desc:'12f launcher. Luffy stays grounded; manually jump-cancel a confirmed launcher.'},
      {name:'Air Heel',input:'Air Light',desc:'8f strike. Down selects the supplied downward leg pose.'},
      {name:'Gomu Gomu no Stamp',input:'Air Heavy',desc:'11f stretched-sole aerial with long reach.'},
      {name:'Advancing command chain',input:'Forward + Heavy, fresh Heavy, fresh Heavy',desc:'Confirm-only recovery retaps. Up+Heavy at the last branch replaces knock-away with Rising Stretch.'},
      {name:'Grab / Throw',input:'Grab',desc:'Shared universal grab and throw rules; supplied reaching pose fallback.'}
    ],
    specials:[
      {name:'Gomu Gomu no Gatling',input:'↓↘→ + Special',cost:22,desc:'12f; five rapid stretched punches then a stronger last fist (6 contacts). Committed.'},
      {name:'Gomu Gomu no Bazooka',input:'↓↙← + Special',cost:25,desc:'20f two-palm shove, raw 70, big knockback. Slow and punishable.'},
      {name:'Stretch Piston',input:'Neutral + Special',cost:12,desc:'13f straight attached punch. Punishable block/whiff. A clean hit offers Snapback.'},
      {name:'Reel-In',input:'Forward + Special',cost:18,desc:'18f blockable hand strike. One bounded grounded pull per combo; no air restand. Snapback after pull resolves.'},
      {name:'Rubber Pinwheel',input:'Down + Special',cost:20,desc:'11f start; three separated contacts, 12+12+22 raw. No invulnerability or Snapback.'},
      {name:'Balloon Brace',input:'Back + Special',cost:18,desc:'10f startup, up to 24f active, 22f recovery, 180f cooldown. Absorbs one ordinary melee strike, +1 pip; throws, launchers, ultimates and projectiles bypass.'},
      {name:'Anchor Heel',input:'Air Down + Special',cost:15,desc:'12f downward stretched-leg strike. One use per airtime, capped descent and 24f vulnerable landing recovery.'},
      {name:'Snapback',input:'Fresh Special retap after confirmed Piston / resolved Reel-In',cost:0,desc:'Spend one Wind-Up pip. Retap within 10 simulation frames; retract only in designated late recovery into 6f grounded ready. Once per combo. No damage or invulnerability.'}
    ],
    mobility:{name:'Close in',input:'Move / double-tap direction / manual Jump',cost:0,desc:'Slightly above baseline brawler movement; one moderate-high jump. No flight.'},
    ultimate:{name:'Full-Stretch Finale',input:'Ultimate (100 Stamina)',cost:100,desc:'28f coiled opening. Clean opener enables four resolved contacts, 30+30+40+120 raw through shared scaling. Miss/block: substantial recovery, no capture.'},
    combos:[
      {name:'Beginner',sequence:'Light → fresh Light → fresh Light',desc:'True combo at close spacing with confirmed recovery retaps.'},
      {name:'Basic conversion',sequence:'Light → Heavy → Neutral Special',desc:'Confirm cancels; spacing still matters.'},
      {name:'Manual air route',sequence:'Launcher → Jump → Air Heel → Air Down Special',desc:'Manual chase; measured reset before Anchor, not a guaranteed combo.'},
      {name:'Resource route',sequence:'Heavy → Piston → Snapback → Forward Heavy',desc:'Snapback retracts the body; it does not close distant spacing.'},
      {name:'Pull route',sequence:'Reel-In → grounded Light chain',desc:'True at close pull spacing; max-range pull leaves normals out of reach.'},
      {name:'Command branch',sequence:'Forward Heavy → Heavy → Up+Heavy → Jump → Air Heel',desc:'Fresh confirmed recovery retaps choose the launcher branch.'},
      {name:'Ultimate conversion',sequence:'Confirmed Heavy → Ultimate',desc:'Consumes a full Stamina bar; no follow-up commitment on whiff or block.'}
    ]
  },
  // ── DRAGON BALL ──────────────────────────────────────────────
  goku: {
    type: "Balanced Saiyan / Transformations", energy: "Ki", difficulty: "Medium",
    summary: "An all-rounder who chains Super Saiyan transformations to snowball from clean fundamentals into overwhelming late-fight power.",
    passive: { name: "Saiyan Resolve", effect: "Regenerates Ki slightly faster than most fighters, and the more damage taken, the quicker Ki builds." },
    basics: [
      { name: "Jab Combo",    input: "Light",                    desc: "fast poke, low knockback" },
      { name: "Power Strike", input: "Heavy",                    desc: "slow heavy hit with knockback" },
      { name: "Rising Kick",  input: "Up-Attack",                desc: "launcher — starts air combos (also lifts you)" },
      { name: "Air Strike",   input: "Air (jump + Light)",       desc: "quick aerial attack" },
      { name: "Meteor Stomp", input: "Down-Air (jump + Heavy)",  desc: "downward spike" },
      { name: "Grab",         input: "Grab",                     desc: "grab and throw" }
    ],
    specials: [
      { name: "Dragon Fist", input: "Special",        cost: 40, desc: "lunging dragon-aura rush for big damage up close" },
      { name: "Kamehameha",  input: "Down + Special", cost: 30, desc: "horizontal Ki beam — zone and punish from range" }
    ],
    mobility: { name: "Instant Transmission", input: "Forward + Special", cost: 15, desc: "blink-dash that closes distance or escapes pressure" },
    ultimate: { name: "Super Saiyan Blue", input: "Ultimate (full meter)", cost: 100, desc: "advances the Saiyan transformation chain (SSJ1 → Blue → Ultra Instinct), boosting damage, speed, and defense" },
    combos: [
      { name: "Bread & Butter", sequence: "Light, Light, Heavy, Special", desc: "core string into Dragon Fist" },
      { name: "Air Juggle",     sequence: "Up-Attack, Jump, Air, Air",     desc: "launch into aerial pressure" },
      { name: "Beam Punish",    sequence: "Heavy, Down + Special",         desc: "stagger into Kamehameha for chip and spacing" }
    ]
  },
  // ── NARUTO ───────────────────────────────────────────────────
  madara: {
    type: "Uchiha Legend / Susanoo Zoner", energy: "Chakra", difficulty: "Hard",
    summary: "The strongest Uchiha — a complete arsenal of Katon fire, Mokuton wood, the Gunbai war-fan, Rinnegan gravity, and a tiered Susanoo that climbs to the Complete four-armed avatar.",
    passive: { name: "Susanoo Manifestation", effect: "Blocking manifests the Partial-Susanoo ribcage as a growing guard shell. Forward+Heavy extends the skeletal Susanoo arm as a command grab; Back+Heavy toggles the Tier-2 Susanoo armor (buffed sword normals). SUSANO'O LADDER: at FULL Chakra, HOLD Charge to climb Base→Ribcage→Warrior→Perfect Susano'o — each stage has its own Susano'o HP (damage bleeds it; a break drops you one stage) and buffs damage/defense. Largest Chakra pool on the roster to bank the ladder + tiered ultimate." },
    basics: [
      { name: "Gunbai Swipe",   input: "Light",                   desc: "quick war-fan poke" },
      { name: "War-Fan Combo",  input: "Heavy",                   desc: "committed swipe→palm string, long reach" },
      { name: "Rising Slash",   input: "Up-Attack",               desc: "launcher — starts air combos" },
      { name: "Aerial Flurry",  input: "Air (jump + Light)",      desc: "aerial" },
      { name: "Susanoo Grab (air)", input: "Air + Heavy",         desc: "Susanoo-hand air grab-thrust" },
      { name: "Grab",           input: "Grab",                    desc: "grab and throw" }
    ],
    specials: [
      { name: "Katon: Great Fireball", input: "Special",            cost: 30, desc: "a rolling flame projectile [CANON]" },
      { name: "Gunbai Summon",         input: "Up + Special",       cost: 25, desc: "war-fan reflect stance — turns an incoming projectile back at its owner [CANON]" },
      { name: "Gunbai Fan-Swing",      input: "Forward + Special",  cost: 30, desc: "committed overhead war-fan swing (melee, tall hitbox) [CANON]" },
      { name: "Mokuton: Wood Dragon",  input: "Back + Special",     cost: 45, desc: "colossal wood dragon charges the foe — highest-damage special [CANON]" },
      { name: "Mokuton: Wood Spike",   input: "Down + Special",     cost: 28, desc: "a tree erupts under the opponent (stationary ground hazard) [CANON]" },
      { name: "Katon: Gōka Mekkyaku",  input: "Down, Forward + Special", cost: 42, desc: "a wide sweeping WALL of flame — big hitbox, strong damage, short travel [CANON]" },
      { name: "Shinra Tensei",         input: "Down, Back + Special",    cost: 35, desc: "Rinnegan Almighty Push — a radial repulsion that shoves the foe away (low damage, huge knockback) [CANON]" },
      { name: "Katon: Goryūka",        input: "Back, Forward + Special", cost: 38, desc: "a fast fire-DRAGON-head projectile [CANON]" },
      { name: "Mokuton: Jukai Kotan",   input: "Down, Down + Special",     cost: 46, desc: "a marching wall of giant wood branches erupts toward the foe [CANON]" },
      { name: "Climb Susano'o Ladder",  input: "Hold Charge (at FULL Chakra)", cost: 90, desc: "climb one Susano'o stage (Ribcage→Warrior→Perfect) — red-ring burst; each stage has its own Susano'o HP [CANON]" },
      { name: "Susano'o Blade",         input: "Light / Heavy (in a ladder stage)", cost: 0, desc: "the active Susano'o stage's sword/blade swing — huge reach, scales with the stage [CANON]" },
      { name: "Yasaka Magatama",        input: "Special (in a ladder stage)", cost: 40, desc: "hurl five spinning Susano'o tomoe in a fan [CANON]" },
      { name: "Tengai Shinsei",         input: "Up + Special (in a ladder stage)", cost: 60, desc: "call down a meteor; at Perfect Susano'o a SECOND bigger meteor falls (canon double meteor) [CANON]" }
    ],
    mobility: { name: "Shunshin Dash", input: "Dash / Double-tap", cost: 0, desc: "physical body-shift dash (not a teleport)" },
    ultimate: { name: "Susanoo", input: "Ultimate (TAP / HOLD / Up)", cost: 100, desc: "TAP = Perfect Susanoo / Tengai Shinsei — a meteor call-down cinematic. HOLD (≥180 Chakra) = Complete Susanoo — the giant four-armed avatar with huge sword swings. UP + Ultimate (at FULL Chakra) = SUSANO'O AVATAR — a timed boss mode with its own HP: Light/Heavy = two-hit sword, Special = Yasaka Magatama, Up+Special = Tengai meteor, ↓→+Special = Gōka Mekkyaku; ends on timeout or HP-break, dissolving back to base. EDO TENSEI SUMMONS: DOWN+Ultimate = Kurama (Nine-Tails — Special fires the Tailed Beast Bomb; it leaves after enough clean hits or on timeout) · BACK+Ultimate = Gedo Mazo (the Demonic Statue crashes down) · FORWARD+Ultimate = Kajukai Korin (a flower field that makes the foe drowsy → slowed) [CANON]" },
    combos: [
      // Madara is a rekka-grammar EXCEPTION (Fwd+Heavy command-normal, no light-chain) — bread-and-butter
      // leads with the Susanoo command-grab, NOT a "Light, Light" string (see combo_standard_audit §F).
      { name: "Susanoo Grab",   sequence: "Forward + Heavy",                desc: "the skeletal Susanoo-arm command grab (no strike chain)" },
      { name: "Zone Shift",     sequence: "Heavy, Down, Back + Special",    desc: "stagger, then Shinra Tensei to reset spacing" },
      { name: "Fire Punish",    sequence: "Up-Attack, Jump, Air, Down, Forward + Special", desc: "launch, then Gōka Mekkyaku on landing" }
    ]
  },
  shisui_fallen: {
    type: "Body-Flicker Assassin / Uchiha-Hunter", energy: "Chakra", difficulty: "Hard",
    summary: "An evil multiversal Shisui who hunts the Uchiha — the fastest, most fragile fighter in the Leaf, winning through flicker-step teleports, afterimages, and Mangekyō control.",
    passive: { name: "Body Flicker", effect: "Shisui the Teleporter: his DASH is an instant Flicker Step (Forward / Back / Up) that leaves an AFTERIMAGE at the departure point for ~0.5s which ABSORBS one hit. 3 flicker charges regenerate over time; most normals can Flicker-Cancel. CLAN HUNTER: +10% damage vs every Uchiha." },
    basics: [
      { name: "Blade String", input: "Light",                   desc: "fast acrobatic blade string" },
      { name: "Iaido Slash",  input: "Heavy",                   desc: "a big crescent iaido launcher" },
      { name: "Rising Crescent", input: "Up-Attack",            desc: "launcher — starts air combos" },
      { name: "Air Slash",    input: "Air (jump + Light)",      desc: "aerial" },
      { name: "Flicker Step", input: "Dash / double-tap (F/B/U)", desc: "an INSTANT teleport that leaves a hit-absorbing afterimage (1 charge; 3 total, regenerating)" },
      { name: "Mangekyō Sharingan", input: "Charge-tap", desc: "toggle the red Mangekyō: +8% damage, 2× flicker-charge regen, longer dōjutsu; drains Chakra while lit, brief fatigue at 0" },
      { name: "Susanoo Arm Grab", input: "Forward+Grab", desc: "a spectral emerald Susanoo arm snatches the foe and slams them (command grab; plain Grab stays a normal throw)" },
      { name: "Ribcage Guard", input: "(passive while blocking)", desc: "an emerald Susanoo ribcage shell grows in front while guarding" },
      { name: "Grab",         input: "Grab",                    desc: "grab and throw" }
    ],
    specials: [
      { name: "Kunai Barrage",        input: "Special",         cost: 16, desc: "a fast 3-kunai volley — his zoning poke" },
      { name: "Body-Flicker Strike",  input: "Forward+Special",  cost: 22, desc: "blink adjacent to the foe (leaving an afterimage) and slash — his signature flicker-strike" },
      { name: "Afterimage Feint",     input: "Back+Special",     cost: 14, desc: "leave a decoy afterimage and slip backward with brief i-frames (defensive mix-up)" },
      { name: "Sharingan Glare",      input: "Up+Special",       cost: 24, desc: "a short-range genjutsu gaze that STUNS a nearby facing opponent (no HP loss)" },
      { name: "Shadow-Clone Pursuit", input: "Down+Special",     cost: 26, desc: "launch a flicker-clone that rushes the foe and strikes" }
    ],
    mobility: { name: "Flicker Step", input: "Dash / double-tap", cost: 0, desc: "instant teleport (Body-Flicker) with a hit-absorbing afterimage" },
    ultimate: { name: "Shunshin: Thousand Shadows", input: "Ultimate (full meter)", cost: 100, desc: "flicker between 5 points around the foe, striking from each with a lingering afterimage, then a final committed thrust (CLAN HUNTER-boosted vs Uchiha)" },
    flickerTime: { name: "Flicker Time", input: "Forward+Ultimate (near-full meter)", cost: 0, desc: "Shisui the Teleporter outruns time itself — the world drops to ~⅓ speed while he keeps full speed (faster attacks + a huge dash), trailing emerald afterimages. Drains Chakra while active and ends when it runs out; he can't enter it inside the Susanoo." },
    kotoamatsukami: { name: "Kotoamatsukami", input: "Up+Ultimate (full meter)", cost: 100, desc: "his signature Mangekyō mind-control — undetectable: the foe believes their own choices while their LEFT/RIGHT are MIRRORED and Specials & Ultimate LOCKED for ~2.7s, plus a chip as it takes hold. DRAWBACK (canon): the eye needs ~10 years to recharge — usable only ONCE PER ROUND. EASTER EGG 'The Curse-Breaker': cast on a fellow UCHIHA and the control runs far longer + a crimson curse-break eye blooms." },
    susanoo: { name: "Emerald Susanoo", input: "Down+Ultimate (full meter)", cost: 100, desc: "a GIANT emerald Susanoo avatar envelops Shisui (~9s); its shell HP ABSORBS incoming damage (redirected off Shisui). Giant kit: Light = winged punch · Heavy = sword slash · Forward+Special = flying lunge · Special = Yasaka Magatama volley · Ultimate = Totsuka Seal (one big guaranteed blade thrust). Ends on timeout or shell break." },
    susanoo2: { name: "Complete Susanoo (Tier 2)", input: "Down+Ultimate again, inside the Susanoo (full meter)", cost: 100, desc: "CLIMB the ladder — the avatar reforms into the far larger armored 'Storm' Susanoo: shell HP bumps to 760, every kit hit deals +40%, and the Yasaka Magatama / Totsuka Seal scale up with it." },
    combos: [
      { name: "Flicker Pressure", sequence: "Light, Dash, Light", desc: "poke, flicker-cancel behind, re-poke" },
      { name: "Launch & Hunt",    sequence: "Up-Attack, Jump, Air", desc: "launch into aerial pressure" }
    ]
  },
  jiraiya: {
    type: "Toad Sage / Summon Zoner", energy: "Chakra", difficulty: "Medium",
    summary: "A Legendary Sannin who controls space with fire, hair, and toad ninjutsu — then flips into Sage Mode for a buffed second kit and a giant-toad summon.",
    passive: { name: "Sage of Mount Myoboku", effect: "Two full movesets: a grounded ninjutsu-zoning base form and a time-limited Hermit (Sage) Mode with modest damage/speed/defense buffs and its own specials." },
    basics: [
      { name: "Palm Combo",   input: "Light",                   desc: "sage-style striking string" },
      { name: "Heavy Strike", input: "Heavy",                   desc: "slow heavy hit with knockback" },
      { name: "Rising Hair",  input: "Up-Attack",               desc: "launcher — starts air combos" },
      { name: "Air Strike",   input: "Air (jump + Light)",      desc: "quick aerial attack" },
      { name: "Toad Drop",    input: "Down-Air (jump + Heavy)", desc: "downward spike" },
      { name: "Grab",         input: "Grab",                    desc: "grab and throw" }
    ],
    specials: [
      { name: "Rasengan",                 input: "Special",           cost: 30, desc: "spiraling chakra sphere burst up close [CANON]" },
      { name: "Katon: Gamayu Endan",      input: "Forward + Special", cost: 28, desc: "toad-oil flame-bullet projectile [CANON]" },
      { name: "Protective Barrier",       input: "Back + Special",    cost: 34, desc: "timed blue defensive bubble (i-frames) [CANON-ADJACENT]" },
      { name: "Ranjishigami no Jutsu",    input: "Up + Special",      cost: 30, desc: "needle-hair spikes erupt — anti-air AOE [CANON]" },
      { name: "Gamayu Endan (Big Flame)", input: "Down + Special",    cost: 40, desc: "larger ground flame wall [CANON]" },
      { name: "Shadow Clone Pincer",      input: "↓↓↑ + Special",      cost: 25, desc: "summon a shadow clone; you + clone strike from two sides. Base = 1 clone, Sage Mode = 2 (sublinear damage) [CANON]" },
      { name: "Shadow Clone Feint",       input: "↓↓↑ + Down + Special", cost: 25, desc: "leave a clone in a puff of smoke, body-flicker behind the target and counter [CANON-ADJACENT]" }
    ],
    mobility: { name: "Body Flicker", input: "Dodge / dash", cost: 0, desc: "quick repositioning teleport (dodge-teleport)" },
    ultimate: { name: "Sage Mode / Gamabunta", input: "Ultimate (full meter) — Neutral / Down", cost: 100, desc: "Neutral: enter Hermit (Sage) Mode (~20s buffs + new specials; neutral Ultimate in Sage Mode becomes Chou Odama Rasengan). Down: Summoning Jutsu — Gamabunta crashes down with a blade strike [CANON]" },
    // SAGE MODE specials (while transformed): Neutral = Senpo: Goemon (oil-fire stream) · Forward = toad-tongue lash ·
    // Back = Hari Jizo (needle guard) · Up = Frog Song (sound-genjutsu stun) · Down = giant-scroll smash.
    combos: [
      { name: "Air Juggle",    sequence: "Up-Attack, Jump, Air, Down-Air", desc: "launch into aerial pressure" },
      { name: "Zone & Punish", sequence: "Forward + Special, then Rasengan on approach", desc: "space with fire, punish the dash-in" },
      { name: "Sage Burst",    sequence: "Ultimate (Sage Mode), then Chou Odama Rasengan", desc: "transform, then unload the giant sphere" }
    ]
  },
  vegeta: {
    type: "Aggressive Saiyan / Ki Burst", energy: "Ki", difficulty: "Medium",
    summary: "A prideful pressure machine with three explosive Ki blasts who scales hard through his own elite transformation line.",
    passive: { name: "Saiyan Pride", effect: "Lands and aerial recoveries are faster, and his Ki specials deal extra damage while his health is below half." },
    basics: [
      { name: "Jab Combo",     input: "Light",                   desc: "fast poke, low knockback" },
      { name: "Power Strike",  input: "Heavy",                   desc: "slow heavy hit with knockback" },
      { name: "Rising Knee",   input: "Up-Attack",               desc: "launcher — starts air combos (also lifts you)" },
      { name: "Air Strike",    input: "Air (jump + Light)",      desc: "quick aerial attack" },
      { name: "Crash Heel",    input: "Down-Air (jump + Heavy)", desc: "downward spike" },
      { name: "Grab",          input: "Grab",                    desc: "grab and throw" }
    ],
    specials: [
      { name: "Galick Gun",      input: "Special",           cost: 30, desc: "powerful purple Ki beam for ranged pressure" },
      { name: "Big Bang Attack", input: "Down + Special",    cost: 25, desc: "explosive Ki ball — cheap, fast burst damage" },
      { name: "Final Flash",     input: "Forward + Special", cost: 40, desc: "concentrated full-screen energy blast; slow startup, huge payoff" }
    ],
    mobility: { name: "Burst Charge", input: "Forward + Special", cost: 15, desc: "aura-fueled forward blitz that closes gaps for offense" },
    ultimate: { name: "Super Saiyan Blue Evolution", input: "Ultimate (full meter)", cost: 100, desc: "advances his elite transformation chain (SSJ → Blue → Blue Evolution → Ultra Ego), spiking damage and speed" },
    combos: [
      { name: "Bread & Butter", sequence: "Forward + Heavy, Heavy, Heavy", desc: "kick command-chain into the launcher (re-tap Heavy on hit), then Galick Gun" },
      { name: "Burst Punish",   sequence: "Heavy, Down + Special",        desc: "knockback into Big Bang Attack" },
      { name: "Air Juggle",     sequence: "Up-Attack, Jump, Air, Air",    desc: "launch into aerial pressure" }
    ]
  },
  piccolo: {
    type: "Namekian Zoner / Control", energy: "Ki", difficulty: "Medium",
    summary: "A patient tactician who walls opponents out with piercing beams and multi-angle Ki balls, then fuses for a stat surge.",
    passive: { name: "Namekian Regeneration", effect: "Slowly regenerates a small amount of health while not attacking or taking damage." },
    basics: [
      { name: "Arm Jab",      input: "Light",                   desc: "extended-reach poke" },
      { name: "Power Strike", input: "Heavy",                   desc: "slow heavy hit with knockback" },
      { name: "Rising Palm",  input: "Up-Attack",               desc: "launcher — starts air combos (also lifts you)" },
      { name: "Air Strike",   input: "Air (jump + Light)",      desc: "quick aerial attack" },
      { name: "Dive Chop",    input: "Down-Air (jump + Heavy)", desc: "downward spike" },
      { name: "Grab",         input: "Grab",                    desc: "grab and throw" }
    ],
    specials: [
      { name: "Special Beam Cannon", input: "Special",        cost: 35, desc: "long-charge piercing beam — punish whiffs from far away" },
      { name: "Hellzone Grenade",    input: "Down + Special", cost: 30, desc: "scatter of homing Ki balls that converge for area control" }
    ],
    mobility: { name: "After-Image Step", input: "Forward + Special", cost: 15, desc: "quick reposition dash to maintain zoning spacing" },
    ultimate: { name: "Fused with Kami", input: "Ultimate (full meter)", cost: 100, desc: "transforms into his fused form, boosting attack, speed, defense, and Ki output" },
    combos: [
      { name: "Zoning Pressure", sequence: "Special (Beam Cannon), poke, Heavy", desc: "single-poke zoner — wall out with beams, convert on the approach (no chained string)" },
      { name: "Zone Trap",      sequence: "Down + Special, Heavy",        desc: "scatter grenades then convert on the trapped foe" }
    ]
  },
  frieza: {
    type: "Ranged Tyrant / Burst", energy: "Ki", difficulty: "Hard",
    summary: "A cruel projectile specialist with three escalating Ki attacks who punishes mistakes brutally and turns Golden to overwhelm.",
    passive: { name: "Emperor's Spite", effect: "Death Beam and ranged specials cost slightly less Ki, rewarding relentless chip pressure from afar." },
    basics: [
      { name: "Tail Jab",     input: "Light",                   desc: "fast whip-tail poke" },
      { name: "Power Strike", input: "Heavy",                   desc: "slow heavy hit with knockback" },
      { name: "Rising Tail",  input: "Up-Attack",               desc: "launcher — starts air combos (also lifts you)" },
      { name: "Air Strike",   input: "Air (jump + Light)",      desc: "quick aerial attack" },
      { name: "Dive Slam",    input: "Down-Air (jump + Heavy)", desc: "downward spike" },
      { name: "Grab",         input: "Grab",                    desc: "grab and throw" }
    ],
    specials: [
      { name: "Death Beam",          input: "Special",           cost: 20, desc: "fast precise finger beam — cheap poke and combo ender" },
      { name: "Nova Strike",         input: "Down + Special",    cost: 30, desc: "diving Ki explosion that closes distance with impact" },
      { name: "Ultimate Death Ball", input: "Forward + Special", cost: 50, desc: "huge slow energy sphere; massive damage on a hard read" }
    ],
    mobility: { name: "Float Dash", input: "Forward + Special", cost: 15, desc: "swift hovering reposition to keep optimal beam range" },
    ultimate: { name: "Golden Frieza", input: "Ultimate (full meter)", cost: 100, desc: "transforms into Golden form for a massive speed and attack boost" },
    combos: [
      { name: "Zoning Pressure", sequence: "Death Beam, poke, Nova Strike", desc: "single-poke ranged tyrant — chip from afar, punish the approach (no chained string)" },
      { name: "Dive Pressure",  sequence: "Down + Special, Light, Light", desc: "Nova Strike approach into close poke string" }
    ]
  },
  cell: {
    type: "Bio-Android Bruiser / Constant Pressure", energy: "Ki", difficulty: "Medium",
    summary: "A durable, high-attack juggernaut who mixes copied Ki blasts with relentless melee and perfects himself for a final-form spike.",
    passive: { name: "Cellular Absorption", effect: "Recovers a small amount of Ki whenever he lands a melee hit, fueling near-constant special pressure." },
    basics: [
      { name: "Jab Combo",    input: "Light",                   desc: "fast poke, slightly heavier than most" },
      { name: "Power Strike", input: "Heavy",                   desc: "slow heavy hit with strong knockback" },
      { name: "Rising Kick",  input: "Up-Attack",               desc: "launcher — starts air combos (also lifts you)" },
      { name: "Air Strike",   input: "Air (jump + Light)",      desc: "quick aerial attack" },
      { name: "Dive Kick",    input: "Down-Air (jump + Heavy)", desc: "downward spike" },
      { name: "Grab",         input: "Grab",                    desc: "grab and throw" }
    ],
    specials: [
      { name: "Kamehameha",       input: "Special",        cost: 30, desc: "copied Ki beam for ranged control" },
      { name: "Solar Kamehameha", input: "Down + Special", cost: 40, desc: "stronger charged beam; slow but devastating" }
    ],
    mobility: { name: "Zanzoken Dash", input: "Forward + Special", cost: 15, desc: "afterimage rush that closes in for melee pressure" },
    ultimate: { name: "Perfect Cell", input: "Ultimate (full meter)", cost: 100, desc: "transforms into Perfect form for max attack, speed, and Ki regeneration" },
    combos: [
      { name: "Bread & Butter", sequence: "Light, Light, Heavy, Special", desc: "core string into Kamehameha" },
      { name: "Air Juggle",     sequence: "Up-Attack, Jump, Air, Air",    desc: "launch into aerial pressure" },
      { name: "Charge Punish",  sequence: "Heavy, Down + Special",        desc: "knockback into Solar Kamehameha" }
    ]
  },

  // ── NARUTO ───────────────────────────────────────────────────
  naruto: {
    type: "Versatile Ninja / Transformations", energy: "Chakra", difficulty: "Medium",
    summary: "A flexible fighter who blends a close-range Rasengan, swarming shadow clones, and a Sage-to-Baryon transformation chain.",
    passive: { name: "Nine-Tails Stamina", effect: "Regenerates Chakra slightly faster than most fighters, supporting frequent special use." },
    basics: [
      { name: "Jab Combo",     input: "Light",                   desc: "fast poke, low knockback" },
      { name: "Power Strike",  input: "Heavy",                   desc: "slow heavy hit with knockback" },
      { name: "Rising Kick",   input: "Up-Attack",               desc: "launcher — starts air combos (also lifts you)" },
      { name: "Air Strike",    input: "Air (jump + Light)",      desc: "quick aerial attack" },
      { name: "Dive Heel",     input: "Down-Air (jump + Heavy)", desc: "downward spike" },
      { name: "Grab",          input: "Grab",                    desc: "grab and throw" }
    ],
    specials: [
      { name: "Rasengan",           input: "Special",        cost: 35, desc: "close-range spiraling chakra sphere for big damage" },
      { name: "Shadow Clone Blast", input: "Down + Special", cost: 25, desc: "sends chasing clones — pressure and cover for approach" }
    ],
    mobility: { name: "Body Flicker", input: "Forward + Special", cost: 15, desc: "ninja dash that rushes in to set up Rasengan" },
    ultimate: { name: "Sage Mode", input: "Ultimate (full meter)", cost: 100, desc: "advances his transformation chain (Sage → KCM → Baryon), boosting damage and speed" },
    combos: [
      { name: "Bread & Butter", sequence: "Light, Light, Heavy, Special", desc: "core string into Rasengan" },
      { name: "Clone Cover",    sequence: "Down + Special, Forward + Special, Special", desc: "clones into Body Flicker into Rasengan" },
      { name: "Air Juggle",     sequence: "Up-Attack, Jump, Air, Air",    desc: "launch into aerial pressure" }
    ]
  },

  sakura: {
    type: "Medic Rushdown / Support", energy: "Chakra", difficulty: "Medium",
    summary: "Tsunade's apprentice — chakra-enhanced strikes, a thrown kunai, a summoned Katsuyu wall, and the Byakugou Seal for self-sustain, below the Naruto-universe power ceiling.",
    passive: { name: "Strength of a Hundred", effect: "Monstrous chakra control — durable medic with enhanced-strength normals and the Byakugou reserve." },
    basics: [
      { name: "Jab Combo",    input: "Light",                   desc: "fast enhanced-strength punch string" },
      { name: "Power Strike", input: "Heavy",                   desc: "committed chakra-smash with knockback" },
      { name: "Rising Kick",  input: "Up-Attack",               desc: "launcher — starts air combos (high kick)" },
      { name: "Air Strike",   input: "Air (jump + Light)",      desc: "quick aerial attack" },
      { name: "Dive Spike",   input: "Down-Air (jump + Heavy)", desc: "downward aerial spike" },
      { name: "Grab",         input: "Grab",                    desc: "grab and throw" }
    ],
    specials: [
      { name: "Shannaro Rush",         input: "Special",            cost: 22, desc: "chakra-enhanced close-range punch string" },
      { name: "Heaven-Spin Kick",      input: "Forward + Special",  cost: 24, desc: "advancing rising crescent kick (launcher)" },
      { name: "Cherry-Blossom Impact", input: "Up + Special",       cost: 26, desc: "committed overhead chakra strike" },
      { name: "Byakugou Seal",         input: "Back + Special",     cost: 45, desc: "self-heal — can't start at full HP, interrupted by any hit, 3 uses/round" },
      { name: "Summoning: Katsuyu",    input: "Down + Special",     cost: 34, desc: "summon a slug wall that shoves + absorbs a blow (brief i-frames)" },
      { name: "Kunai Throw",           input: "Air + Special",      cost: 18, desc: "thrown kunai projectile" }
    ],
    ultimate: { name: "Daichi no Sakebi", input: "Ultimate (full meter)", cost: 100, desc: "gather full chakra → a screen-wide cherry-petal storm in 3 escalating pulses" },
    combos: [
      { name: "Poke into Rush", sequence: "Light, Special",            desc: "jab into Shannaro Rush" },
      { name: "Launch Juggle",  sequence: "Up-Attack, Jump, Air, Air", desc: "high-kick launcher into aerial pressure" }
    ]
  },

  hinata: {
    type: "Gentle-Fist Technician", energy: "Chakra", difficulty: "Medium",
    summary: "The Byakugan princess of the Hyūga — a precise, agile Gentle-Fist (Jūken) fighter who seals chakra points with pinpoint palm strikes. Her directional specials are the Eight Trigrams techniques (Sixty-Four Palms rush, Mountain Crusher, Protective guard, Rotation sphere) plus a Byakugan buff. The Twin Lion Fists ultimate lands in Phase 3.",
    passive: { name: "Byakugan + Gentle Fist", effect: "The Hyūga dōjutsu lets Hinata seal tenketsu — her Sixty-Four Palms / Mountain Crusher palm hits DRAIN the foe's chakra. Down+Special activates the Byakugan buff (+special damage + chakra regen)." },
    basics: [
      { name: "Palm Jab String", input: "Light",                   desc: "fast close-range Gentle-Fist palm combo" },
      { name: "Chakra Palm",     input: "Heavy",                   desc: "committed chakra palm strike with knockback" },
      { name: "Rising Palm",     input: "Up-Attack",               desc: "launcher — rising chakra-arc strike, starts air combos" },
      { name: "Air Palm",        input: "Air (jump + Light)",      desc: "aerial Gentle-Fist palm" },
      { name: "Slam Spike",      input: "Down-Air (jump + Heavy)", desc: "downward aerial slam" }
    ],
    specials: [
      { name: "Sixty-Four Palms",      input: "Special",          cost: 30, desc: "Juukenhou Hakke Rokujuuyon Shou — advancing 8-hit palm rush that SEALS chakra (drains foe's meter); trigram-field FX [CANON]" },
      { name: "Mountain Crusher",      input: "Forward + Special", cost: 28, desc: "Hakke Hasangeki — advancing double-palm thrust, big knockback + chakra seal [CANON]" },
      { name: "Protective 64 Palms",   input: "Back + Special",    cost: 26, desc: "Shugo Hakke Rokujuuyonshou — spinning i-frame guard that unleashes a RAPID 12-hit palm barrage + chakra seal, ending with a knockback palm [CANON]" },
      { name: "Rotation Sphere",       input: "Up + Special",      cost: 24, desc: "Hakkesho Guuten — rotating chakra sphere, deflects projectiles + radial push [CANON-ADJACENT]" },
      { name: "Byakugan",              input: "Down + Special",    cost: 18, desc: "~5s buff: +18% special damage + chakra regen; pulse-ring FX [CANON-ADJACENT]" }
    ],
    passiveNote: "Gentle Fist drain: her Sixty-Four Palms / Mountain Crusher palm hits also seal the foe's chakra (drain their meter).",
    ultimate: { name: "Juuhou Soshiken", input: "Ultimate (full meter)", cost: 100, desc: "Gentle Step Twin Lion Fists — twin lion-head chakra fists deliver a guaranteed Gentle-Fist barrage (~198 dmg + chakra seal); i-frames during the cast, 25% on block [CANON]" },
    combos: [
      { name: "Launch Juggle", sequence: "Up-Attack, Jump, Air, Air", desc: "rising-palm launcher into aerial pressure" }
    ]
  },

  gaara: {
    type: "Sand Zoner / Defensive Tank", energy: "Sand", difficulty: "Medium",
    summary: "Gaara of the Desert — the Fifth Kazekage. A durable, slow SAND zoner who fights at range and turtles behind his gourd sand. His ground sand wave, rising sand spikes and sand-bullet throw control space; his specials bind (Sand Coffin → Burial), zone (Sand Tsunami), guard (Sand Dome) and dodge (Sand Shunshin), backed by the passive Ultimate Defense + Sand Armor. The Sabaku Taisou burial ultimate lands in Phase 3 and the One-Tail Shukaku summon in Phase 4.",
    passive: { name: "Shield of Sand", effect: "Automatic sand defence rises from the gourd with no hand sign. Holding Block raises the Sand Shield wall. ULTIMATE DEFENSE: while standing still with high Sand, the first incoming projectile is auto-stopped by a sand burst (costs Sand). SAND ARMOR: while Sand is high, incoming damage is reduced — each hit spends Sand to absorb it." },
    basics: [
      { name: "Sand Fist",      input: "Light",                   desc: "close sand-fist jab string" },
      { name: "Sand Wave",      input: "Heavy",                   desc: "advancing ground sand wave — long reach, big knockback" },
      { name: "Sand Spikes",    input: "Up-Attack",               desc: "launcher — rising sand spikes, starts air combos" },
      { name: "Sand Whip",      input: "Air (jump + Light)",      desc: "aerial sand-whip arc" },
      { name: "Sand Slam",      input: "Down-Air (jump + Heavy)", desc: "downward aerial sand slam" },
      { name: "Low Sand Sweep", input: "Crouch + Light",          desc: "low sweeping sand poke" }
    ],
    specials: [
      { name: "Sand Coffin",   input: "Special",           cost: 30, desc: "Sabaku Kyuu — sand hands rise under the foe and BIND; press Special again in the window for Sabaku Sousou (Sand Burial) damage [CANON]" },
      { name: "Sand Tsunami",  input: "Forward + Special", cost: 28, desc: "a travelling wave of sand surges forward (his sand wave, scaled up) [CANON]" },
      { name: "Sand Dome",     input: "Back + Special",    cost: 24, desc: "sand closes into a brief all-direction guard — i-frames + radial shove (cooldown) [CANON-ADJACENT]" },
      { name: "Sand Shunshin", input: "Up + Special",      cost: 18, desc: "short sand-flicker dodge-teleport (retreat) with i-frames [CANON-ADJACENT]" },
      { name: "Sand Bullet",   input: "Down + Special",    cost: 14, desc: "flings a compressed sand ball — a basic zoning projectile; ground / air / crouch pose [CANON-ADJACENT]" }
    ],
    passiveNote: "SHUKAKU — DOWN + ULTIMATE (full meter) summons the giant One-Tail ally: it rises behind Gaara while he CHANNELS (locked in place, still hittable). While Shukaku is out, Gaara's specials RE-ROUTE: Special = Sand Volley (6 sand balls) · Fwd+Special = Shukaku Swipe (giant arm, launches) · Back+Special = Sand Shuriken (4 shuriken) · Down+Special = Pyramid Seal (bind → damage); and ULTIMATE = Tailed Beast Ball (huge, ENDS the summon). Shukaku ends on 3 clean hits on Gaara, the ~12s timer, or pressing Block — always playing its LOSE collapse. (A One-Tail gauge above Gaara still builds as flavor.)",
    ultimate: { name: "Sabaku Taisou", input: "Ultimate (full meter)", cost: 100, desc: "Giant Sand Burial — a 砂瀑大葬 kanji cut-in, then sand ripples → giant hands → engulfing dome collapses on the foe, then a kneeling ground burst. Guaranteed ~197 dmg, 25% on block [CANON]" },
    combos: [
      { name: "Launch Juggle", sequence: "Up-Attack, Jump, Air, Air", desc: "sand-spike launcher into aerial pressure" }
    ]
  },

  // Gon Freecss (hunter_x_hunter) — AmandioHype re-skin + deeper Jajanken kit. Move list GROWS per phase:
  // Phase 2 = Jajanken CHANT + Rod/Ren/Fury/Ground Breaker. Phase 3 adds the directional ULTIMATES
  // (Full-Chant / Gon & Killua / The Vow + "THE PRICE" no-Nen lockout). combat.js untouched.
  gon: {
    type: "Balanced Nen Brawler", energy: "Nen", difficulty: "Medium",
    summary: "Gon Freecss — the bright, stubborn Rookie Hunter. A durable all-rounder whose identity is the JAJANKEN CHANT: hold Special to chant up to 3 stages (the charge rings; \"JAN…/KEN…\"), then RELEASE a direction to pick the hand — Forward = ROCK (Enhancer fist, his strongest, guard-crushing), Up = SCISSORS (transmuted Nen blade, rising anti-air), Neutral/Back = PAPER (Emission aura-ball projectile). Getting HIT cancels the chant (its canon weakness). \"CALLED IT!\" rewards reading the foe (+20% + a manga cut-in): Rock vs a blocker, Scissors vs an airborne foe, Paper vs a distant foe. Rounded out by the Fishing Rod Snag (meter steal), Ren (damage buff), Fury Dash (armor) and Ground Breaker (crater).",
    passive: { name: "Jajanken", effect: "HOLD Special to chant (3 stages, hit cancels it); RELEASE + direction picks the hand (Fwd=Rock / Up=Scissors / Neutral-Back=Paper). Damage scales with the stage; a hand that COUNTERS the opponent's state triggers \"CALLED IT!\" (+20% + cut-in)." },
    basics: [
      { name: "Jab",          input: "Light",                   desc: "quick forward punch (impact rings)" },
      { name: "Strong Strike",input: "Heavy",                   desc: "committed forward strike" },
      { name: "Somersault Kick",input: "Up-Attack",             desc: "launcher — rising gold-Nen somersault, an anti-air" },
      { name: "Air Punch",    input: "Air (jump + Light)",      desc: "neutral aerial" },
      { name: "Rock Throw Dive",input: "Down-Air (jump + Heavy)",desc: "aerial rock-throw dive" }
    ],
    specials: [
      { name: "Jajanken — ROCK",     input: "HOLD Special → release Forward",      cost: "40/50/60", desc: "Enhancer fist — his biggest, guard-crushing hit. Damage climbs per chant stage [CANON]" },
      { name: "Jajanken — SCISSORS", input: "HOLD Special → release Up",           cost: 30, desc: "transmuted Nen blade — a rising multi-hit anti-air launcher (~70% of Rock) [CANON]" },
      { name: "Jajanken — PAPER",    input: "HOLD Special → release Neutral/Back", cost: "24/30/36", desc: "Emission aura-ball — a long-range Nen projectile (~70% of Rock) [CANON]" },
      { name: "Fishing Rod Snag",    input: "Down + Light",      cost: 16, desc: "hooks the foe, reels them in and STEALS ~10% of their meter (a special taunt vs Hisoka) [CANON-ADJACENT]" },
      { name: "Ren",                 input: "Down + Heavy",      cost: 24, desc: "Nen aura pillar → a 5-second damage buff (cooldown) [CANON]" },
      { name: "Fury Dash",           input: "Back + Heavy",      cost: 22, desc: "red anger-aura armored lunge — shrugs one projectile/hit [CANON-ADJACENT]" },
      { name: "Ground Breaker",      input: "Forward + Light",   cost: 34, desc: "a leaping Rock that slams into a crater + rock debris [CANON-ADJACENT]" }
    ],
    ultimate: { name: "Jajanken Ultimates (directional)", input: "Ultimate (100 Nen) — Neutral / Up / Down", cost: 100, desc: "NEUTRAL = Full-Chant Jajanken (manga chant cut-in → one giant gold blast) · UP = Gon & Killua (Killua appears, charges the lightning orb, Gon's Rock launches it) · DOWN = THE VOW (once per match, only below 30% HP): become giant Adult Gon for ~10s — massive damage + light armor, movement-locked; its adult Rock blast ends the form → \"THE PRICE\": NO NEN for the rest of the round (meter locked at 0, every special & ultimate disabled, normals only). Refused during KO / Brutality / Domain / rewind. [CANON]" },
    combos: [
      { name: "Rush", sequence: "Forward + Heavy, Heavy (on hit)", desc: "rush1 flurry → rush2 launching finisher (cancel-on-hit)" }
    ]
  },

  // Meruem — "The King Who Learned" — NEW additive fighter (hunter_x_hunter). Move list GROWS per phase;
  // Phase 1 = normals (tail kit) + win/lose/intro + plumbing. Specials (P2), Gungi Mind/Never Pushed/Final
  // Hours (P3), Aura Synthesis/Royal Feast/Winged Ascension/Rage Blast (P4) add rows later. combat.js untouched.
  meruem: {
    type: "Adaptive Rushdown / Emitter", energy: "Aura", difficulty: "Hard",
    summary: "Meruem, the Chimera Ant King — a top-tier adaptive bruiser who LEARNS the opponent mid-match. His claw string and tail swipes pressure up close while aura rounds zone at range; his specials rush (King's Lunge), zone (Aura Bullet, Tail Aura Rush), read (Gungi Mind Stance counter/absorb) and scan (Photon Field). The passive GUNGI MIND adapts to repeated moves (−30% + a one-time tail auto-parry), NEVER PUSHED grants Evolution stacks from big combos (+speed/+damage), and FINAL HOURS awakens below 20% HP. At full Aura Synthesis, DOWN+Ultimate is ROYAL FEAST — heal + a timed Winged Ascension ending in the Rage Blast beam. Specials wire in Phase 2; passives in Phase 3; the Synthesis/Feast systems in Phase 4.",
    passive: { name: "Gungi Mind / Never Pushed / Final Hours", effect: "GUNGI MIND [CANON]: hits are counted per opponent move; at 3 of the same move it deals −30% to Meruem and his Defense auto-parries it ONCE with a tail counter (READ), then the count drops to 2. NEVER PUSHED [CANON]: a single combo dealing ≥25% of max HP grants an Evolution stack — +5% speed & +5% damage each, max 3/match, kept across rounds, aura brightens per stack. FINAL HOURS [ORIGINAL]: when HP first drops below 20%, a short flare → +15% damage + a slow poison drain that can NEVER take him below 1 HP." },
    basics: [
      { name: "Claw String",   input: "Light",                   desc: "quick close claw-jab string (B family)" },
      { name: "Tail Swipe",    input: "Heavy",                   desc: "heavy sweeping tail swipe — long reach, big knockback (Y family)" },
      { name: "Tail Upper",    input: "Up-Attack",               desc: "launcher — rising tail-upper, starts air combos (Y+Up)" },
      { name: "Aerial Claw",   input: "Air (jump + Light)",      desc: "aerial claw strike (Jump+B)" },
      { name: "Spinning Tail", input: "Down-Air (jump + Heavy)", desc: "downward spinning-tail dive (Jump+Y)" }
    ],
    specials: [
      { name: "Aura Bullet",       input: "Special (HOLD to charge)", cost: 18, desc: "fires a compressed purple aura round; HOLD charges a heavier variant [ORIGINAL — sheet's non-canon emitter blast] (Phase 2)" },
      { name: "King's Lunge",      input: "Forward + Special",        cost: 26, desc: "low ant-dash → flip → strike rush (6-Koma X) [CANON-ADJACENT] (Phase 2)" },
      { name: "Tail Aura Rush",    input: "Down + Special",           cost: 24, desc: "a low aura-wreathed tail rush [ORIGINAL — sheet's non-canon tail rush] (Phase 2)" },
      { name: "Gungi Mind Stance", input: "Back + Special",           cost: 16, desc: "a brief read — a landed hit is answered by the tail lance; an incoming projectile is ABSORBED into the Aura Synthesis gauge [CANON] (Phase 2)" },
      { name: "Photon Field",      input: "Up + Special",             cost: 34, desc: "scatters code-drawn aura photons across the stage (~4s); while active the foe's NEXT special NAME is read on-screen the instant they input it [CANON-ADJACENT] (Phase 2)" }
    ],
    passiveNote: "AURA SYNTHESIS gauge [CANON] fills from hits landed + projectiles absorbed by Gungi Mind Stance. ROYAL FEAST — DOWN + ULTIMATE at full Synthesis [CANON]: menace cut-in → flare → heal 15% max HP → WINGED ASCENSION (~10s flight form): Fwd+Special = winged dive strike, and Neutral ULTIMATE = RAGE BLAST (charge dots → bursts → a stage-long beam; huge damage; firing it ENDS the form). Cinematics (Ant King's Onslaught, Royal Feast, Final Hours) refuse during KO / Brutality / Domain / rewind. (Phases 3-4.)",
    ultimate: { name: "Ant King's Onslaught / Royal Feast", input: "Ultimate (neutral / Down at full Synthesis)", cost: 100, desc: "NEUTRAL = Ant King's Onslaught (menace-panel cut-in → 6-Koma X rush → aura-flash barrage → tail finisher) [CANON-ADJACENT]. DOWN at full Aura Synthesis = Royal Feast (heal + Winged Ascension → Rage Blast beam) [CANON]" },
    combos: [
      { name: "Launch Juggle", sequence: "Up-Attack, Jump, Air, Air", desc: "tail-upper launcher into aerial pressure" }
    ]
  },

  // Shizuku Murasaki ("The Cleaner", Phantom Troupe #8) — NEW additive fighter. Move list GROWS per phase;
  // Phase 1 = normals + the Blinky-belly rule. The five Blinky Specials + Belly system wire in Phase 2;
  // Bloodletting / Spring Cleaning ultimates in Phase 3. Energy label "Aura". Canon labels on every move.
  shizuku: {
    type: "Defensive Absorber / Conjurer", energy: "Aura", difficulty: "Medium",
    summary: "Shizuku of the Phantom Troupe conjures BLINKY, a vacuum that swallows any NON-LIVING thing (regardless of size) but can never devour living beings — she uses it to clear the battlefield, disarm foes and pull weapons from their hands. A patient, defensive absorber: mid HP, high defense, slightly below-average speed. BLINKY'S BELLY [ORIGINAL storage / CANON-ADJACENT eating]: blocking a PROJECTILE with the Blinky guard EATS it (no chip) and stores it (max 3, oldest dropped first); shown as 3 belly pips by her HUD. FORGETFUL [CANON]: each stored item is lost after ~8s (\"...I forgot.\"), and losing a round empties the belly. Only projectiles are eaten — summons and fighters are living and are never swallowed. (Bloodletting / Spring Cleaning ultimates arrive in Phase 3.)",
    passive: { name: "Blinky's Belly / Forgetful", effect: "Guarding a PROJECTILE with the Blinky shield eats it instead of taking chip and stores it in Blinky's belly (max 3, oldest first; 3 HUD pips). Each item is forgetfully lost after ~8s (\"...I forgot.\") and the belly empties on a round loss. Living things (summons, the opponent) are never eaten. [ORIGINAL storage + CANON-ADJACENT eating / CANON forgetful trait]." },
    basics: [
      { name: "Jab String",   input: "Light",                   desc: "quick close jab string (B family)" },
      { name: "Heavy Strike", input: "Heavy",                   desc: "committed strike with knockback (Y family)" },
      { name: "Rising Hit",   input: "Up-Attack",               desc: "launcher — rising upward swing, starts air combos (Y+Up)" },
      { name: "Aerial Jab",   input: "Air (jump + Light)",      desc: "neutral aerial strike (Jump+B)" },
      { name: "Air Smash",    input: "Down-Air (jump + Heavy)", desc: "downward aerial strike (Jump+Y)" }
    ],
    specials: [
      { name: "Phantom Jab Rush", input: "Special",           cost: 18, desc: "cheap, fast Nen-fist lunge rush — no Blinky (2-Koma) [CANON-ADJACENT]" },
      { name: "Blinky Pull",      input: "Forward + Special",  cost: 28, desc: "suction cone — eats projectiles in the cone into the belly, pulls the OPPONENT to point-blank then bounces them off the nozzle (\"can't eat living things\") → free combo starter (4-Koma A) [CANON]" },
      { name: "Blinky Smash",     input: "Back + Special",     cost: 24, desc: "heavy blunt Blinky swing + impact puffs; launcher (4-Koma B) [CANON-ADJACENT]" },
      { name: "Belly Spit",       input: "Down + Special",     cost: 12, desc: "fires the OLDEST stored projectile back as her own — the original projectile's visuals & damage; empty belly = a short puff feint [ORIGINAL]" },
      { name: "Disarm",           input: "Up + Special",       cost: 22, desc: "close-range suction; on contact LOCKS the opponent's projectile specials for ~3s (\"DISARMED\") — pushes the foe's projectile-specials onto the generic disabledSpecials hook + Blinky vacuums any projectile they deploy in the window (4-Koma A) [CANON]" }
    ],
    ultimate: { name: "Bloodletting / Spring Cleaning", input: "Ultimate (neutral / Down)", cost: 100, desc: "NEUTRAL = Bloodletting (cut-in → Blinky combo → stylized blood-draw; heals Shizuku 40% of damage dealt, cap 12% max HP) [CANON-ADJACENT]. DOWN = Spring Cleaning (hose barrage sweep → removes every opponent PROJECTILE on screen (first 3 into the belly) + opponent-owned placed stage objects via the engine's generic lists) [CANON]. (Phase 3.)" },
    combos: [
      { name: "Launch Juggle", sequence: "Up-Attack, Jump, Air, Air", desc: "rising-hit launcher into aerial pressure" }
    ]
  },

  // Shisui & Itachi (Kids) — NEW additive fighter. Kid Shisui is the body; Kid Itachi is an assist only.
  shisui_itachi_kids: {
    type: "Child Rushdown / Assist", energy: "Chakra", difficulty: "Medium",
    summary: "Shisui & Itachi (Kids) — the two prodigies as kids. Fast, fragile Kid Shisui (lowest HP, top-end speed) throws kunai, body-flickers through foes, and flashes a short Sharingan genjutsu; Kid Itachi is an assist-only partner who flickers in to throw kunai and can DEFLECT a thrown kunai into the opponent's blind spot. Every assist or deflect that lands fills a TRAINING BOND; a full bond unleashes the Twin Flicker ultimate.",
    passive: { name: "Kid Body Flicker", effect: "Shisui of the Body Flicker in miniature — his dash is a short shunshin with a streak after-image, and he carries 2 regenerating flicker charges." },
    basics: [
      { name: "Combo String", input: "Light",                   desc: "quick kid taijutsu string" },
      { name: "Committed Swing", input: "Heavy",                 desc: "slower, harder knockback strike" },
      { name: "Rising Flurry", input: "Up-Attack",               desc: "launcher — rising flurry, starts air combos" },
      { name: "Air Attack",    input: "Air (jump + Light)",      desc: "neutral aerial" },
      { name: "Diving Kunai",  input: "Down-Air (jump + Heavy)", desc: "head-down dive strike" }
    ],
    specials: [
      { name: "Kunai Throw",    input: "Special (Neutral/Back)", cost: 14, desc: "Shisui throws a kunai. RE-PRESS with a kunai still in flight → BLIND-SPOT SHURIKEN: Kid Itachi flips in overhead and bats it into the opponent's blind spot (above/behind, +25% dmg). Max one deflect per kunai [CANON-ADJACENT]" },
      { name: "Flicker Rush",   input: "Forward + Special",      cost: 20, desc: "Body-Flicker gap-closer — Shisui streaks THROUGH the opponent with a strike [CANON]" },
      { name: "Genjutsu Flash", input: "Up + Special",           cost: 18, desc: "short-range Sharingan flash — a white burst that FREEZES the opponent briefly (chip on block) [CANON-ADJACENT]" },
      { name: "Itachi Assist",  input: "Down + Special",         cost: 26, desc: "Kid Itachi flickers in, throws a kunai, and flickers out (cooldown). A landing assist fills the Training Bond [CANON]" }
    ],
    passiveNote: "TRAINING BOND — the meter (5 pips above Shisui's head) fills +1 each time an Itachi ASSIST or a BLIND-SPOT DEFLECT kunai LANDS a clean hit. A FULL bond is the resource for the Twin Flicker ultimate (chakra is NOT required for it).",
    ultimate: { name: "Twin Flicker", input: "Ultimate (needs FULL Training Bond)", cost: 0, desc: "Neutral Ultimate, gated on a FULL Training Bond (not chakra): a two-prodigies cut-in, then both boys flicker around the opponent — Shisui strikes from four after-images and Itachi's blind-spot kunai rain in — ending on a back-to-back pair pose. ~142 guaranteed, i-frames throughout. Refused during KO / Domain / the Rick Prime rewind [ORIGINAL]" },
    combos: [
      { name: "Flicker Juggle", sequence: "Up-Attack, Jump, Air", desc: "rising flurry into a quick aerial" }
    ]
  },

  // Kakashi (ANBU) — NEW additive fighter. Move list GROWS per phase; Phase 1 = normals + Body Flicker.
  // Sharingan toggle + Raikiri (P2), Ninken/Read/Genjutsu (P3), Copy-Ninja/Mangekyou/Kamui (P4) add rows later.
  kakashi_anbu: {
    type: "Technical Shinobi / Rushdown", energy: "Chakra", difficulty: "Hard",
    summary: "Teen-era ANBU Hatake Kakashi — a fast, technical, lower-HP shinobi who fights with the tanto and Sharingan trickery. His Y-combo tanto string, rising kick launcher and diving aerials pressure up close; the Body Flicker (shunshin) teleport-dodge repositions with i-frames. The Sharingan toggle, Raikiri, Ninken summon, Sharingan Read counter, Genjutsu stun, Copy Ninja, and the Mangekyō→Kamui awakening arrive across later phases.",
    passive: { name: "Sharingan (ANBU)", effect: "Charge-TAP toggles the Sharingan (code-drawn red eye + afterimage aura). It drains Chakra while active and makes Raikiri TRACK the foe; at 0 Chakra it shuts off and Kakashi is briefly FATIGUED (slower). (Sharingan also gates Read + Genjutsu in Phase 3.)" },
    basics: [
      { name: "Tanto Slash",    input: "Light",                   desc: "Y-combo opener — quick tanto slash string" },
      { name: "Tanto Finisher", input: "Heavy",                   desc: "committed Y-combo finisher with an orange blade arc" },
      { name: "Rising Kick",    input: "Up-Attack",               desc: "launcher — rising overhead kick, starts air combos" },
      { name: "Diving Strike",  input: "Air (jump + Light)",      desc: "aerial diving tanto strike" },
      { name: "Air Slam",       input: "Down-Air (jump + Heavy)", desc: "downward aerial strike (reuses the diving art)" },
      { name: "Low Slash",      input: "Crouch + Light",          desc: "low sliding tanto poke" }
    ],
    specials: [
      { name: "Sharingan",      input: "Charge (tap)",            cost: 0,  desc: "toggle the Sharingan — drains Chakra while active, makes Raikiri TRACK; at 0 Chakra it shuts off + brief fatigue [CANON]" },
      { name: "Body Flicker",   input: "Forward + Special",       cost: 12, desc: "Shunshin no Jutsu — a short forward teleport-dodge with brief i-frames (teleport art) [CANON]" },
      { name: "Raikiri",        input: "Neutral + Special (charge-hold)", cost: 30, desc: "Lightning Blade — teleport-in → HOLD Special to charge in the loop (more damage, capped) → release to DASH + thrust. Sharingan ON tracks the foe; OFF goes straight and can whiff [CANON]" },
      { name: "Kuchiyose: Ninken (Tsuiga)", input: "Down + Special", cost: 40, desc: "hand seals → the dog-pack bursts under the foe and PINS them (rooted + damage ticks) → Bull bite → dismissal smoke. Sharingan ON = longer pin [CANON]" },
      { name: "Sharingan Read",  input: "Back + Special (needs Sharingan)", cost: 16, desc: "a short COUNTER window — if the foe attacks inside it, Kakashi Body Flickers behind them and slashes (Y+Run frames). Cooldown [CANON]" },
      { name: "Sharingan Genjutsu", input: "Up + Special (needs Sharingan)", cost: 22, desc: "a close-range stare that briefly STUNS the foe (code-drawn tomoe swirl). Cooldown [CANON-ADJACENT]" }
    ],
    passiveNote: "COMPLETE (all 4 phases). The Ultimate is DIRECTIONAL — neutral = Full-Charge Raikiri · Down = COPY NINJA (needs Sharingan + the foe fired a projectile in the last ~3s → mirror ONE copy; else no-op) · Up = KAMUI RIFT (only after the Mangekyō AWAKENING). MANGEKYŌ AWAKENING is automatic ONCE per round: at ≤25% HP with the Sharingan ON, a red-flash cut-in + Mangekyō pattern unlocks Kamui Rift until the round ends. KAMUI RIFT opens a spatial distortion at the foe (damage over a moment), then Kakashi is EXHAUSTED — Chakra to 0 + slowed ~2s. Back/Up Special still REQUIRE the Sharingan. Cinematics refuse during KO / Brutality / Domain / rewind.",
    ultimate: { name: "Raikiri / Copy Ninja / Kamui Rift", input: "Ultimate (neutral / Down / Up)", cost: 100, desc: "NEUTRAL = Full-Charge Raikiri (illustration cut-in, full charge-loop → guaranteed tracking thrust, ~198 EFF, half on block). DOWN = Copy Ninja (mirror the foe's recent projectile once; needs Sharingan + copy-ready). UP = Kamui Rift (spatial distortion DoT at the foe; only after the Mangekyō awakening, then EXHAUSTION) [CANON / CANON-ADJACENT]" },
    combos: [
      { name: "Launch Juggle", sequence: "Up-Attack, Jump, Air, Air", desc: "rising-kick launcher into aerial pressure" }
    ]
  },

  kakashi_war: {
    type: "Technical Shinobi / Kamui Specialist", energy: "Chakra", difficulty: "Hard",
    summary: "War-arc \"Kamui\" Hatake Kakashi — a top-band technical shinobi built toward Obito's Gift and the Perfect Susanoo. His Attack-Combo kunai string, rising-kick launcher and Strong variants pressure up close (the Strong-Down slash pops a Ninken from the ground); the Raikiri (ground OR air) charge-thrust and the Kawarimi substitution guard-escape are his Phase-1 tools. The Sharingan, long-range Kamui, Kamui-Raikiri ult, Doton: Tsuiga, Copy Ninja, Sennen Goroshi (P2), Frog Henge + skins (P3), Obito's Gift (P4) and Perfect Susanoo (P5) arrive across later phases.",
    passive: { name: "Sharingan (Kamui)", effect: "Charge-TAP toggles the Sharingan (code-drawn red eye + afterimage aura). It drains Chakra while active and makes Raikiri TRACK the foe; at 0 Chakra it shuts off and Kakashi is briefly FATIGUED. It also GATES the long-range Kamui + Copy Ninja (Sennen launches on a cross-up regardless)." },
    basics: [
      { name: "Kunai Combo",   input: "Light",                   desc: "Attack-Combo opener — quick kunai slash string" },
      { name: "Strong Lunge",  input: "Heavy",                   desc: "committed forward lunging Strong combo" },
      { name: "Rising Kick",   input: "Up-Attack",               desc: "launcher — rising Strong kick, starts air combos" },
      { name: "Air Combo",     input: "Air (jump + Light)",      desc: "aerial diving kunai slash" },
      { name: "Air Strong",    input: "Air + Heavy",             desc: "the neutral Strong performed airborne" },
      { name: "Down Slash",    input: "Crouch + Light",          desc: "low Strong slash — pops a single Ninken from the ground (visual)" }
    ],
    specials: [
      { name: "Raikiri",       input: "Neutral + Special (charge-hold, GROUND or AIR)", cost: 30, desc: "Lightning Blade — HOLD Special to charge (more damage, capped) → release to DASH + thrust, on the ground or in the air. Sharingan ON tracks the foe; OFF goes straight and can whiff [CANON]" },
      { name: "Kawarimi",      input: "Back + Special",          cost: 14, desc: "Substitution — a guard-escape: swap with a log + smoke and reappear BEHIND the attacker with brief i-frames. Cooldown [CANON]" },
      { name: "Kamui",         input: "Forward + Special (needs Sharingan)", cost: 44, desc: "long-range spatial rip — the Kamui swirl opens at the foe (grow → twist → collapse) for damage + a brief warp stun [CANON]" },
      { name: "Doton: Tsuiga", input: "Down + Special",         cost: 40, desc: "ground crack → the Ninken burst up and PIN the foe (rooted + damage ticks) → smoke [CANON]" },
      { name: "Sennen Goroshi",input: "Up + Special",           cost: 10, desc: "a crouch-lunge poke; light damage, and from behind (cross-up) it LAUNCHES high [CANON]" },
      { name: "Sharingan",     input: "Charge (tap)",           cost: 0,  desc: "toggle the Sharingan — drains Chakra, makes Raikiri TRACK, gates Kamui + Copy Ninja; at 0 Chakra it shuts off + brief fatigue [CANON]" },
      { name: "Frog Henge",    input: "Crouch + Charge (tap)",  cost: 0,  desc: "Henge no Jutsu (gag) — smoke → turn into a frog: a small, LOW hurtbox that ducks highs and can hop/jump but CANNOT attack; any hit or any attack-button press pops you back in smoke. Frog palettes match the 4 skins [CANON-ADJACENT]" }
    ],
    passiveNote: "BUILD COMPLETE (5 phases). OBITO'S GIFT + PERFECT SUSANOO. The ultimate is DIRECTIONAL — NEUTRAL = KAMUI RAIKIRI (full Raikiri charge → a Kamui swirl opens beside the foe → the strike comes through it; eye-banner cut-in, guaranteed, very high cost) · DOWN = COPY NINJA (needs Sharingan + a recent foe projectile → mirror ONE copy) · UP = OBITO'S GIFT. OBITO'S GIFT: a BOND meter (violet bar over the head) fills from Sharingan-moves landing (Kamui/Sennen/Kamui-Raikiri) + damage taken; at FULL, Up+Ultimate enters a timed (~7s) DOUBLE-MANGEKYŌ mode where the Specials become Kamui tools — neutral = MINI KAMUI SHURIKEN (fast projectile, warp stun + swirl on hit) · Fwd = KAMUI WARP (short teleport) · Back = KAMUI INTANGIBILITY (phase through attacks, cooldown) — and the ULTIMATE (pressed DURING the Gift) becomes PERFECT SUSANOO. PERFECT SUSANOO (BUILD COMPLETE, P5): a GIANT light-blue Susanoo avatar whose HP ABSORBS incoming damage; its kit — walk = R1 · Light = winged punches · Heavy = sword combos · Fwd+Special = flying lunge · neutral Special = KAMUI SHURIKEN VOLLEY (4 large shuriken one-by-one, warp on hit) · Ultimate = SUSANOO KAMUI RAIKIRI (scaled light-blue Raikiri). It ends on timeout / 0 Chakra / when its HP breaks (code fade), after which the Gift ends. WHEN THE GIFT ENDS the eyes return to Obito: Kamui / Kamui-Raikiri / Kamui-Shuriken are DISABLED for the REST OF THE ROUND + a brief EXHAUSTION (slowed). All Kamui cinematics refuse during KO / Brutality / Domain / rewind. (P3 added Frog Henge = Crouch+Charge-tap + the 4 palette skins Default/Red/Blue/Dark with matching frogs.)",
    ultimate: { name: "Kamui Raikiri / Copy Ninja / Obito's Gift", input: "Ultimate (neutral / Down / Up)", cost: 100, desc: "NEUTRAL = Kamui Raikiri — full charge-loop, a Kamui swirl opens beside the foe, the strike comes through it (eye-banner cut-in, guaranteed, ~204 EFF, half on block). DOWN = Copy Ninja (mirror the foe's recent projectile once; needs Sharingan + copy-ready). UP (P4, meter full) = Obito's Gift — timed Double-Mangekyō mode, its own ultimate is Perfect Susanoo (P5) [CANON / CANON-ADJACENT]" },
    combos: [
      { name: "Launch Juggle", sequence: "Up-Attack, Jump, Air, Air", desc: "rising-kick launcher into aerial pressure" },
      { name: "Air Raikiri",   sequence: "Jump, (hold) Special, release", desc: "charge the Lightning Blade in the air, release to dive-thrust" }
    ]
  },

  sasuke_sensei: {
    type: "Cycling-Dōjutsu Technician / Zoner", energy: "Chakra", difficulty: "Hard",
    summary: "Boruto-era Sasuke at his peak — a dōjutsu master with THREE cycling eye-sets. RAITON (lightning blades + Kirin), MANGEKYŌ (black flame, genjutsu + the Taka/Hebi summons) and RINNEGAN (gravity: repulsion, pull, absorb + Chibaku Tensei). Up + Ultimate rotates the active set — the same Special/Ultimate inputs fire that set's techniques; the active set flashes above Sasuke.",
    passive: { name: "Three Dōjutsu", effect: "The last Uchiha cycles Raiton → Mangekyō → Rinnegan — Up + Ultimate rotates the active eye-set (all three live). CANON NOTE: the Rinnegan slots use the sheet's Pain/Six-Paths techniques; Sasuke's own canon Rinnegan move (Amenotejikara) is not on the source art." },
    basics: [
      { name: "Fist/Kick String", input: "Light",                   desc: "fast close-range combo" },
      { name: "Sword Combo",      input: "Heavy",                   desc: "committed blade string with knockback" },
      { name: "Rising Sword",     input: "Up-Attack",               desc: "launcher — starts air combos" },
      { name: "Air Slash",        input: "Air (jump + Light)",      desc: "aerial sword attack" },
      { name: "Slam Spike",       input: "Down-Air (jump + Heavy)", desc: "downward aerial slam" },
      { name: "Grab",             input: "Grab",                    desc: "grab and throw" }
    ],
    specials: [
      { name: "Chidori",          input: "Special (Raiton)",         cost: 24, desc: "dashing lightning-blade strike (advances)" },
      { name: "Chidori Eisou",    input: "Forward + Special (Raiton)", cost: 28, desc: "extending lightning-spear thrust (long reach)" },
      { name: "Raiton Sword *1",  input: "Back + Special (Raiton)",  cost: 18, desc: "quick electrified sword swing" },
      { name: "Raiton Sword *2",  input: "Up + Special (Raiton)",    cost: 26, desc: "advancing electrified thrust (launcher)" },
      { name: "Raiton Sword *3",  input: "Down + Special (Raiton)",  cost: 32, desc: "committed electrified beam-thrust" },
      { name: "Chidori (air)",    input: "Air + Special (Raiton)",   cost: 24, desc: "diving lightning plunge" },
      { name: "Eye-Set Cycle",    input: "Up + Ultimate",            cost: 0,  desc: "rotate the active set (Raiton → Mangekyō → Rinnegan → Susano'o); does not spend meter" },
      { name: "Katon Goukakyuu",  input: "Special (Mangekyō)",       cost: 26, desc: "Great Fireball projectile (air version too)" },
      { name: "Amaterasu",        input: "Forward + Special (Mangekyō)", cost: 34, desc: "slow inextinguishable black-flame projectile" },
      { name: "Amaterasu Sword",  input: "Back + Special (Mangekyō)", cost: 30, desc: "black-flame-wreathed sword slash (melee)" },
      { name: "Genjutsu",         input: "Up + Special (Mangekyō)",   cost: 30, desc: "short-range hit-confirm — freezes the foe (long stun)" },
      { name: "Kuchiyose: Taka",  input: "Down + Special (Mangekyō)", cost: 34, desc: "summon a hawk that dive-swoops the foe" },
      { name: "Shinra Tensei",    input: "Special (Rinnegan)",        cost: 28, desc: "radial repulsion — big knockback, low damage [ORIGINAL]" },
      { name: "Chakra Absorb",    input: "Forward + Special (Rinnegan)", cost: 24, desc: "brief i-frame absorb that restores chakra [ORIGINAL]" },
      { name: "Rinnegan Path",    input: "Back + Special (Rinnegan)", cost: 26, desc: "long-reach gravity pull — reels the foe in [ORIGINAL]" },
      { name: "Raiko Kenka",      input: "Up + Special (Rinnegan)",   cost: 22, desc: "thrown shuriken weapon [ORIGINAL]" },
      { name: "War-Susano'o: Arm Grab", input: "Forward + Grab (any set)", cost: 15, desc: "TIER 1 — a partial ribcage forms + a procedural skeletal Susano'o arm extends with huge reach, grabs + crushes/throws. The CHEAPEST Susano'o move [CANON]" },
      { name: "War-Susano'o: Ribcage Guard", input: "Up + Special (Susano'o set)", cost: 20, desc: "TIER 1 — the rib-ring bands snap up as brief defensive armor; incoming damage is cut for a short window [CANON-ADJACENT]" },
      { name: "War-Susano'o: Torso Arrow", input: "Special (Susano'o set)", cost: 34, desc: "TIER 2 — the Susano'o bust materializes + draws its bow, firing a fast homing arrow [CANON]" },
      { name: "War-Susano'o: Claw Smash", input: "Forward + Special (Susano'o set)", cost: 32, desc: "TIER 2 — the bust rakes forward with its claw (fast mid-range melee) [CANON-ADJACENT]" },
      { name: "War-Susano'o: Blade Swing", input: "Back + Special (Susano'o set)", cost: 38, desc: "TIER 2 — the bust swings its blade (heavy, longest-reach melee). The bust follows Sasuke while active [CANON-ADJACENT]" },
      { name: "War-Susano'o: SOLDIER", input: "Ultimate (Susano'o set)", cost: 100, desc: "TIER 3 — full GIANT transformation (really big, just under teen Sasuke's Susanoo). Player-controlled, Susanoo HP instead of block, timed + chakra-drained. In Soldier: Special = Arrow Volley / Forward+Special = Wing Dash [CANON]" },
      { name: "War-Susano'o: Indra's Arrow", input: "Ultimate (while in Soldier)", cost: 0, desc: "TIER 3 finisher — a cyan-flame arrow for huge guaranteed damage; firing it ENDS the transformation [CANON]" }
    ],
    ultimate: { name: "Kirin / Kuchiyose: Hebi / Chibaku Tensei", input: "Ultimate (full meter — current set)", cost: 100, desc: "RAITON = Kirin (undodgeable lightning). MANGEKYŌ = Kuchiyose Hebi (serpent that strikes, poisons, then petrifies). RINNEGAN = Chibaku Tensei (gravity-sphere crush) [CANON-ADJACENT]" },
    combos: [
      { name: "Dash-in Chidori", sequence: "Light, Special",            desc: "jab into Chidori rush" },
      { name: "Launch Juggle",   sequence: "Up-Attack, Jump, Air, Air", desc: "rising-sword launcher into aerial pressure" }
    ]
  },

  itachi: {
    type: "Genjutsu Tactician / Sharingan", energy: "Chakra", difficulty: "Hard",
    summary: "A calculated Uchiha who zones with the Great Fireball, then flips on the Mangekyou Sharingan to unlock Amaterasu's black flame and a hit-confirm Genjutsu finisher — culminating in the Susanoo avatar.",
    passive: { name: "Sharingan", effect: "Double-tap toward the opponent to blink (teleport dash) past their guard." },
    basics: [
      { name: "Low Sweep",   input: "Light",                   desc: "fast low poke, low knockback" },
      { name: "Blade Swing",  input: "Heavy",                   desc: "committed wide slash with knockback" },
      { name: "Rising Slash", input: "Up-Attack",               desc: "launcher — starts air combos" },
      { name: "Air Knife",    input: "Air (jump + Light)",      desc: "aerial stab" },
      { name: "Dive Kick",    input: "Down-Air (jump + Heavy)", desc: "downward spike" },
      { name: "Grab",         input: "Grab",                    desc: "grab and throw" }
    ],
    specials: [
      { name: "Great Fireball Jutsu", input: "Special",                     cost: 25, desc: "hand-seal cast → a wide rolling wall of flame (ranged zoning)" },
      { name: "Mangekyou Sharingan",  input: "Hold Charge → release (≥75% chakra)", cost: 0, desc: "BUFF MODE: ignites +20% dmg / +12% spd / +6% def, drains chakra until empty; unlocks Amaterasu + Genjutsu. Tap Charge to drop it." },
      { name: "Amaterasu",            input: "QCF + Special (Mangekyou only)", cost: 40, desc: "inextinguishable black flame — modest hit, heavy lingering burn. Cannot be cast without Mangekyou." },
      { name: "Genjutsu",             input: "QCB + Special (Mangekyou only, mid-combo)", cost: 45, desc: "HIT-CONFIRM finisher — only fires during a live combo; freezes the target in an illusion for a guaranteed follow-up." }
    ],
    mobility: { name: "Shunshin Blink", input: "Double-tap toward opponent", cost: 0, desc: "Sharingan teleport dash past the enemy" },
    ultimate: { name: "Susanoo", input: "Ultimate (full meter)", cost: 100, desc: "summon the Susanoo avatar — a sustained giant form (sword / guard on Special)" },
    combos: [
      { name: "Bread & Butter", sequence: "Light, Light, Heavy, Special", desc: "core string into the Fireball" },
      { name: "Air Juggle",     sequence: "Up-Attack, Jump, Air",         desc: "launch into aerial pressure" }
    ]
  },

  sasuke_adult: {
    type: "Rinnegan Duelist / Zoner", energy: "Chakra", difficulty: "Hard",
    summary: "The adult Uchiha — blends a lightning-fast Chidori rush and Katon fire zoning with Mangekyou Amaterasu and a directional Rinnegan ultimate (Chibaku Tensei / Shinra Tensei / Banshou Tenin).",
    basics: [
      { name: "Fist Jab",     input: "Light",                   desc: "fast taijutsu poke" },
      { name: "Sword Slash",  input: "Heavy",                   desc: "committed crescent sword swing with knockback" },
      { name: "Rising Slash", input: "Up-Attack",               desc: "launcher — starts air combos" },
      { name: "Air Strike",   input: "Air (jump + Light)",      desc: "aerial fist" },
      { name: "Dive Slash",   input: "Down-Air (jump + Heavy)", desc: "downward air sword spike" }
    ],
    specials: [
      { name: "Katon: Great Fireball", input: "Special (ground / air)",  cost: 26, desc: "fire-breath projectile — ranged zoning. [CANON]" },
      { name: "Chidori",               input: "Forward + Special (ground / air)", cost: 30, desc: "lightning run-thrust dash-strike that closes the gap. [CANON]" },
      { name: "Chidori Nagashi",       input: "Back + Special",          cost: 34, desc: "stationary lightning-current AOE burst around Sasuke. [CANON]" },
      { name: "Amaterasu",             input: "Up + Special",            cost: 40, desc: "inextinguishable black flame — modest hit, heavy lingering burn. [CANON]" },
      { name: "Sword-Swap Strike",     input: "Down + Special",          cost: 28, desc: "warp to the hurled sword and run the foe through (Amenotejikara-flavoured). [CANON-ADJACENT]" },
      { name: "War-Susano'o: Arm Grab", input: "Forward + Grab",           cost: 15, desc: "WAR-SUSANO'O (base) — a giant ribcage claw POPS OUT at the foe, grabs + slams/throws. Cheapest Susano'o move. [CANON]" },
      { name: "War-Susano'o: Stance",   input: "Charge + Ultimate (toggle)", cost: 0, desc: "WAR-SUSANO'O gateway (adult has no eye-set): toggle the stance, then Special = Ribcage Guard (Up) / Torso Arrow (N) / Claw Smash (Fwd) / Blade Swing (Back), and Ultimate = the Soldier. [CANON]" },
      { name: "War-Susano'o: SOLDIER",  input: "Ultimate (in the stance)", cost: 100, desc: "WAR-SUSANO'O Tier 3 — full GIANT transformation (really big). Susanoo HP instead of block; in Soldier: Special = Arrow Volley, Fwd+Special = Wing Dash, Ultimate = Indra's Arrow (ends it). [CANON]" }
    ],
    mobility: { name: "Dash", input: "Dash / double-tap", cost: 0, desc: "quick reposition" },
    ultimate: { name: "Rinnegan (directional)", input: "Ultimate (full meter) — neutral / Forward / Back", cost: 100, desc: "neutral = Chibaku Tensei (gravity-sphere crush, strongest) · Forward = Shinra Tensei (repulsion blast) · Back = Banshou Tenin (gravity reel-in). [Chibaku CANON · Shinra/Banshou CANON-ADJACENT]" },
    combos: [
      { name: "Chidori Confirm", sequence: "Heavy, Forward+Special", desc: "cancel a sword swing into the Chidori rush" },
      { name: "Air Juggle",      sequence: "Up-Attack, Jump, Air",    desc: "launch into aerial pressure" }
    ]
  },

  // ── JUJUTSU KAISEN ───────────────────────────────────────────
  gojo: {
    type: "Ranged Controller / Zoner", energy: "Cursed Energy", difficulty: "Hard",
    summary: "An untouchable space-controller who walls out the enemy with limitless cursed-energy singularities, then erases them with Hollow Purple.",
    passive: { name: "Infinity", effect: "Always-on barrier of converging space slows and softens incoming hits near Gojo while cursed energy remains; drains energy when fully active." },
    basics: [
      { name: "Jab",        input: "Light",                    desc: "fast cursed-energy poke" },
      { name: "Heavy Blow", input: "Heavy",                    desc: "knockback strike" },
      { name: "Launcher",   input: "Up-Attack",                desc: "launcher — starts air combos" },
      { name: "Air Strike", input: "Air (jump + Light)",       desc: "aerial poke" },
      { name: "Dive",       input: "Down-Air (jump + Heavy)",  desc: "downward spike" },
      { name: "Grab",       input: "Grab",                     desc: "throw" }
    ],
    specials: [
      { name: "Blue (Lapse)",   input: "Special",                       cost: 30, desc: "attraction singularity — pulls the enemy in; combo starter" },
      { name: "Red (Reversal)", input: "Down-Forward + Special (QCF)",  cost: 40, desc: "repulsion singularity — blasts the enemy away" },
      { name: "Hollow Purple",  input: "Down-Back + Special (QCB)",     cost: 70, desc: "convergence of Blue and Red — huge erasing beam" }
    ],
    mobility: { name: "Teleport", input: "Forward + Special / double-tap Dash", cost: 10, desc: "instant blink to reposition or escape pressure" },
    ultimate: { name: "Unlimited Void", input: "Ultimate (full meter)", cost: 100, desc: "Domain Expansion: traps the enemy in infinite information, stunning them while Infinity auto-dodges" },
    combos: [
      { name: "Lapse Convert", sequence: "Blue, Light, Light, Heavy", desc: "pull them in, then punish" },
      { name: "Erase",         sequence: "Blue, Hollow Purple",       desc: "pull into the convergence beam" },
      { name: "Air Juggle",    sequence: "Up-Attack, Jump, Air, Air", desc: "launcher into aerials" }
    ]
  },
  sukuna: {
    type: "Rushdown / Damage", energy: "Cursed Energy", difficulty: "Medium",
    summary: "The King of Curses — a relentless close-range slasher who tears the opponent apart with Cleave and zones with Dismantle before opening his merciless domain.",
    passive: { name: "King of Curses", effect: "Cursed-energy slashes ramp: consecutive special hits without being interrupted increase Sukuna's outgoing slash damage." },
    basics: [
      { name: "Slash",      input: "Light",                    desc: "fast cutting poke" },
      { name: "Heavy Cut",  input: "Heavy",                    desc: "heavy slash, big knockback" },
      { name: "Launcher",   input: "Up-Attack",                desc: "launcher — starts air combos" },
      { name: "Air Slash",  input: "Air (jump + Light)",       desc: "aerial cut" },
      { name: "Dive Cut",   input: "Down-Air (jump + Heavy)",  desc: "downward spike" },
      { name: "Grab",       input: "Grab",                     desc: "throw" }
    ],
    specials: [
      { name: "Cleave",    input: "Special",                  cost: 40, desc: "wide point-blank cursed slash; high damage opener" },
      { name: "Dismantle", input: "Down-Back + Special (QCB)", cost: 35, desc: "ranged slashing wave that cuts at a distance" }
    ],
    mobility: { name: "Malevolent Dash", input: "Forward + Special", cost: 20, desc: "a low predatory rush that closes space and slips past projectiles" },
    ultimate: { name: "Malevolent Shrine", input: "Ultimate (full meter)", cost: 100, desc: "Domain Expansion: a barrier-less shrine that rains continuous automatic slashes on the enemy" },
    combos: [
      { name: "Open & Tear", sequence: "Cleave, Light, Light, Heavy",        desc: "open with the wide slash, then chain" },
      { name: "Cut Off",     sequence: "Dismantle, Malevolent Dash, Cleave", desc: "zone, close in, finish" },
      { name: "Air Rend",    sequence: "Up-Attack, Jump, Air, Air",          desc: "launcher into aerials" }
    ]
  },
  // ── ORIGINAL ─────────────────────────────────────────────────
  omololu: {
    type: "Kamui Zoner / Space-Time", energy: "Chakra", difficulty: "Hard",
    summary: "A self-insert who inherited Obito's Kamui arsenal — shuriken/rod zoning, a warp blink, phase-through intangibility and a void-swap barrage — plus a Flash-Time slow-field. His Domain forces the foe to dance a WASD rhythm gauntlet.",
    passive: { name: "—", effect: "No special passive." },
    basics: [
      { name: "Rod Spin",     input: "Light",                    desc: "quick staff poke" },
      { name: "Staff Thrust", input: "Heavy",                    desc: "long-reach knockback thrust" },
      { name: "Rising Staff", input: "Up-Attack",                desc: "launcher — starts air combos" },
      { name: "Air Strike",   input: "Air (jump + Light)",       desc: "aerial rod strike" },
      { name: "Dive Spike",   input: "Down-Air (jump + Heavy)",  desc: "downward spike" },
      { name: "Grab",         input: "Grab",                     desc: "throw" }
    ],
    specials: [
      { name: "Shuriken Throw",      input: "Special (neutral; air = diagonal)", cost: 18, desc: "a spinning shuriken; airborne throws it down-forward" },
      { name: "Chakra Rod",          input: "Forward + Special",   cost: 22, desc: "a fast, long-reach thrown rod" },
      { name: "Giant Shuriken",      input: "Up + Special",        cost: 34, desc: "a massive, slow, heavy fūma-style shuriken" },
      { name: "Kamui Warp",          input: "Down + Special",      cost: 20, desc: "blink a long distance (self-mobility, no damage)" },
      { name: "Flash Time",          input: "Back + Special",      cost: 30, desc: "time-slow: the foe runs at ~1/3 speed while you move normally (drains meter; press again to end)" },
      { name: "Kamui Intangibility", input: "Charge (tap)",        cost: 0,  desc: "phase through all attacks; drains chakra while active, auto-drops when empty" },
      { name: "Kamui Dimension",     input: "Charge (hold→release)", cost: 45, desc: "void-swap: freeze the foe and unload a rapid shuriken barrage" }
    ],
    mobility: { name: "Kamui Blink", input: "Double-tap toward", cost: 0, desc: "instant teleport to the opponent's side" },
    ultimate: { name: "Domain Expansion: The Genesis Threshold", input: "Ultimate (full meter)", cost: 100, desc: "trap the foe in a domain and force them to hit a random ~20s WASD cadence — every fumbled beat deals real damage" },
    combos: [
      { name: "Bread & Butter", sequence: "Forward + Heavy, Heavy, Heavy", desc: "Kamui Rod Combo — re-tap Heavy on hit to link into the launcher finisher" },
      { name: "Air Juggle",     sequence: "Up-Attack, Jump, Air, Air",     desc: "launcher into aerial pressure" }
    ]
  },

  // ── DEMON SLAYER ─────────────────────────────────────────────
  zenitsu: {
    type: "Thunder Breathing Burst Assassin", energy: "None (pure physical)", difficulty: "Hard",
    summary: "A one-note prodigy built around a single devastating Thunderclap — frail but the fastest blade on the roster, lethal in a single committed flash.",
    passive: { name: "Sixfold Focus", effect: "When his health is low he gains a small boost to attack speed, channeling fear into raw velocity." },
    basics: [
      { name: "Quick Slash", input: "Light",                    desc: "lightning-fast poke" },
      { name: "Heavy Cut",   input: "Heavy",                    desc: "hard knockback slash" },
      { name: "Rising Bolt", input: "Up-Attack",                desc: "launcher — starts air combos" },
      { name: "Air Slash",   input: "Air (jump + Light)",       desc: "fast aerial cut" },
      { name: "Dive Strike", input: "Down-Air (jump + Heavy)",  desc: "downward spike" },
      { name: "Grab",        input: "Grab",                     desc: "throw" }
    ],
    specials: [
      { name: "Thunderclap and Flash", input: "Special",           cost: 0, desc: "instant high-speed lightning step-through strike" },
      { name: "Sixfold",               input: "Down + Special",    cost: 0, desc: "stationary multi-strike thunderclap volley that punishes whiffs" },
      { name: "Rice Spirit",           input: "Forward + Special", cost: 0, desc: "advancing flicker-strike that covers horizontal space in a flash" }
    ],
    mobility: { name: "Godspeed", input: "Forward + Special", cost: 0, desc: "explosive Thunder Breathing flash-step that crosses the screen near-instantly" },
    ultimate: { name: "Thunder Breathing Mastery", input: "Ultimate (full meter)", cost: 0, desc: "awakens Sleeping Thunder for 1.8x damage, 1.6x speed, and high crit on multi-strike combos" },
    combos: [
      { name: "Bread & Butter", sequence: "Forward + Heavy, Heavy, Heavy",  desc: "Thunderclap command-chain into the rising launcher (re-tap Heavy on hit)" },
      { name: "Flash Punish",   sequence: "Forward + Special, Special",    desc: "rice-spirit approach into the Thunderclap kill" },
      { name: "Air Juggle",     sequence: "Up-Attack, Jump, Air, Air",     desc: "rising bolt into aerial slashes" }
    ]
  },

  // ── RICK & MORTY ─────────────────────────────────────────────
  rick: {
    type: "Gadget Zoner / Summoner", energy: "Gadget Energy", difficulty: "Medium",
    summary: "A drunk genius who controls space with portal tech and disposable Meeseeks, fighting smarter than anyone has any right to.",
    passive: { name: "Garage Tinkerer", effect: "Idle gadget tech passively regenerates Gadget Energy slightly faster than normal." },
    basics: [
      { name: "Jab",        input: "Light",                    desc: "scrappy poke" },
      { name: "Heavy Hit",  input: "Heavy",                    desc: "knockback strike" },
      { name: "Launcher",   input: "Up-Attack",                desc: "launcher — starts air combos" },
      { name: "Air Strike", input: "Air (jump + Light)",       desc: "aerial poke" },
      { name: "Dive",       input: "Down-Air (jump + Heavy)",  desc: "downward spike" },
      { name: "Grab",       input: "Grab",                     desc: "throw" }
    ],
    specials: [
      { name: "Portal Blast",    input: "Special",        cost: 30, desc: "fires a portal-based energy projectile for ranged control" },
      { name: "Meeseeks Summon", input: "Down + Special", cost: 40, desc: "summons a Mr. Meeseeks to assist with an extra attack" }
    ],
    mobility: { name: "Portal Hop", input: "Forward + Special", cost: 15, desc: "opens a quick portal pair to teleport across the stage" },
    ultimate: { name: "Ultimate Gadgetry", input: "Ultimate (full meter)", cost: 100, desc: "deploys his whole arsenal — all attacks gain massive damage and range" },
    combos: [
      { name: "Bread & Butter", sequence: "Light, Light, Heavy",              desc: "dial-a-combo when they get in — the Heavy folds into the launcher" },
      { name: "Zone Control",   sequence: "Portal Blast, Meeseeks Summon",     desc: "wall them out and add pressure" },
      { name: "Trap & Punish",  sequence: "Portal Hop, Heavy, Portal Blast",   desc: "reposition behind them and convert" }
    ]
  },
  morty: {
    type: "Panic Brawler / Burst", energy: "Gadget Energy", difficulty: "Easy",
    summary: "An anxious underdog who flails and panics until adrenaline takes over, turning desperation into sudden bursts of courage.",
    passive: { name: "Adrenaline", effect: "Panic feeds power: the lower Morty's health, the faster his Gadget Energy builds." },
    basics: [
      { name: "Flail",       input: "Light",                    desc: "frantic poke" },
      { name: "Heavy Swing", input: "Heavy",                    desc: "knockback swing" },
      { name: "Launcher",    input: "Up-Attack",                desc: "launcher — starts air combos" },
      { name: "Air Strike",  input: "Air (jump + Light)",       desc: "aerial poke" },
      { name: "Dive",        input: "Down-Air (jump + Heavy)",  desc: "downward spike" },
      { name: "Grab",        input: "Grab",                     desc: "throw" }
    ],
    specials: [
      { name: "Nerve Strike",   input: "Special",        cost: 25, desc: "a quick panic-fueled lunging strike; fast startup" },
      { name: "Frantic Flurry", input: "Down + Special", cost: 20, desc: "a wild flailing barrage of weak rapid hits born of pure panic" }
    ],
    mobility: { name: "Scramble", input: "Forward + Special", cost: 10, desc: "a desperate scrambling dash to flee or close in" },
    ultimate: { name: "Morty's Courage", input: "Ultimate (full meter)", cost: 100, desc: "finally finds his nerve — dramatically boosts attack and speed for a short burst" },
    combos: [
      { name: "Panic Punish",  sequence: "Nerve Strike, Light, Light, Heavy",     desc: "lunge in and flail away" },
      { name: "Courage Burst", sequence: "Morty's Courage, Heavy, Nerve Strike",  desc: "go all-in while empowered" }
    ]
  },
  evilMorty: {
    type: "Control / Debuffer", energy: "Gadget Energy", difficulty: "Medium",
    summary: "A cold, calculating mastermind who manipulates the fight from arm's length, debuffing and outscheming his opponent into submission.",
    passive: { name: "Mastermind", effect: "Always two steps ahead — landing a special briefly slows the opponent's energy regen." },
    basics: [
      { name: "Jab",        input: "Light",                    desc: "controlled poke" },
      { name: "Heavy Hit",  input: "Heavy",                    desc: "knockback strike" },
      { name: "Launcher",   input: "Up-Attack",                desc: "launcher — starts air combos" },
      { name: "Air Strike", input: "Air (jump + Light)",       desc: "aerial poke" },
      { name: "Dive",       input: "Down-Air (jump + Heavy)",  desc: "downward spike" },
      { name: "Grab",       input: "Grab",                     desc: "throw" }
    ],
    specials: [
      { name: "Manipulative Blast", input: "Special",        cost: 30, desc: "a psychic energy attack that controls space and pressures from range" },
      { name: "Override",           input: "Down + Special", cost: 25, desc: "a controlling pulse that debuffs the enemy, sapping their speed briefly" }
    ],
    mobility: { name: "Cold Step", input: "Forward + Special", cost: 15, desc: "an efficient portal-step that repositions with calculated precision" },
    ultimate: { name: "Evil Morty's Takeover", input: "Ultimate (full meter)", cost: 100, desc: "seizes control of the fight — boosts his speed and damage while debuffing the enemy" },
    combos: [
      { name: "Suppress",    sequence: "Override, Manipulative Blast, Heavy",    desc: "debuff then capitalize" },
      { name: "Outmaneuver", sequence: "Cold Step, Heavy, Manipulative Blast",  desc: "reposition and control" }
    ]
  },
  rickPrime: {
    type: "Gadget Zoner / Burst", energy: "Gadget Energy", difficulty: "Hard",
    summary: "The Rick who got away — a ruthless multiversal apex predator who deletes opponents with overwhelming portal-tech firepower and superior mobility.",
    passive: { name: "Apex Intellect", effect: "The most dangerous man in the multiverse: enhanced gadget output keeps his projectiles hitting harder than any other Rick's." },
    basics: [
      { name: "Jab",        input: "Light",                    desc: "precise poke" },
      { name: "Heavy Hit",  input: "Heavy",                    desc: "heavy knockback strike" },
      { name: "Launcher",   input: "Up-Attack",                desc: "launcher — starts air combos" },
      { name: "Air Strike", input: "Air (jump + Light)",       desc: "aerial poke" },
      { name: "Dive",       input: "Down-Air (jump + Heavy)",  desc: "downward spike" },
      { name: "Grab",       input: "Grab",                     desc: "throw" }
    ],
    specials: [
      { name: "Prime Portal Blast", input: "Special",        cost: 35, desc: "an extremely powerful multiverse-energy projectile that overwhelms zoners" },
      { name: "Annihilation Mine",  input: "Down + Special", cost: 30, desc: "deploys a portal-tech charge that detonates to deny approaches" }
    ],
    mobility: { name: "Prime Portal", input: "Forward + Special", cost: 15, desc: "an instant high-speed portal warp for flanks and escapes" },
    ultimate: { name: "Rick Prime's Supremacy", input: "Ultimate (full meter)", cost: 100, desc: "unleashes massive speed and attack boosts alongside chaotic random high-cost gadgets" },
    combos: [
      { name: "Delete",       sequence: "Prime Portal Blast, Annihilation Mine",  desc: "zone hard and lock them down" },
      { name: "Flank Burst",  sequence: "Prime Portal, Heavy, Prime Portal Blast", desc: "warp behind them and burst" }
    ]
  },

  // ── BEN 10 ───────────────────────────────────────────────────
  ben10: {
    type: "Omnitrix / Regrowth", energy: "Omnitrix Power", difficulty: "Hard",
    summary: "Start human as Alien Force or Classic. Transform into Swampfire with Down, Down, then Light. Other alien templates and Prime are explicitly experimental, not finished artwork.",
    passive: { name: "Omnitrix / Regrowth", effect: "Human Power restores at 4/s; alien Power drains and Charge restores 45/s. Swampfire banks 35% of actual eligible damage, waits 120 frames without a hit, then restores 2 HP per 10 frames, up to 80 per transformation. Switching or reverting clears the bank." },
    basics: [
      { name: "Jab", input: "Light", desc: "Swampfire: 5-frame startup, 18 raw damage, -1 on first-active block" },
      { name: "Heavy", input: "Heavy", desc: "15-frame startup, 58 raw damage, -7 on first-active block" },
      { name: "Low", input: "Down + Light/Heavy (grounded)", desc: "7-frame startup, 26 raw damage, -4 on first-active block" },
      { name: "Launcher", input: "Up-Attack", desc: "12-frame startup, 48 raw damage, -10 on first-active block; Jump to follow" },
      { name: "Air / Down-Air", input: "Light / Heavy while airborne", desc: "8-frame startup, 32 raw damage, +2 on first-active block" },
      { name: "Green Flash Roll / Guard", input: "Back, Back + Light / Block + Heavy", desc: "Roll uses real backflip art and framework invulnerability. Energy Guard costs 10 and absorbs one melee or projectile contact; cooldowns persist through form changes." }
    ],
    specials: [
      { name: "Flame Jet", input: "Neutral + Special", cost: 12, desc: "14-frame startup, 280 reach, five 9-raw-damage hits; -12 on the first final-pulse block" },
      { name: "Vine Eruption", input: "Down + Special", cost: 18, desc: "20-frame startup; eruptions at 80/180/280, raw 22+22+34. Clean early hits carry briefly to the next site; final hit launches." },
      { name: "Blaze Dash", input: "Forward + Special", cost: 10, desc: "12-frame startup, 260-pixel lunge, 48 raw damage; -14 on the first impact-frame block" }
    ],
    mobility: { name: "Omnitrix dial", input: "Down, Down + attack combination", cost: 20, desc: "Light/Heavy/Special/Grab/Charge (one button) select slots 1-5; Ultimate selects slot 6 = the DNA-scanned opponent (Down + Ultimate scans). Block reverts. Swap costs 15 (22 under Vow). Human startup is 40 vulnerable frames. P1: S,S then J/K/L/O/P; S,S then U = DNA alien; S,S then ; reverts. P is Charge, never a punch notation." },
    ultimate: { name: "Methane Inferno / Human Overload", input: "Ultimate", cost: 50, desc: "Swampfire only: 50 Power, 40-frame startup, radius 300, three raw hits 60+60+100, then 100 recovery frames. Human Overload instead needs 100 Power. Paid alien casts finish at zero Power unless interrupted, then force reversion." },
    combos: [
      { name: "Dial controls", sequence: "Down, Down, Light", desc: "P1 S,S,J. Controller Down,Down,Square. Neutral Special is L/R1; Ultimate U/R2; Charge P/L2; Block ;/Circle." },
      { name: "Regrowth discipline", sequence: "Defend, disengage, recover", desc: "Do not revert if you want the current form's eligible bank to heal; no bank survives re-entry." }
    ]
  },

  // ── POWER RANGERS ────────────────────────────────────────────
  omega_ranger: {
    type: "Blade / Blaster Striker", energy: "SPD Energy", difficulty: "Medium",
    summary: "The Omega Ranger (White Ranger, S.P.D.) — S.P.D.'s fastest ranger, a hybrid striker who mixes a long-reach Omega Saber with Delta Enforcer blaster fire and a flash-step blitz.",
    passive: { name: "Omega Morpher", effect: "The fastest ranger — quicker Dash recovery and steady SPD Energy regen." },
    basics: [
      { name: "Saber Jab",   input: "Light",                   desc: "fast saber poke" },
      { name: "Heavy Smash", input: "Heavy",                   desc: "overhead Delta smash with knockback" },
      { name: "Rising Cut",  input: "Up-Attack",               desc: "launcher — starts air combos" },
      { name: "Air Strike",  input: "Air (jump + Light)",      desc: "aerial attack" },
      { name: "Dive Cut",    input: "Down-Air (jump + Heavy)", desc: "downward spike" },
      { name: "Grab",        input: "Grab",                    desc: "throw" }
    ],
    strings: [
      { name: "Kick Chain",    input: "Fwd+Heavy → re-tap Heavy (on hit)",  desc: "kick → spin kick → low sweep; each stage cancels into the next ONLY on a connect" },
      { name: "Sword Slash String", input: "Back+Light → re-tap Light (on hit)", desc: "7-hit Omega Saber string; individually landable, chains forward on hit" },
      { name: "Forward Push",  input: "Fwd+Light",   desc: "free spacing shove — big pushback" },
      { name: "Down-Air Smash", input: "Air + Heavy", desc: "free aerial smash poke (spikes down)" }
    ],
    specials: [
      { name: "Delta Enforcer Gun", input: "Special",         cost: 30, desc: "ranged energy-bolt projectile" },
      { name: "Super Upper Attack", input: "Forward + Special", cost: 45, desc: "energized rising uppercut — launcher (its own move, not the Up-normal)" },
      { name: "Special Downward Attack", input: "Down + Special", cost: 40, desc: "spinning-blade windup into a ground-spray slam" }
    ],
    mobility: { name: "Omega Flash-Step", input: "double-tap toward foe", cost: 0, desc: "S.P.D.'s fastest ranger — quick dash with fast recovery (passive)" },
    ultimate: { name: "Omega Saber: Final Strike", input: "Ultimate (full meter)", cost: 100, desc: "multi-hit saber barrage" },
    combos: [
      { name: "Saber String → Launch", sequence: "Back+Light ×7 → Fwd+Special", desc: "full sword string into Super Upper juggle" },
      { name: "Gun Zone",       sequence: "Special (Gun), Special (Gun), Fwd+Heavy string", desc: "poke with bolts, then punish the approach with the kick chain" }
    ]
  },

  // Shisui (Trinity) — shows all THREE identities' kits (the Loyalist is the default; the Blade/Puppeteer
  // kits are filled across P2/P3; the Trinity System — Mangekyou Signal / Variant Swap — lands in P4).
  shisui_trinity: {
    type: "Trinity — 3 swappable identities (Genjutsu / Blade / Puppeteer)",
    energy: "Chakra",
    difficulty: "Very High",
    summary: "Shisui Uchiha carries three selves at once. Every round opens as THE LOYALIST — a command-grab genjutsu specialist. (THE BLADE, an aggressive striker, and THE PUPPETEER, a ranged stance-cancel assassin, arrive with the Variant Swap.) HP and Chakra are shared across all three.",
    passive: { name: "Three as One", effect: "TRINITY SYSTEM — MANGEKYOU SIGNAL (Down+Heavy): the active Shisui flashes his Mangekyō and a PARTNER identity body-flickers in behind the foe for one signature strike (whiffs if the foe is cornered — no room behind them). VARIANT SWAP (Grab, while the partner is on screen): spend 1 bar → that partner STAYS as the active fighter. HP + Chakra are SHARED; every round restarts as THE LOYALIST." },
    basics: [
      { name: "Shunshin Backstab", input: "Fwd + Special", desc: "SHARED on all three identities: flicker out, reappear behind the foe (half on block)." },
      { name: "Mangekyou Signal", input: "Down + Heavy", desc: "call the next identity in behind the foe for one strike (whiffs when cornered)." },
      { name: "Variant Swap", input: "Grab (during the Signal)", desc: "commit to the called partner — it becomes the active fighter (1 bar)." }
    ],
    specials: [
      // THE LOYALIST (default) — command-grab genjutsu specialist
      { name: "LOYALIST · Fireball", input: "Neutral + Special", cost: 24, desc: "a Katon fireball projectile." },
      { name: "LOYALIST · Genjutsu Grab", input: "Back + Special", cost: 22, desc: "close-range command grab → white-flash stagger." },
      { name: "LOYALIST · Kunai Rain", input: "Down + Special", cost: 26, desc: "a volley of kunai rains down." },
      { name: "LOYALIST · Body-Flicker Flurry", input: "Up + Special", cost: 30, desc: "a shunshin multi-hit slash flurry." },
      // THE BLADE — aggressive striker (reached via Variant Swap)
      { name: "BLADE · Kunai Barrage", input: "Neutral + Special", cost: 20, desc: "a 4-kunai fan." },
      { name: "BLADE · Iaido Draw", input: "Down + Special", cost: 26, desc: "a crescent draw-slash (half on block)." },
      { name: "BLADE · Rising Overhead", input: "Up + Special", cost: 28, desc: "an upward launcher (overhead)." },
      { name: "BLADE · Afterimage Feint", input: "Back + Special", cost: 16, desc: "streak behind the foe with i-frames + a cut." },
      { name: "BLADE · Mangekyou Focus", input: "Charge + Special", cost: 24, desc: "a ~4s speed buff." },
      // THE PUPPETEER — ranged / stance-cancel assassin (reached via Variant Swap)
      { name: "PUPPETEER · Gokakyu", input: "Neutral + Special", cost: 28, desc: "a huge rolling fireball." },
      { name: "PUPPETEER · Hosenka", input: "Back + Special", cost: 26, desc: "5 phoenix-flame bullets." },
      { name: "PUPPETEER · Shuriken", input: "Charge + Special", cost: 16, desc: "a 3-shuriken spread." },
      { name: "PUPPETEER · Susanoo Stance", input: "Down + Special", cost: 30, desc: "then Special = Needle Volley / Fwd+Special = Susanoo Sword." },
      { name: "PUPPETEER · Flurry", input: "Up + Special", cost: 30, desc: "a shunshin multi-hit flurry." }
    ],
    ultimate: { name: "Per-identity Ultimate", input: "Ultimate", cost: 100, desc: "LOYALIST = Susanoo: Shunshin Ranbu (the green Susanoo flash-steps around the foe leaving afterimage Susanoo, then converges into a crushing slam) · BLADE = Shunshin: Thousand Cuts (multi-hit finisher) · PUPPETEER = Kotoamatsukami (genjutsu-world backdrop + 3 Mangekyō eyes → the foe's controls mirror & their Specials lock for ~2.5s)." },
    combos: [
      { name: "Signal → Swap", sequence: "Down+Heavy → Grab", desc: "call a partner behind the foe, then swap to it mid-pressure." },
      { name: "Loyalist: Grab → Flurry", sequence: "Back+Special → Up+Special", desc: "stagger, then flurry while they're frozen." },
      { name: "Full cycle", sequence: "Signal→Swap ×3", desc: "Loyalist → Blade → Puppeteer → Loyalist (deterministic)." }
    ]
  }
}

// Grammar-accurate bread-and-butter combos for a character, from comboStandard.js `classify()`.
// The Move List should teach what the fighter can ACTUALLY do — a Fwd+Heavy rekka char must NOT be told
// "Light, Light, Heavy" (only standard-string chars chain light normals), and a zoner has no auto-combo.
const samuraiButtons = ["Light", "Heavy", "Special", "Grab", "Charge", "Ultimate"]
KITS[SAMURAI_ID] = {
  type: "Squad / Form Swapper", difficulty: 5,
  summary: "Six Samurai Rangers share one health bar and one Symbol Power meter. Swap to change your weapon, special and neutral ultimate. Mega Mode stays active through a swap.",
  passive: { name: "Mega Mode", effect: "Hold Charge to reach 90 Symbol Power. Mega Mode drains the meter over time. Tap Charge or run out of Symbol Power to revert." },
  basics: [{ name: "Samurai sword chain", input: "Forward + Heavy, then Heavy twice", desc: "Each follow-up requires a clean hit from the previous swing." }],
  specials: [
    ...SAMURAI_NAMES.map((name, index) => ({
      name: "CALL " + name.toUpperCase(), input: "↓↓ + " + samuraiButtons[index], cost: 0,
      desc: "Switch to the " + name + " Ranger.",
    })),
    { name: "Red · Flame Slash", input: "Special", cost: 35, desc: "A rising flame slash in Mega Mode." },
    { name: "Green · Forest Spear", input: "Special", cost: 35, desc: "A long thrust followed by a leaf-energy wave." },
    { name: "Gold · Light Slash", input: "Special", cost: 35, desc: "A Barracuda Blade swing that launches a light wave." },
    ...SAMURAI_FORMS.flatMap((key, index) => {
      const form = SAMURAI_ELEMENTS[key]
      return form ? [{
        name: SAMURAI_NAMES[index] + " · " + form.special, input: "Special", cost: form.cost,
        desc: key === "pink_samurai_ranger" ? "An upward wind wave for airborne opponents."
          : key === "yellow_samurai_ranger" ? "A wide, slow pulse along the ground." : "A fast water crescent.",
      }] : []
    }),
    ...Object.values(SAMURAI_ZORDS).map(zord => ({
      name: zord.name, input: zord.input, cost: SAMURAI_ZORD_COST, desc: zord.description,
    })),
  ],
  ultimate: { name: "Active Ranger's Ultimate", input: "Neutral + Ultimate", cost: 100,
    desc: "Red: Blazing Strike · Blue: Dragon Current · Green: Verdant Storm · Yellow: Earth Symbol Breaker · Pink: Sky Symbol Tempest · Gold: Light Finale." },
}

KITS.spd_rangers = squadKit(KITS)   // S.P.D. Rangers: dial + every Ranger's specials
KITS.mmpr_rangers = mmprSquadKit(KITS)   // Mighty Morphin Rangers: dial + every Ranger's specials
KITS.ns_squad = nsSquadKit(NS_RED_KIT, NS_YELLOW_KIT, TRIO_KIT)   // Ninja Storm Squad: dial + all five ninjas' specials

export function comboStringFor(rosterKey) {
  const air = { name: "Air Juggle", sequence: "Up-Attack, Jump, Air, Air", desc: "launcher into aerial pressure" }
  const c = classify(rosterKey)
  if (c?.grammar === "rekka") {
    if (c.opener === "grab") return [{ name: "Command Grab", sequence: "Grab", desc: "signature command grab (no strike chain)" }, air]
    if ((c.stages ?? 0) <= 1) return [{ name: "Power Normal", sequence: "Forward + Heavy", desc: "a single committed command-normal (no re-tap chain)" }, air]
    return [
      { name: "Bread & Butter", sequence: "Forward + Heavy, Heavy, Heavy", desc: "command-normal chain — re-tap Heavy on hit to link into the launcher finisher" },
      air,
    ]
  }
  if (c?.grammar === "standard-string") {
    return [
      { name: "Bread & Butter", sequence: "Light, Light, Heavy", desc: "dial-a-combo — the Heavy folds into the Up-Attack launcher" },
      { name: "Special Cancel", sequence: "Heavy, Special", desc: "cancel a Heavy into a special" },
      air,
    ]
  }
  // zoner (or unclassified): single-poke by design — no auto-combo
  return [
    { name: "Zoning Pressure", sequence: "Special, then Light / Heavy pokes", desc: "single-poke fighter — build pressure with specials, not a chained string" },
    air,
  ]
}

// Returns a kit for a character, synthesizing a minimal one from raw character
// data if no hand-authored kit exists (keeps the Move List robust for any
// future fighter added to characters.js).
// DNA SCAN (dnaScan.js) — Ben, Albedo and Kevin: the Move List / Controls Lab rows for the scan and the 6th (DNA) dial slot.
const DNA_ROWS = {
  ben10: "Omnitrix", albedo: "Ultimatrix", kevin_levin: "Osmosian absorption",
}
// Controls Lab hints for the DNA rows: the Lab's usual dummy is a mirror copy (Ben can't scan Ben/Albedo, Kevin can't absorb
// Kevin), so these demos run against a scannable dummy; prep = the scan (and the transform) played for real first, with the
// meter refilled and a long wait for the frozen cinematic. noFatality: these aren't finisher techniques.
const DNA_SCAN_PRESS = { down: true, ultimate: true }, DNA_MORPH_PRESS = { ultimate: true, special: true }
const DNA_LAB = { labDummy: "naruto", labPrepWait: 140, labRefill: true, noFatality: true }
function dnaKitRows(rosterKey) {
  const dev = DNA_ROWS[rosterKey]; if (!dev) return []
  return [
    { name: "DNA Scan", input: "Down + Ultimate", cost: 100, ...DNA_LAB, labTail: 130,
      desc: `${dev} scans the opponent (frozen cinematic) and stores their DNA as a 6th alien for the rest of the match. A new scan replaces it. Can't copy Ben or Albedo.` },
    { name: "DNA Alien (6th slot)", input: "↓↓ + Ultimate (after a DNA Scan)", cost: 25, ...DNA_LAB, labPrep: [DNA_SCAN_PRESS], labTail: 90,
      labPrepNote: "(The demo scans the dummy first.)",
      desc: "Turn into the scanned opponent — their full moveset, in your Omnitrix colours with the badge on the chest. Works from human or straight from another alien. Lasts 20 s, then a 4 s recharge. U + L also works." },
    { name: "Drop the DNA form", input: "↓↓ + Block (while in the DNA form)", cost: 0, ...DNA_LAB, labPrep: [DNA_SCAN_PRESS, DNA_MORPH_PRESS], labAlso: "dna_drop",
      labPrepNote: "(The demo scans the dummy and transforms first.)",
      desc: rosterKey === "kevin_levin" ? "Turn back early." : "Turn back to human. While you're the copy, Down, Down then Light / Heavy / Special / Grab / Charge dials that alien straight away." },
  ]
}
// ALIEN X (alienx.js, 2026-11-30) — Ben and Albedo: every Alien X Decree, the three voices and the four GOD POWERS as Move List /
// Controls Lab rows. Lab hints: the demo equips a loadout with Alien X in dial slot 5 (labLoadout), then really transforms
// (↓, ↓, Charge — labPrep, `_wait` = neutral frames after that press) with the meter kept full; `labAlso: "form:<path>"` = the
// move counts as performed when that field of Alien X's form state turns truthy.
const AX_LOADOUT = ["swampfire", "heatblast", "megawhatt", "goop", "alienx"]
const AX_TRANSFORM = [{ down: true, _wait: 4 }, { down: true, _wait: 4 }, { charge: true, _wait: 150 }]
const AX_LAB = { labLoadout: AX_LOADOUT, labPrep: AX_TRANSFORM, labRefill: true, noFatality: true, labPrepNote: "(The demo turns into Alien X first: ↓↓ + Charge, slot 5.)" }
function alienXKitRows(rosterKey) {
  if (rosterKey !== "ben10" && rosterKey !== "albedo") return []
  const P = AX_PERSONAS[rosterKey === "albedo" ? "albedo" : "ben"], me = P.ben.label, agg = P.bellicus.label, calm = P.serena.label
  const C = AX_COST, G = AX_GOD
  const row = (name, input, cost, desc, path, extra = {}) => ({ name, input, cost, desc, ...AX_LAB, labAlso: "form:" + path, ...extra })
  return [
    { name: "Alien X (transform)", input: "↓↓ + Charge (Alien X in slot 5)", cost: 20, labLoadout: AX_LOADOUT, labRefill: true, noFatality: true, labAlso: "form:kind", labTail: 60,
      desc: "Pick Alien X into your five-alien loadout, then dial his slot. The Celestialsapien: flight (hold Jump in the air), huge damage and toughness, slow Power drain." },
    row("Nullify", "↓↘→ + Special", C.nullify, "A ring 220 px ahead: deletes one enemy projectile inside it and hits anyone in it. +1 Void pip.", "nullify"),
    row("Gravity", "Back + Special", C.gravity, "Crushes the spot the foe stood on: 2 hits + pin on the ground, slam + bounce in the air. +1 Void pip.", "gravity"),
    row("Rewind", "Down + Special", C.rewind, `Back to where he stood 1 s ago, healing up to ${AX_REWIND.HEAL} of the HP lost since. 8 s cooldown.`, "stats.rewinds"),
    row("Void Grasp", "→→ + Special", C.grasp, "Command grab: 3 crushing hits, then a 200 px throw. +1 Void pip.", "stats.grasps"),
    row("Celestial Judgment", "Up + Special", C.judgment, "A pillar of starlight tracks the foe, locks, then crashes down — a launcher.", "judge"),
    row("Reality Blink", "←← + Special", C.blink, "Steps out of reality and reappears behind the foe (invulnerable), then strikes.", "stats.blinks"),
    row("Starfall Dash", "Air + Special", C.starfall, "Air: a diagonal-down falling-star dash. Once per jump.", "star"),
    row("Meteor Decree", "Air ↓ + Special", C.meteor, "Air: dives straight down as a meteor; the landing shockwave hits both sides and launches.", "stats.meteors"),
    row("Star Volley", "Air ← + Special", C.volley, "Air: a fan of three star bolts, forward and down.", "stats.volleys"),
    row("Supernova", "Air ↑ + Special", C.supernova, "Air: he goes nova — a big radial star burst.", "nova"),
    row(`Three Voices (${me} → ${agg} → ${calm})`, "Block + Light", 0, `Switch personality. ${agg}: +40% damage, faster Decrees. ${calm}: +45% defense, cheaper Decrees, less chip. ${me}: a bit of both.`, "switches"),
    row("Absolute Decree", "Ultimate", C.ultimate, "The ultimate: grab, float, three rings and the Big Bang (445 raw). A landed Decree grants ASCENDANCE (+30% damage / defense for 12 s).", "ult", { labTail: 150 }),
    row(`GOD POWER — Council of Three`, "↑ + Ultimate", G.council.cost, `${agg} and ${calm} step out of him for 10 s: ${agg} fires star bolts at the foe, ${calm} heals him, raises his defense and deletes enemy projectiles.`, "council", { labTail: 150 }),
    row("GOD POWER — Reality Rewrite", "← + Ultimate", G.reality.cost, "Takes the fight to OUTER SPACE for 10 s: low gravity, and the foe SUFFOCATES (small steady damage). Cast again for the BOTTOM OF THE OCEAN: the foe wades, sinks and is CRUSHED by the pressure.", "realm", { labTail: 150 }),
    row("GOD POWER — Recast Being", "←← + Ultimate", G.recast.cost, "Rewrites WHO the foe is: they turn into a random fighter for 10 s (their own HP and meter stay), then snap back.", "recast", { labTail: 120 }),
    row("GOD POWER — God's Hand", "Air + Ultimate", G.hand.cost, "He drops down and glides straight at them like a walking god — invulnerable, their legs give way — lifts them by the throat, SNAPS them three times and throws them away.", "hand", { labTail: 180 }),
    row("GOD POWER — Split Reality", "Air ↑ + Ultimate", G.split.cost, "Tears the stage in half where he stands: OUTER SPACE on one side, the BOTTOM OF THE OCEAN on the other, for 10 s. Whichever half the foe stands in hurts them its own way.", "split", { labTail: 150 }),
    row("GOD POWER — Rewrite Being", "→ + Ultimate", G.rewrite.cost, "Rewrites the foe for 8 s: shrunk, slowed, deals half damage to him and takes 30% more.", "rewrite", { labTail: 120 }),
    row("GOD POWER — Puppet Decree", "→→ + Ultimate", G.puppet.cost, "Mind control for 3 s: the foe can't attack, block, Special or Ultimate — YOUR ← / → / Jump move THEM. A hit on him breaks it.", "puppet", { labTail: 150 }),
  ]
}
// CONTROLS LAB ALIEN PICKER (2026-11-30, owner: "you can't pick a certain alien and then see which one"): a Ben / Albedo character
// carrying `_labAlien` (an aliens.js READY registry entry, set by the Lab only) gets THAT alien's Move List: its normals (names from
// the registry `moves`, frame data from its `basic_attacks`), one card per Special direction + air Specials + its Ultimate. Every card's
// demo equips the alien in dial slot 5 and really transforms first (↓↓ + Charge). Alien X gets his full named rows (alienXKitRows).
const labAlienLoadout = id => [...["swampfire", "heatblast", "megawhatt", "goop", "xlr8"].filter(k => k !== id).slice(0, 4), id]
export function labAlienKit(rosterKey, def) {
  const id = def.id, nm = def.displayName || id, mv = def.moves || {}, B = def.basic_attacks || {}
  const LAB = { labLoadout: labAlienLoadout(id), labPrep: AX_TRANSFORM, labRefill: true, noFatality: true, labPrepNote: `(The demo turns into ${nm} first: ↓↓ + Charge, slot 5.)` }
  const fd = b => b ? `${b.startup != null ? b.startup + "-frame startup, " : ""}${b.damage != null ? b.damage + " raw damage" : ""}`.replace(/, $/, "") : ""
  const basics = [
    { name: mv.jab || "Jab", input: "Light", desc: fd(B.light), ...LAB, labAlso: "*" },
    { name: mv.heavy || "Heavy", input: "Heavy", desc: fd(B.heavy), ...LAB, labAlso: "*" },
    { name: mv.low || "Low", input: "Down + Light", desc: fd(B.down || B.low), ...LAB, labAlso: "*" },
    { name: mv.launcher || "Launcher", input: "Up-Attack", desc: fd(B.up), ...LAB, labAlso: "*" },
    { name: mv.air || "Air", input: "Air + Light", desc: fd(B.air), ...LAB, labAlso: "*" },
  ]
  const named = Object.keys(mv).filter(k => /^special\d+$/.test(k)).sort((x, y) => +x.slice(7) - +y.slice(7)).map(k => mv[k])
  const extra = ["defense", "passive", "mach"].filter(k => mv[k]).map(k => mv[k])
  const list = named.join(" · ")
  const specials = id === "alienx" ? alienXKitRows(rosterKey).filter(r => r.labPrep) : [
    ["Special", "neutral"], ["Forward + Special", "forward"], ["Back + Special", "back"], ["Down + Special", "down"], ["Up + Special", "up"],
    ["Air + Special", "in the air"], ["Air ↓ + Special", "in the air, holding down"],
  ].map(([input, how]) => ({ name: `${nm} — Special (${how})`, input, cost: null, ...LAB, labAlso: "cast",
    desc: `${nm}'s Special ${how}. Watch the demo to see which one comes out. Its specials: ${list || "—"}.${extra.length ? " Also: " + extra.join(" · ") + "." : ""}` }))
  if (id !== "alienx" && mv.ultimate) specials.push({ name: mv.ultimate, input: "Ultimate", cost: null, ...LAB, labAlso: "cast", labTail: 150, desc: `${nm}'s ultimate.` })
  return { type: `Ben 10 — ${nm}`, energy: "Omnitrix Power", difficulty: "—", summary: `${nm} (picked in the Lab's alien picker).`, basics, specials }
}
// JESUS DIVINE BRAWLER (jesusBrawler.js): the close-range god moves, as Lab rows (demoed from right next to the dummy)
function jesusBrawlerRows(rosterKey) {
  if (rosterKey !== "jesus") return []
  const r = (name, input, cost, desc, extra = {}) => ({ name, input, cost, desc, labGap: 30, labAlso: "*", labTail: 40, ...extra })
  return [
    r("Divine Haymaker", "Special", JB.haymaker.cost, "Up close: his neutral Special is one wind-up god punch that sends them flying across the stage."),
    r("Sevenfold Rush", "Forward + Special", JB.rush.cost, "Close or mid range: he surges in and lands six blessed jabs, then a launching finisher.", { labTail: 50 }),
    r("Earthshaker", "Down + Special", JB.stomp.cost, "Up close: a stomp that cracks the stage: every grounded foe nearby bounces into the air."),
    r("Heaven's Uppercut", "Up + Special", JB.uppercut.cost, "Up close: an invulnerable rising uppercut; he rises with them."),
    r("Judgment Throw", "Back + Special", JB.throw.cost, "Up close: an unblockable command grab: he lifts them overhead and slams them down behind him.", { labGap: 10, labTail: 60 }),
    r("Hammer of Heaven", "Air + Special", JB.hammer.cost, "Close: he dives fist-first out of the air; the landing shockwave hits all around him."),
  ]
}
export function getKit(rosterKey, character = null) {
  if (character && character._labAlien && (rosterKey === "ben10" || rosterKey === "albedo")) return labAlienKit(rosterKey, character._labAlien)
  const _k = _getKitBase(rosterKey, character)
  const _extra = [...dnaKitRows(rosterKey), ...jesusBrawlerRows(rosterKey)]   // alien moves live in the Lab's "Practice as" alien picker (labAlienKit), not in human Ben's list
  if (_k && rosterKey === "jesus") return { ..._k, specials: [...jesusRangedRows(character), ..._extra] }   // his REAL inputs (not the generic guess)
  return _k && _extra.length ? { ..._k, specials: [...(_k.specials || []), ..._extra] } : _k
}
// JESUS's ranged Specials as abilities.executeJesusSpecial routes them (beyond JB.CLOSE; Forward beyond JB.MID — closer, the
// Divine Brawler moves take those inputs). Each Lab demo starts at a distance where the ranged move is the one that comes out.
function jesusRangedRows(character) {
  const sp = character?.specials || {}, c = (k, d) => sp[k]?.cost ?? d
  const r = (name, input, cost, desc, labGap) => ({ name, input, cost, desc, labGap, labAlso: "*", labTail: 40 })
  return [
    r("Lion Summon", "Special", c("lionSummon", 30), "At range: a lion charges across the stage at the foe.", 250),
    r("Holy Fire", "Forward + Special", c("holyFire", 28), "From far away: a holy-fire projectile. (Closer in, Forward + Special is Sevenfold Rush.)", 360),
    r("Faith Barrier", "Back + Special", c("faithBarrier", 35), "At range: a green shield bubble — about 0.8 s of invulnerability.", 200),
    r("Ascension", "Up + Special", c("ascension", 26), "At range: rises on a cloud with brief invulnerability (escape / anti-air).", 200),
    r("Blessed Roar", "Down + Special", c("blessedRoar", 40), "At range: a roar that hits a foe within ~240 px and HEALS him for part of the damage.", 150),
    r("Holy Lightning", "Air + Special", c("holyLightning", 28), "At range: a lightning bolt fired down-forward from the air.", 260),
  ]
}
function _getKitBase(rosterKey, character = null) {
  const _cf = cloneFighterKitRows(rosterKey)   // CLONE FIGHTERS: the summon → pick clone moves (cloneFighterSets.js) join the specials list
  if (KITS[rosterKey]) return _cf.length ? { ...KITS[rosterKey], specials: [...(KITS[rosterKey].specials || []), ..._cf] } : KITS[rosterKey]
  if (!character) return null
  const specials = Object.entries(character.specials || {}).map(([k, v], i) => ({
    name: k.replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase()).trim(),
    input: i === 0 ? "Special" : i === 1 ? "Down + Special" : "Forward + Special",
    cost: v.cost || 0,
    desc: v.effect || "special technique"
  }))
  return {
    type: (character.archetypes || []).join(" / ") || "Fighter",
    energy: character.traits?.energyType ? String(character.traits.energyType).replace(/_/g, " ") : "None",
    difficulty: "Medium",
    summary: `${character.name} — ${(character.archetypes || []).join(", ")} fighter.`,
    passive: character.passive || { name: "—", effect: "No special passive." },
    basics: [
      { name: "Light Attack", input: "Light", desc: "fast poke" },
      { name: "Heavy Attack", input: "Heavy", desc: "knockback strike" },
      { name: "Up-Attack",    input: "Up-Attack", desc: "launcher — starts air combos" },
      { name: "Air Attack",   input: "Air (jump + Light)", desc: "aerial" },
      { name: "Down-Air",     input: "Down-Air (jump + Heavy)", desc: "spike" },
      { name: "Grab",         input: "Grab", desc: "throw" }
    ],
    specials: (specials.length || _cf.length) ? [...specials, ..._cf] : [{ name: "—", input: "Special", cost: 0, desc: "no specials" }],
    mobility: { name: "Dash", input: "Dash / Double-tap", cost: 0, desc: "quick reposition" },
    ultimate: { name: character.ultimate?.name || "Ultimate", input: "Ultimate (full meter)", cost: character.ultimate?.cost || 100, desc: character.ultimate?.effect || "powerful finisher" },
    combos: comboStringFor(rosterKey)
  }
}

// NARUTO 3D — same kit as base Naruto, own Ultimate (Nine-Tails Link → playable 3-D Kurama) + Kurama-form Special.
KITS.naruto3d = {
  ...KITS.naruto,
  summary: "Naruto rendered from a 3-D model. Base Naruto's Rasengan / Shadow Clone kit — and his Ultimate turns him INTO the Nine-Tails Kurama for 10 seconds.",
  ultimate: { name: "Nine-Tails Link", input: "Ultimate (half meter)", cost: 95, desc: "become the 3-D Kurama for 10s: giant beast body, x1.6 damage; Special in this form = Tailed Beast Bomb (25 chakra)" },
  specials: [...(KITS.naruto.specials || []), { name: "Tailed Beast Bomb", input: "Special (only in Kurama form)", cost: 25, desc: "Kurama fires a Bijuudama straight ahead" }],
}
