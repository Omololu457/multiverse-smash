// comboStandard.js
// ─────────────────────────────────────────────────────────────────────────────
// CODIFIED normal-attack COMBO-STRING STANDARD (combo-string standardization — Stage A).
//
// This is the SINGLE, inspectable source of truth for:
//   1. COMBO_STANDARD — the canonical combo grammar the roster is measured against.
//   2. REKKA         — the per-character classification of every command-normal chain
//                      as it exists RIGHT NOW (conforms / deviates / exception).
//   3. NO_REKKA      — the ~19 characters with no chain, split by the locked decision
//                      (blessed zoners / un-built melee to build / review-in-stage).
//
// It CHANGES NO INPUT MAPPING. It only names, in data, what the audit found and what the
// locked plan targets, so `harness/combo_standard_audit.mjs` can (a) hold a green/red
// conformance baseline, (b) cross-check the claims against abilities.js source, and
// (c) print the Stage B/C/D worklist. As each stage lands, update the entry's `status`
// (and the harness's expected counts) — the test then tracks progress automatically.
//
// Full audit + the locked decisions this encodes: COMBO_STANDARDIZATION_AUDIT.md.
//
// ARCHITECTURE REMINDER (why "combo strings" live here and not in characters.js):
//   combat.js updateCombat fires ONE move per press — there is NO native Light→Light /
//   Light→Heavy chaining. The ONLY universal cancel route is the Up-Attack launcher →
//   jump-cancel → air normal → down_air spike (roster-wide, unchanged). Every LINKED
//   ground string comes from a per-character updateXCommandCombat driver in abilities.js
//   that queues `_rekkaNext` and advances it through the shared combat.js `rekkaContinue`
//   / `cancelWindowOpen` gate. This registry classifies those drivers.
// ─────────────────────────────────────────────────────────────────────────────

// The canonical grammar. Every NON-EXCEPTION character should read as this shape.
export const COMBO_STANDARD = {
  opener:     "fwd+heavy",   // Forward + Heavy from neutral, grounded — opens the ground chain
  retap:      "heavy",       // a FRESH Heavy edge during recovery advances the chain (cancel-on-hit)
  stages:     3,             // opener → mid → finisher (2–4 tolerated; 3 is the target shape)
  finisher:   "launcher",    // the finisher LAUNCHES → jump-cancel into the universal air combo
  requireHit: true,          // whiff/block ENDS the string (no timing-only links by default)
  airRoute:   "upAttack → jump-cancel → air → down_air",   // the roster-wide air-combo route (universal)
  inputBufferFrames: 10,     // input.js INPUT_BUFFER_FRAMES — shared, global (~167ms @60fps); raised
                             // 7→10 so the buffer covers the post-normal attackCooldown lock (=10) and
                             // early-recovery re-presses aren't dropped (see input_buffer_recovery test)
}

// Status vocabulary:
//   "conforms"          — matches COMBO_STANDARD on the core axes (opener/retap/finisher/requireHit)
//   "deviates-opener"   — Stage B target: chain opens on Down+Heavy, convert to Forward+Heavy
//   "deviates-finisher" — Stage C target: Fwd+Heavy chain but finisher does NOT launch (heavy ender)
//   "exception"         — deliberately preserved; NEVER remapped (see `note`)
//
// `srcRequireHit: true` marks entries whose driver has a single, unambiguous
// `rekkaContinue({ ..., requireHit: X })` the harness can cross-check against `requireHit` below.
// Drivers with 0 or multiple rekkaContinue calls (single-move / grab / dual-string / super-branch)
// set it false — the harness skips the source check for them.
export const REKKA = [
  { key: 'kevin_levin', source: 'kevinState.js', driver: 'kevinCommand', opener: 'light', retap: 'light', stages: 3, finisher: 'heavy', requireHit: true, srcRequireHit: false, status: 'exception', note: 'Three fresh Light presses on confirmed contact in both forms.' },
  { key: 'mr_incredible', source: 'mrIncredibleState.js', driver: 'mrCommand', opener: 'light', retap: 'light', stages: 3, finisher: 'heavy', requireHit: true, srcRequireHit: false, status: 'exception', note: 'User-authored fresh Light → Light → finishing punch; one fighter across veteran/prime. Separate shared launcher → jump-cancel → air route.' },
  { key: 'zoro', source: 'zoro.js', driver: 'updateZoroCommandCombat', opener: 'light', retap: 'light→heavy', stages: 3, finisher: 'launcher', requireHit: false, srcRequireHit: false, status: 'exception', note: 'Jab → Slash → Heavy-slash launcher (the L,L,H grammar) driven by his OWN command layer on contact (hit or block); motion-input specials. Not the Fwd+Heavy rekka opener.' },
  { key: 'luffy', source: 'luffy.js', driver: 'updateLuffyCommandCombat', opener: 'fwd+heavy', retap: 'heavy', stages: 3, finisher: 'launcher', requireHit: true, srcRequireHit: true, status: 'conforms', note: 'Up+Heavy confirmed branch chooses launcher; default final Heavy knocks away. Separate fresh Light three-stage chain.' },
  // ── CONFORMS — Forward+Heavy · Heavy re-tap · launcher finisher · requireHit:true ──────────────
  { key: "vegeta",              driver: "updateVegetaCommandCombat",       opener: "fwd+heavy", retap: "heavy", stages: 4, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",   note: "4-stage vgFkick1→…→vgUpFinish" },
  { key: "ben10",               driver: "updateBen10CommandCombat",        opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",   note: "form-gated opener (benJab/xlCombo/dhSwing)" },
  { key: "omniman",             driver: "updateOmniManCommandCombat",      opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",   note: "+ free Fwd+Light poke" },
  { key: "chrollo",             driver: "updateChrolloCommandCombat",      opener: "fwd+heavy", retap: "heavy", stages: 2, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",   note: "deliberately short 2-stage" },
  { key: "batman",              driver: "updateBatmanCommandCombat",       opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",   note: "Stage B: converted Down+Heavy → Fwd+Heavy (audit had mislabeled as Fwd)" },
  { key: "superman",            driver: "updateSupermanCommandCombat",     opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",   note: "" },
  { key: "zenitsu",             driver: "updateZenitsuCommandCombat",      opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",   note: "Stage B: converted Down+Heavy → Fwd+Heavy (audit had mislabeled as Fwd)" },
  { key: "miwa",                driver: "updateMiwaCommandCombat",         opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",   note: "katana battojutsu string" },
  { key: "ichigo",              driver: "updateIchigoCommandCombat",       opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",   note: "multiple grounded entries (dash/back/down/fwd)" },
  { key: "pain",                driver: "updatePainCommandCombat",         opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",   note: "+ Fwd+Light jab; forward-locked" },
  { key: "minato",              driver: "updateMinatoCommandCombat",       opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",   note: "" },
  { key: "obito",               driver: "updateObitoCommandCombat",        opener: "fwd+heavy", retap: "heavy", stages: 2, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",   note: "staff 2-stage; Grab = Kamui" },
  { key: "omololu",             driver: "updateOmoluCommandCombat",        opener: "fwd+heavy", retap: "heavy", stages: 2, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",   note: "ported from Obito (no Kamui grab)" },
  { key: "saiki",               driver: "updateSaikiCommandCombat",        opener: "fwd+heavy", retap: "heavy", stages: 4, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",   note: "projectile-gated hit (bolt must land)" },
  { key: "samurai_red_ranger",  driver: "updateSamuraiRangerCommandCombat", opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true, status: "conforms",   note: "shared samurai driver (red/gold/green)" },
  { key: "gold_samurai_ranger", driver: "updateSamuraiRangerCommandCombat", opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true, status: "conforms",   note: "shared samurai driver" },
  { key: "green_samurai_ranger", driver: "updateSamuraiRangerCommandCombat", opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true, status: "conforms",  note: "shared samurai driver" },

  // ── STAGE B CONVERTED — Down+Heavy → Forward+Heavy openers (now conform on opener) ─────────────
  { key: "killua",   driver: "updateKilluaCommandCombat",   opener: "fwd+heavy", retap: "heavy", stages: 4, finisher: "launcher", requireHit: true, srcRequireHit: true, status: "conforms", note: "Stage B: Down+Heavy → Fwd+Heavy; 4-stage barrage" },
  { key: "hisoka",   driver: "updateHisokaCommandCombat",   opener: "fwd+heavy", retap: "heavy", stages: 2, finisher: "launcher", requireHit: true, srcRequireHit: true, status: "conforms", note: "Stage B: Down+Heavy → Fwd+Heavy" },
  { key: "flash",    driver: "updateFlashCommandCombat",    opener: "fwd+heavy", retap: "heavy", stages: 2, finisher: "launcher", requireHit: true, srcRequireHit: true, status: "conforms", note: "Stage B: Down+Heavy → Fwd+Heavy" },
  { key: "gon",      driver: "updateGonCommandCombat",      opener: "fwd+heavy", retap: "heavy", stages: 2, finisher: "launcher", requireHit: true, srcRequireHit: true, status: "conforms", note: "Stage B: Down+Heavy → Fwd+Heavy" },

  // ── STAGE C CONVERTED — heavy ender → launcher finisher (now conform) ──────────────────────────
  { key: "netero",   driver: "updateNeteroCommandCombat",   opener: "fwd+heavy", retap: "heavy", stages: 2, finisher: "launcher", requireHit: true, srcRequireHit: true, status: "conforms", note: "Stage B opener + Stage C finisher (down_attck_2 now launches)" },
  { key: "ghostface", driver: "updateGhostfaceCommandCombat", opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true, status: "conforms", note: "Surprise Sydney rekka — Stage B opener + Stage C launcher (ghostfaceCombo3); Dread bleed special" },
  { key: "shinobu",  driver: "updateShinobuCommandCombat",  opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true, status: "conforms", note: "Stage C: shinobuG3 now launches; poison-dance" },
  { key: "inosuke",  driver: "updateInosukeCommandCombat",  opener: "fwd+heavy", retap: "heavy", stages: 5, finisher: "launcher", requireHit: true, srcRequireHit: true, status: "conforms", note: "Stage C: inosukeB5 now launches; 5-stage flurry" },
  { key: "tobirama", driver: "updateTobiramaCommandCombat", opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true, status: "conforms", note: "Stage C: tobiComboFin now launches (was downward-slam heavy ender)" },

  // ── EXCEPTIONS — deliberately preserved, NEVER remapped ────────────────────────────────────────
  { key: "maki",          driver: "updateMakiCommandCombat",    opener: "fwd+heavy",  retap: "heavy",       stages: 3, finisher: "heavy",    requireHit: true,  srcRequireHit: true,  status: "exception", note: "TIGHT cancel window _cancelWindowFrames=5 (Heavenly-Vow power tradeoff)" },
  { key: "madara",        driver: "updateMadaraCommandCombat",  opener: "fwd+heavy",  retap: "none",        stages: 1, finisher: "none",     requireHit: null,  srcRequireHit: false, status: "exception", note: "single Susanoo punch, NO chain; 7-special scope kit (BALANCE_AUDIT)" },
  { key: "sasuke",        driver: "updateSasukeCommandCombat",  opener: "grab",       retap: "none",        stages: 1, finisher: "none",     requireHit: null,  srcRequireHit: false, status: "exception", note: "grab-only (Skeletal Grab), no strike chain" },
  { key: "zaraki",        driver: "updateZarakiCommandCombat",  opener: "fwd+heavy",  retap: "none",        stages: 1, finisher: "none",     requireHit: null,  srcRequireHit: false, status: "exception", note: "Base = single directional pokes, no chain" },
  { key: "zaraki_shikai", driver: "updateZarakiCommandCombat",  opener: "light|heavy", retap: "light|heavy", stages: 4, finisher: "launcher", requireHit: true,  srcRequireHit: false, status: "exception", note: "Shikai 4-stage dual-button rekka" },
  { key: "nezuko",        driver: "updateNezukoCommandCombat",  opener: "fwd/down+heavy", retap: "special", stages: 2, finisher: "launcher", requireHit: true,  srcRequireHit: false, status: "exception", note: "finisher advanced by SPECIAL edge, not Heavy; directional heavy singles" },
  { key: "omega_ranger",  driver: "updateOmegaRangerCommandCombat", opener: "fwd+heavy / back+light", retap: "heavy|light", stages: 7, finisher: "launcher", requireHit: true, srcRequireHit: false, status: "exception", note: "dual string: 3-stage Heavy kick + 7-stage Light sword" },
  { key: "red_ranger_mmpr", driver: "updateRedRangerMmprCommandCombat", opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true, status: "conforms", note: "3-stage punch chain (rrRekka1→2→3 super-360 launcher) + air-Heavy dive-kick poke" },
  { key: "rengoku",       driver: "updateRengokuCommandCombat", opener: "fwd+heavy",  retap: "heavy/special", stages: 3, finisher: "heavy",  requireHit: true,  srcRequireHit: false, status: "exception", note: "dual-tier: normal Heavy chain + Special super-branch; separate air chain" },

  // ── STAGE G — ROSTER-DRIFT COVERAGE (2026-08-29) ────────────────────────────────────────────────
  // 46 characters were added to the roster after Stages A–F and had silently escaped the partition
  // guardrail (harness §2 was red: "unclassified: …"). This block closes that gap. It is a COVERAGE
  // classification, NOT a combo re-design: for each entry the driver is verified to EXIST (§3), its
  // Forward-idiom opener is verified in source (§5, `fighter.facing === 1 ? !!inputState.right`), and
  // `requireHit` is source-cross-checked where a single literal exists (§4, srcRequireHit:true). The
  // `stages`/`finisher` fields are the standard target shape, not a per-char frame re-audit — combo
  // DAMAGE-DECAY itself was separately confirmed correct for these via harness/combo_flow_roster.mjs
  // (the earlier "flat damage" reading was CPU-starvation flakiness under concurrent test load, not a
  // real scaling bug — proven by clean 3× isolated re-runs). See updates.TXT Part 3 diagnosis.
  { key: "alt_sukuna",        driver: "updateAltSukunaCommandCombat",       opener: "fwd+heavy", retap: "heavy", stages: 2, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Fwd+Heavy cleave rekka (driver + Fwd idiom verified)" },
  { key: "aoi_todo",          driver: "updateAoiTodoCommandCombat",         opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Fwd+Heavy chain (Boogie Woogie cameo kit)" },
  { key: "baki",              driver: "updateBakiCommandCombat",            opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Fwd+Heavy martial-arts chain" },
  { key: "bardock",           driver: "updateBardockCommandCombat",         opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Blade Rush Fwd+Heavy sword rekka" },
  { key: "genos",             driver: "updateGenosCommandCombat",           opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Fwd+Heavy jet-punch chain" },
  { key: "ghostface_billy",   driver: "updateGhostfaceCommandCombat",       opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: shares Ghostface driver (Billy variant)" },
  { key: "gohan",             driver: "updateGohanCommandCombat",           opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Rush Combo Fwd+Heavy rekka" },
  { key: "gotenks",           driver: "updateGotenksCommandCombat",         opener: "fwd+heavy", retap: "heavy", stages: 2, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Kamikaze Barrage Fwd+Heavy rekka" },
  { key: "hashirama",         driver: "updateHashiramaCommandCombat",       opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Fwd+Heavy Mokuton chain" },
  { key: "ippo",              driver: "updateIppoCommandCombat",            opener: "fwd+heavy", retap: "heavy", stages: 2, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Y-Jabs Fwd+Heavy boxing rekka" },
  { key: "iron_man",          driver: "updateIronManCommandCombat",         opener: "fwd+heavy", retap: "heavy", stages: 2, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Fwd+Heavy repulsor melee chain" },
  { key: "iron_man_2",        driver: "updateIronMan2CommandCombat",        opener: "fwd+heavy", retap: "heavy", stages: 2, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Fwd+Heavy chain (Data East variant)" },
  { key: "iron_man_3",        driver: "updateIronManCommandCombat",         opener: "fwd+heavy", retap: "heavy", stages: 2, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: shares IronMan driver (GBA variant)" },
  { key: "kakashi",           driver: "updateKakashiCommandCombat",         opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Fwd+Heavy chain (teleport kit)" },
  { key: "kiba",              driver: "updateKibaCommandCombat",            opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: false, status: "conforms",  note: "Stage G coverage: Fwd+Heavy Fang chain (no single requireHit literal → src-check skipped)" },
  { key: "l_ryuuzaki",        driver: "updateLRyuuzakiCommandCombat",       opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: capoeira Fwd+Heavy chain" },
  { key: "mayuri",            driver: "updateMayuriCommandCombat",          opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Fwd+Heavy chain (Bankai kit)" },
  { key: "orochimaru",        driver: "updateOrochimaruCommandCombat",      opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Fwd+Heavy serpent chain" },
  { key: "saitama",           driver: "updateSaitamaCommandCombat",         opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Spin-Punch Fwd+Heavy rekka" },
  { key: "six_paths_pain",    driver: "updatePainCommandCombat",            opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: shares Pain driver (Six Paths)" },
  { key: "superman_classic",  driver: "updateSupermanClassicCommandCombat", opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Man of Steel Fwd+Heavy rekka" },
  { key: "superman_dcuc",     driver: "updateSupermanDcucCommandCombat",    opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Kryptonian Rush Fwd+Heavy rekka" },
  { key: "superman_fighter",  driver: "updateSupermanFighterCommandCombat", opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Kryptonian Barrage Fwd+Heavy rekka" },
  { key: "superman_new52",    driver: "updateSupermanNew52CommandCombat",   opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Speeding Bullet Fwd+Heavy rekka" },
  { key: "toji",              driver: "updateTojiCommandCombat",            opener: "fwd+heavy", retap: "heavy", stages: 4, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: A-B-C-A+B Fwd+Heavy rekka (was the pre-existing unclassified gap)" },
  { key: "vegeta_dark",       driver: "updateVegetaDarkCommandCombat",      opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Villain's Rush Fwd+Heavy rekka" },
  { key: "vegito",            driver: "updateVegitoCommandCombat",          opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: Fwd+Heavy chain" },
  { key: "yuta",              driver: "updateYutaCommandCombat",            opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true,  status: "conforms",  note: "Stage G coverage: yutaCombo Fwd+Heavy chain" },

  // ── STAGE G — driver present but NOT a standard Fwd+Heavy launcher-rekka (preserved as exceptions) ──
  // These have a command-combat driver (so they're real REKKA-family entries, not zoners) but either the
  // opener isn't the standard forward idiom (boruto/isshiki are Karma/Daikokuten-gated) or the driver has
  // no standard `rekkaContinue` launcher chain (directional strings / construct specials). Never remapped.
  { key: "boruto",            driver: "updateBorutoCommandCombat",          opener: "special-gated", retap: "none", stages: 1, finisher: "none", requireHit: null, srcRequireHit: false, status: "exception", note: "Stage G: Karma/absorb-gated opener, not the standard Fwd idiom" },
  { key: "isshiki",           driver: "updateIsshikiCommandCombat",         opener: "special-gated", retap: "none", stages: 1, finisher: "none", requireHit: null, srcRequireHit: false, status: "exception", note: "Stage G: Daikokuten-gated opener, not the standard Fwd idiom" },
  { key: "green_lantern",     driver: "updateGreenLanternCommandCombat",    opener: "fixed-slot",    retap: "none", stages: 1, finisher: "none", requireHit: null, srcRequireHit: false, status: "exception", note: "Stage G: fixed-slot construct specials (Option B large-kit), no standard rekka chain" },
  { key: "kurapika",          driver: "updateKurapikaCommandCombat",        opener: "directional",   retap: "none", stages: 1, finisher: "none", requireHit: null, srcRequireHit: false, status: "exception", note: "Stage G: chain-scan driver, no standard rekkaContinue launcher chain" },
  { key: "naoya",             driver: "updateNaoyaCommandCombat",           opener: "directional",   retap: "heavy→light (timed)", stages: 3, finisher: "launcher", requireHit: null, srcRequireHit: false, status: "exception", note: "Stage G: PLANNED ROUTE — committed timing-window rekka (Fwd+Heavy → H → L); a LATE or WRONG follow-up self-freezes Naoya 1s (no standard cancel-on-hit rekkaContinue chain)" },
  { key: "onoki",             driver: "updateOnokiCommandCombat",           opener: "directional",   retap: "none", stages: 1, finisher: "none", requireHit: null, srcRequireHit: false, status: "exception", note: "Stage G: Jinton zoner kit, no standard rekka chain" },
  { key: "spiderman",         driver: "updateSpidermanCommandCombat",       opener: "directional",   retap: "none", stages: 1, finisher: "none", requireHit: null, srcRequireHit: false, status: "exception", note: "Stage G: web/combo driver without a standard rekkaContinue chain" },
  { key: "yamamoto",          driver: "updateYamamotoCommandCombat",        opener: "directional",   retap: "none", stages: 1, finisher: "none", requireHit: null, srcRequireHit: false, status: "exception", note: "Stage G: flame directional kit, no standard rekka chain" },

  // ── 2026-11-29 COVERAGE PASS — roster drift since Stage G (60 chars were unclassified) ────────────
  // Classification only, no combo re-design. Samurai Blue/Yellow/Pink (+ the samurai_rangers squad, whose
  // every form is a SAMURAI_FORMS key) share updateSamuraiRangerCommandCombat — the standard Fwd+Heavy →
  // Heavy → samRekkaFin launcher, requireHit:true — so they CONFORM. Every other new char below owns a
  // per-character command layer in its own module (dispatched from game.js; returns 'consumed' | 'grab')
  // that is NOT the Fwd+Heavy rekka idiom: Light-opened jab strings + clean-contact cancel routes, motion
  // specials, or whole-kit layers. Those are exceptions (srcRequireHit:false — none has a single literal
  // `rekkaContinue({ requireHit })`; the ones that call rekkaContinue use the default). Duo/squad wrappers
  // swap fighter.rosterKey to the active form at runtime, so they run that form's driver.
  { key: "blue_samurai_ranger",   driver: "updateSamuraiRangerCommandCombat", opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true, status: "conforms", note: "2026-11-29: shared samurai driver (SAMURAI_FORMS)" },
  { key: "yellow_samurai_ranger", driver: "updateSamuraiRangerCommandCombat", opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true, status: "conforms", note: "2026-11-29: shared samurai driver (SAMURAI_FORMS)" },
  { key: "pink_samurai_ranger",   driver: "updateSamuraiRangerCommandCombat", opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true, status: "conforms", note: "2026-11-29: shared samurai driver (SAMURAI_FORMS)" },
  { key: "samurai_rangers",       driver: "updateSamuraiRangerCommandCombat", opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: true, status: "conforms", note: "2026-11-29: squad wrapper — every form is a SAMURAI_FORMS key on the shared samurai driver" },

  // Teen Titans / DC
  { key: "cyborg",      source: "cyborg.js",   driver: "updateCyborgCommandCombat",   opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (cyborg.js) — Light/command chains via rekkaContinue on Heavy edge + committed weapon/vent/slam specials; not the Fwd+Heavy opener" },
  { key: "beast_boy",   source: "beastBoy.js", driver: "updateBeastBoyCommandCombat", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (beastBoy.js) — Light & Wild Chain animal strings, directional animal Specials; not the Fwd+Heavy opener" },
  { key: "raven",       source: "raven.js",    driver: "updateRavenCommandCombat",    opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (raven.js) — Light chain + clean-contact cancels, directional soul-self Specials; not the Fwd+Heavy opener" },
  { key: "starfire",    source: "starfire.js", driver: "updateStarfireCommandCombat", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (starfire.js) — Light chain + starbolt Specials, Charge = levitation toggle; no rekkaContinue chain" },
  { key: "robin",       source: "robin.js",    driver: "updateRobinCommandCombat",    opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (robin.js) — Light chain & staff cancels, gadget Specials, Remote Override; no rekkaContinue chain" },
  { key: "green_arrow",                        driver: "updateGreenArrowCommandCombat", opener: "motion", retap: "none", stages: 1, finisher: "none", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: trick-arrow MOTIONS on attack buttons (qcf/qcb/dd + L/H/Up) + →+Heavy bow slash; consumes only when an arrow fires — no chain" },

  // JJK (MSV1 Shinjuku builds + Megumi/Higuruma)
  { key: "megumi_fushiguro", source: "megumi.js",         driver: "updateMegumiCommandCombat",   opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (megumi.js) — chain & heavy cancels, summon gestures, Shadow Step; no rekkaContinue chain" },
  { key: "higuruma",         source: "higuruma.js",       driver: "updateHigurumaCommandCombat", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (higuruma.js) — chain/heavy/special cancels on a CLEAN hit, gavel Specials; no rekkaContinue chain" },
  { key: "gojo_shinjuku",    source: "gojoShinjuku.js",   driver: "updateGsCommandCombat",       opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: whole-kit command layer (gojoShinjuku.js) — every move incl. normals/throw starts here; no rekkaContinue chain" },
  { key: "sukuna_shinjuku",  source: "sukunaShinjuku.js", driver: "updateSksCommandCombat",      opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: whole-kit command layer (sukunaShinjuku.js) — every move starts here (grab handed back); no rekkaContinue chain" },

  // Invincible
  { key: "omniman_viltrum",  source: "omnimanViltrum.js", driver: "updateOmvCommandCombat", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: whole-kit command layer (omnimanViltrum.js) — Jab → Straight on contact → Haymaker; no rekkaContinue chain" },
  { key: "invincible",       source: "invincible.js",     driver: "updateInvCommandCombat", opener: "light", retap: "light", stages: 6, finisher: "launcher", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: whole-kit command layer (invincible.js) — Jab → mash-Light BARRAGE (up to 6, last launches); no rekkaContinue chain" },

  // The Incredibles + tributes
  { key: "dash_parr",   source: "dashParr.js",   driver: "updateDashParrCommandCombat",   opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (dashParr.js) — Jab → Jab → Heavy on contact via ROUTES cancel table + motion specials; no rekkaContinue chain" },
  { key: "syndrome",    source: "syndrome.js",   driver: "updateSyndromeCommandCombat",   opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (syndrome.js) — chain & heavy cancels, L2-modified Specials; no rekkaContinue chain" },
  { key: "dseyl",       source: "dseyl.js",      driver: "updateDseylCommandCombat",      opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: generated copy of the Syndrome command layer (dseyl.js) + Flash Time; no rekkaContinue chain" },
  { key: "frozone",     source: "frozone.js",    driver: "updateFrozoneCommandCombat",    opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (frozone.js) — chain & cancels, ice Specials; no rekkaContinue chain" },
  { key: "enoch",       source: "enoch.js",      driver: "updateEnochCommandCombat",      opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (enoch.js) — chains & cancels, numpad motion specials (236236/623/236/214/22), glide; no rekkaContinue chain" },
  { key: "violet",      source: "violet.js",     driver: "updateVioletCommandCombat",     opener: "light", retap: "none", stages: 1, finisher: "none", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (violet.js) — single normals (Jab/Heavy/Launcher) + motion force-field Specials; no rekkaContinue chain" },
  { key: "elastigirl",  source: "elastigirl.js", driver: "updateElastigirlCommandCombat", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (elastigirl.js) — clean-hit cancels, numpad motion stretch Specials; no rekkaContinue chain" },

  // One Piece
  { key: "buggy",   source: "buggy.js",  driver: "updateBuggyCommandCombat",  opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (buggy.js) — Jab → Knife slash L,L → Heavy carve + motion specials; no rekkaContinue chain" },
  { key: "sanji",   source: "sanji.js",  driver: "updateSanjiCommandCombat",  opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (sanji.js) — kick-only L,L,H strings + motion specials; no rekkaContinue chain" },
  { key: "arlong",  source: "arlong.js", driver: "updateArlongCommandCombat", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (arlong.js) — Jab → Fishman straight L,L + motion specials; no rekkaContinue chain" },

  // Power Rangers — single fighters
  { key: "krybot",       source: "krybot.js",      driver: "updateKrybotCommandCombat",    opener: "light", retap: "heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (krybot.js) — raw-edge parser, rekkaContinue on fresh Heavy (default requireHit); not the Fwd+Heavy opener idiom" },
  { key: "spd_red",      source: "spdRed.js",      driver: "updateSpdRedCommandCombat",    opener: "light", retap: "light→heavy", stages: 3, finisher: "launcher", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (spdRed.js) — Jab A → Straight A,A → Kick; →+B heavy kick launches; no rekkaContinue chain" },
  { key: "spd_blue",     source: "spdBlue.js",     driver: "updateSpdBlueCommandCombat",   opener: "light", retap: "heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (spdBlue.js) — rekkaContinue on fresh Heavy (default requireHit), barrier/teleport kit; not the Fwd+Heavy opener idiom" },
  { key: "spd_green",    source: "spdGreen.js",    driver: "updateSpdGreenCommandCombat",  opener: "light", retap: "heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (spdGreen.js) — rekkaContinue on fresh Heavy (default requireHit), scan/mark follow-ups; not the Fwd+Heavy opener idiom" },
  { key: "spd_pink",     source: "spdPink.js",     driver: "updateSpdPinkCommandCombat",   opener: "light", retap: "heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (spdPink.js) — rekkaContinue on fresh Heavy (default requireHit), prep/stance reserve kit; not the Fwd+Heavy opener idiom" },
  { key: "spd_yellow",   source: "spdYellow.js",   driver: "updateSpdYellowCommandCombat", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (spdYellow.js) — HEAVY_FROM/SPECIAL_FROM clean-contact cancel tables, clone/coins kit; no rekkaContinue chain" },
  { key: "mmpr_black",   source: "mmprBlack.js",   driver: "updateMmprBlackCommandCombat", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (mmprBlack.js) — Light jab string (bJ2/bJ3) → Heavy via rekkaContinue (default requireHit) + cancel tables; not the Fwd+Heavy opener" },
  { key: "mmpr_pink",    source: "mmprPink.js",    driver: "updateMmprPinkCommandCombat",  opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (mmprPink.js) — Light jab string (pJ2/pJ3) → Heavy via rekkaContinue (default requireHit) + bow kit; not the Fwd+Heavy opener" },
  { key: "mmpr_white",   source: "mmprWhite.js",   driver: "updateMmprWhiteCommandCombat", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (mmprWhite.js) — Light jab string (wJ2/wJ3) / Low → Heavy → Saba via rekkaContinue (default requireHit); not the Fwd+Heavy opener" },
  { key: "green_ranger", source: "greenRanger.js", driver: "updateGreenCommandCombat",     opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (greenRanger.js) — Light jab string (gJ2/gJ3) → Heavy via rekkaContinue (default requireHit) + Dragon call; not the Fwd+Heavy opener" },
  { key: "ninja_storm_rangers", source: "ninjaStorm.js", driver: "updateNinjaStormCommandCombat", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: own command layer (ninjaStorm.js) — Jab → Straight L,L → Kick H (L,L,H) in Red/Yellow stance; no rekkaContinue chain" },
  { key: "ninja_storm_cgpt", source: "ninjaCommand.js", driver: "updateNinjaCommand", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: MSV1 generic ninja command layer (ninjaCommand.js), profile-driven gatlings + motion specials; no rekkaContinue chain" },
  // MSV1 ninja-profile forms (registerNinjaProfile) — all on the generic profile-driven updateNinjaCommand
  { key: "ns_red",    source: "ninjaCommand.js", driver: "updateNinjaCommand", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: ninja profile form (Shane) — generic updateNinjaCommand gatlings; no rekkaContinue chain" },
  { key: "ns_yellow", source: "ninjaCommand.js", driver: "updateNinjaCommand", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: ninja profile form (Dustin) — generic updateNinjaCommand gatlings; no rekkaContinue chain" },
  { key: "ns_blue",   source: "ninjaCommand.js", driver: "updateNinjaCommand", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: ninja profile form (Tori, nsTrio) — generic updateNinjaCommand gatlings; no rekkaContinue chain" },
  { key: "ns_navy",   source: "ninjaCommand.js", driver: "updateNinjaCommand", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: ninja profile form (Blake, nsTrio) — generic updateNinjaCommand gatlings; no rekkaContinue chain" },
  { key: "ns_green",  source: "ninjaCommand.js", driver: "updateNinjaCommand", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: ninja profile form (Cam, nsTrio) — generic updateNinjaCommand gatlings; no rekkaContinue chain" },
  { key: "dt_red",    source: "ninjaCommand.js", driver: "updateNinjaCommand", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: Dino Thunder ninja profile form (dinoData.js) — generic updateNinjaCommand gatlings; no rekkaContinue chain" },
  { key: "dt_blue",   source: "ninjaCommand.js", driver: "updateNinjaCommand", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: Dino Thunder ninja profile form (dinoData.js) — generic updateNinjaCommand gatlings; no rekkaContinue chain" },
  { key: "dt_yellow", source: "ninjaCommand.js", driver: "updateNinjaCommand", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: Dino Thunder ninja profile form (dinoData.js) — generic updateNinjaCommand gatlings; no rekkaContinue chain" },
  { key: "dt_white",  source: "ninjaCommand.js", driver: "updateNinjaCommand", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: Dino Thunder ninja profile form (dinoData.js) — generic updateNinjaCommand gatlings; no rekkaContinue chain" },
  // Duo / squad wrappers — fighter.rosterKey becomes the active form at runtime, so the form's driver runs
  { key: "windrangers", source: "ninjaCommand.js", driver: "updateNinjaCommand", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: duo wrapper (nsDuo.js) → ns_red / ns_yellow forms on updateNinjaCommand" },
  { key: "ns_trio",     source: "ninjaCommand.js", driver: "updateNinjaCommand", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: trio wrapper (nsTrio.js) → ns_blue / ns_navy / ns_green forms on updateNinjaCommand" },
  { key: "ns_squad",    source: "ninjaCommand.js", driver: "updateNinjaCommand", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: squad wrapper (nsSquad.js / squadCore) → five ns_* forms on updateNinjaCommand" },
  { key: "dinothunder", source: "ninjaCommand.js", driver: "updateNinjaCommand", opener: "light", retap: "light→heavy", stages: 3, finisher: "heavy", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: duo wrapper (dinothunder.js) → dt_red / dt_blue / dt_yellow / dt_white forms on updateNinjaCommand" },
  { key: "spd_rangers", source: "spdRed.js",       driver: "updateSpdRedCommandCombat", opener: "light", retap: "light→heavy", stages: 3, finisher: "launcher", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: squad wrapper (squadCore) → spd_red (default) / spd_blue / spd_green / spd_yellow / spd_pink / omega_ranger, each on its own driver" },
  { key: "mmpr_rangers",                           driver: "updateRedRangerMmprCommandCombat", opener: "fwd+heavy", retap: "heavy", stages: 3, finisher: "launcher", requireHit: true, srcRequireHit: false, status: "exception", note: "2026-11-29: squad wrapper (mmprSquad) — red_ranger_mmpr (default, conforming rekka) / mmpr_black / mmpr_pink / green_ranger / mmpr_white each on its own (non-standard) driver" },

  // The Boys
  { key: "soldier_boy",                            driver: "updateSoldierBoyCommandCombat", opener: "down+heavy (mode toggle)", retap: "none", stages: 1, finisher: "none", requireHit: null, srcRequireHit: false, status: "exception", note: "2026-11-29: Down+Heavy toggles ARMED MODE (Jab→SMG / Heavy→rifle); consumes only when it fires — no chain" },
]

// ── THE SECOND GRAMMAR — Light→Light→Heavy(→launcher) "standard string" ─────────────────────────
// The Stage-1 audit MISSED this: `abilities.js updateStandardStringCombat` is a SHARED (non-per-char)
// dial-a-combo that gives single-poke characters a Light→Light→Heavy(→launcher) magic series + a
// heavy→special cancel, reusing each fighter's OWN basic_attacks (light + upAttack) — art-free, cancel-
// on-hit, tested by harness/stage2b_strings.test.mjs. It is the codebase's "STANDARD COMBO STRING"
// (MK-feel Stage 2b/2c). These chars are NOT un-built and NOT no-combo — they use this grammar instead
// of a Fwd+Heavy rekka. (See STANDARD_STRING_CHARS in abilities.js — the live source of truth.)
export const STANDARD_STRING = {
  builtIn: ["goku", "gojo", "sukuna", "naruto", "rick"],   // the 5 original (MK-feel Stage 2b; Megumi removed 2026-08-18)
  // Stage D rollout: every remaining un-built MELEE char (each has light + upAttack). Art-free, 1 line each.
  // + The Handler (JJK): single ground combo string (punch→punch→blade-drawn launcher) — same grammar as
  //   the removed Megumi; carved from megumi_attack_punches_kicks.png.
  added:   ["itachi", "yuji", "goku_black", "cell", "tobi", "morty", "albedo", "handler"],   // omololu MOVED to the rekka table above (ported Obito Fwd+Heavy command combo)
}

// ── SINGLE-POKE (NO combo string of either grammar) ─────────────────────────────────────────────
// Characters whose offense opens with a SPECIAL/poke, NOT a normal chain — no per-char rekka driver
// AND not in STANDARD_STRING_CHARS. Originally "true ranged zoners"; the Stage-G additions widen this
// bucket to include un-chained MELEE identities (deathstroke/jason/miles/vilgax — self-contained
// specials, no chain by design) and all-special zoners (brainiac). Membership here just records
// "currently has no combo string" — it is NOT a runtime change (they already behave this way).
export const ZONER = [
  "jesus",   // additive JUS char: projectile-forward kit (lion/fire/lightning/bread/ultimate), no L,L,H auto-combo
  "jiraiya", // Sannin Toad Sage: summon/ninjutsu zoner (rasengan/fire/barrier/hair/Gamabunta + Sage Mode), no command-combat driver → single-poke (same bucket as jesus)
  "rickPrime", "evilMorty", "beerus", "piccolo", "frieza",   // original ranged zoners
  // Stage-G coverage (2026-08-29): no command-combat driver + not in STANDARD_STRING_CHARS → single-poke.
  "brainiac",      // all-special zoner (no normal-tier art — schema exception)
  "byakuya",       // Senbonzakura petal specials + Shunpo, no normal chain
  "sakura",        // additive JUS char: directional chakra specials + Byakugou/Katsuyu, no command-combat driver → single-poke (same bucket as jesus/byakuya)
  "sasuke_sensei", // additive JUS char: directional Raiton specials (Chidori/Eisou/Raiton Sword) + Kirin, no command-combat driver → single-poke (same bucket as sakura/jesus)
  "dark_knight",   // Stage-0 build (no gameplay driver yet) — single-poke until built
  "deathstroke",   // self-contained sword/gun specials, Stage-3 was an intentional no-chain
  "gwen",          // caster/summoner — special-opened offense
  "hiruzen",       // element specials, no standard chain
  "jason",         // slow bruiser: Relentless Slash special, no chain by design
  "light",         // Death Note kit: all offense via specials (no up/air normals — see exceptions below)
  "miles",         // venom-strike rushdown via specials, no normal chain
  "vilgax",        // sword/blast bruiser via fixed-slot specials, no chain
  "ghostface_exe", // Billy (base): plain-human normals, NO command-combat driver (no dispatch case, not in
                   //   STANDARD_STRING_CHARS) — his Special button IS the identity swap. While swapped, rosterKey
                   //   becomes the borrowed identity (sasuke/deathstroke/…) and routes to THEIR kit; Billy himself
                   //   is single-poke by design. (The distinct `ghostface`/`ghostface_billy` chars ARE rekka.)
  // Spider-Man variants (NEW standalone builds) — normals + fixed-slot web specials, no command-normal
  // rekka chain and not in STANDARD_STRING_CHARS → single-poke (same bucket as base `spiderman`-family `miles`).
  "spiderman_raimi", // web specials (Web Shot / Web Zip / Spider-Sense / Web Sweep) + Web Cocoon ult, no normal chain
  "spiderman_ssf2",  // movement + normals only (no specials — staged); no chain
  "spiderman_mci",   // movement + normals only (no specials — staged); no chain
  "naruto_hokage",   // NEW additive standalone (Hokage + KCM): base normals + fixed-slot specials/ult;
                     //   no Fwd+Heavy rekka driver and not in STANDARD_STRING_CHARS → single-poke for now.
                     //   (Distinct from the base `naruto`, who stays an L,L,H standard-string char.)
  "sasuke_adult",    // NEW additive standalone (Adult Sasuke): base normals + directional specials/Rinnegan ult;
                     //   no Fwd+Heavy rekka driver and not in STANDARD_STRING_CHARS → single-poke. (Distinct
                     //   from the base `sasuke`, who stays a standard-string char.)
  "hinata",          // NEW additive standalone (Hinata Hyuga): base normals + directional Gentle-Fist
                     //   specials (Phase 2) + Twin Lion Fists ult (Phase 3); no Fwd+Heavy rekka driver and
                     //   not in STANDARD_STRING_CHARS → single-poke (same bucket as sakura/sasuke_sensei).
  "naruto_seventh",  // NEW additive standalone (Seventh Hokage, padakun H sheet): base Combo-1 light (single
                     //   swing, not a rekka) + directional specials (Rasengan/Rasenshuriken/Doton/Throw) +
                     //   Gamabunta ult; no Fwd+Heavy rekka driver and not in STANDARD_STRING_CHARS → single-poke.
  "gaara",           // NEW additive standalone (Gaara, DS/DSi Ninja Council 4 sheet): defensive SAND zoner —
                     //   base normals + a Down+Special Sand Bullet projectile (Phase 1); directional sand
                     //   specials (Phase 2) + Sabaku Taisou ult (Phase 3) + Shukaku (Phase 4). No Fwd+Heavy
                     //   rekka driver and not in STANDARD_STRING_CHARS → single-poke (same bucket as sakura/sasuke_sensei).
  "kakashi_anbu",    // NEW additive standalone (Kakashi ANBU, dantewreckmen sheet): technical shinobi —
                     //   base normals (light=Y-combo opener, heavy=finisher) + a Fwd+Special Body Flicker dodge
                     //   (Phase 1); Sharingan/Raikiri (P2), Ninken/Read/Genjutsu (P3), Copy/Mangekyō/Kamui (P4).
                     //   No Fwd+Heavy rekka driver and not in STANDARD_STRING_CHARS → single-poke.
  "kakashi_war",     // NEW additive standalone (Kakashi Kamui, felipedanielskibr sheet): technical shinobi —
                     //   base normals (light=Attack Combo, heavy=Strong Fwd) + Raikiri (neutral Special, ground/air)
                     //   + Kawarimi (Back+Special) (Phase 1); Sharingan/Kamui/Tsuiga/Copy/Sennen (P2), Frog+skins (P3),
                     //   Obito's Gift (P4), Perfect Susanoo (P5). No Fwd+Heavy rekka driver → single-poke.
  "shisui_trinity",  // NEW additive standalone (Shisui / Trinity, 3-identity MK1-Ghostface): THE LOYALIST base
                     //   normals (light=Attack Combo, heavy=Susanoo Arm Slam launcher) + directional Specials
                     //   (Backstab/Fireball/Genjutsu Grab/Kunai Rain/Flurry) + Susanoo Tsukumo ult (P1). No
                     //   Light,Light,Heavy auto-combo / no Fwd+Heavy rekka driver → single-poke. Blade/Puppeteer P2/P3.
  "shisui_blade",    // SHISUI — THE BLADE identity (P2, hidden isPlayable:false): aggressive striker, overhead/low
                     //   mixups (light string, heavy=overhead, up launcher) + directional Specials (Backstab/Kunai
                     //   Barrage/Iaido/Rising Overhead/Afterimage Feint) + Mangekyou Focus + Thousand Cuts ult. No
                     //   Light,Light,Heavy auto-combo / no Fwd+Heavy rekka driver → single-poke.
  "shisui_puppeteer",// SHISUI — THE PUPPETEER identity (P3, hidden isPlayable:false): ranged/stance-cancel assassin
                     //   (B-normals + directional Specials: Gokakyu/Hosenka/Shuriken/Susanoo Stance→Needle/Sword/Flurry)
                     //   + Kotoamatsukami ult. No Light,Light,Heavy auto-combo / no Fwd+Heavy rekka driver → single-poke.
  "shisui_fallen",   // SHISUI (FALLEN) — "The Curse-Breaker": NEW standalone rushdown. Individual pokes + Flicker
                     //   Cancels (not a dial-a-combo); directional Specials / Thousand Shadows / Kotoamatsukami /
                     //   Emerald Susanoo (later phases). No Light,Light,Heavy auto-combo / no Fwd+Heavy rekka → single-poke.
  // 2026-11-29 coverage pass: no per-char command-combat driver dispatched from game.js and not in
  // STANDARD_STRING_CHARS → single-poke (normals + their own specials/forms/ults, no linked ground string).
  "gogeta",             // Gogeta (UI): normals + transformations/specials, no command driver
  "goku_rose",          // Goku Black Rosé: normals + transformations/specials, no command driver
  "homelander",         // flight/laser kit via specials, no command driver
  "meruem",             // evolution/adapt kit via specials + ult, no command driver
  "shisui_itachi_kids", // bond-meter duo kit via specials, no command driver
  "zoldyck",            // Killua (Godspeed): Godspeed charge + specials, no command driver
  "shizuku",         // NEW additive standalone (Shizuku Murasaki / "The Cleaner", Phantom Troupe #8): defensive
                     //   ABSORBER — base normals (light=B jab string, heavy=Y strike, up=Y+Up launcher) + the
                     //   Blinky belly rule (P1); five directional Blinky Specials + Belly system (P2); Bloodletting /
                     //   Spring Cleaning ultimates (P3). No Fwd+Heavy rekka driver and not in STANDARD_STRING_CHARS → single-poke.
]

// ── BASE-NORMAL COMPLETENESS (Stage E) ──────────────────────────────────────────────────────────
// Stage-1 over-reported "missing normals" by not resolving the `...RANGER_BASICS` spread. The real
// picture (verified against the resolved roster): EVERY character resolves the CORE normals; only air/
// down-air are ever absent, and only for the 3 documented intentional cases below. This model turns that
// into a guard: a future edit that accidentally drops a core normal (or an air normal from a non-exempt
// char) goes red; the intentional absences stay documented. `_getMD` (combat.js) accepts the alt spellings.
export const CORE_NORMALS = ["light", "heavy", "upAttack"]   // the launcher (upAttack) gates the universal air combo → mandatory roster-wide
export const AIR_NORMALS  = ["airAttack", "downAir"]
// CORE-normal exemptions — a character whose DESIGN deliberately omits a core normal. Kept DELIBERATELY
// tiny (a core normal is meant to be universal); each entry needs a real design reason + is stale-checked
// (must actually be absent, else the exemption is flagged). Value = the absent core key(s).
export const CORE_NORMAL_EXCEPTIONS = {
  light: ["upAttack"],   // Death Note kit: no up/air normals by design — anti-air & aerial game are SPECIALS
                         // (B+Up Ryuk summon, jump+B/Y). Launcher/air-combo route intentionally not built.
}
// Chars intentionally missing an air normal — NOT gaps to fill (no fabricated art). Value = the absent keys.
export const BASE_NORMAL_EXCEPTIONS = {
  rick:          ["downAir"],              // deliberate — "no art exists" (comment in characters.js)
  zaraki:        ["airAttack", "downAir"], // brute: air normals intentionally absent (per its own comment)
  zaraki_shikai: ["airAttack", "downAir"], // inherits Zaraki base
  light:         ["airAttack", "downAir"], // Death Note kit: aerial game is specials (see CORE_NORMAL_EXCEPTIONS)
  soldier_boy:   ["downAir"],              // deliberate — his aerial DOWN is the Diving Kick SPECIAL (air ↓+P), not a normal; he keeps a standing air attack (airAttack present)
  // NOTE: madara/pain replace downAir with `air_heavy` (present) → they are NOT flagged.
}
// Resolve a normal against a character's basic_attacks the same way combat.js _getMD does (alt spellings).
export function hasNormal(basic_attacks, slot) {
  const b = basic_attacks || {}
  switch (slot) {
    case "light":     return !!(b.light || b.light_attack)
    case "heavy":     return !!(b.heavy || b.heavy_attack)
    case "upAttack":  return !!(b.upAttack || b.up || b.up_attack)
    case "airAttack": return !!(b.airAttack || b.air || b.air_attack)
    case "downAir":   return !!(b.downAir || b.down_air || b.airHeavy || b.air_heavy)   // air_heavy counts as the down/air-special slot
    default:          return false
  }
}

// ── Derived helpers ────────────────────────────────────────────────────────────────────────────
export const REKKA_BY_KEY = Object.fromEntries(REKKA.map(e => [e.key, e]))
export function rekkaKeys()          { return REKKA.map(e => e.key) }
export function standardStringKeys() { return [...STANDARD_STRING.builtIn, ...STANDARD_STRING.added] }
export function zonerKeys()          { return [...ZONER] }
// Every classified key across BOTH grammars + zoners — must exactly partition the roster.
export function allClassifiedKeys()  { return [...rekkaKeys(), ...standardStringKeys(), ...zonerKeys()] }
export function classify(key) {
  const e = REKKA_BY_KEY[key]
  if (e) return { grammar: "rekka", chain: true, ...e }
  if (standardStringKeys().includes(key)) return { grammar: "standard-string", chain: true, key }
  if (ZONER.includes(key)) return { grammar: "zoner", chain: false, key }
  return null
}

// Expected classification counts — the baseline the harness asserts.
export const EXPECTED_COUNTS = {
  rekkaTotal:      REKKA.length,   // 129 (75 prior + 54 from the 2026-11-29 coverage pass)
  conforms:        60,             // prior 56 + 2026-11-29: blue/yellow/pink samurai + samurai_rangers (shared samurai driver)
  deviatesOpener:  0,              // Stage B DONE
  deviatesFinisher: 0,             // Stage C DONE (Maki stays an exception)
  exception:       69,             // prior 19 + 50 from 2026-11-29 (own command layers that are not the Fwd+Heavy rekka)
  standardStringBuiltIn: 5,        // pre-existing L,L,H chars (goku/gojo/sukuna/naruto/rick) — Megumi removed 2026-08-18
  standardStringAdded:  8,         // Stage D rollout (itachi/yuji/goku_black/cell/tobi/morty/albedo) + handler (JJK) — omololu moved to rekka
  standardStringTotal:  13,
  zoner:                41,         // ... + shisui_trinity/blade/puppeteer/fallen + shizuku; 2026-11-29: + gogeta, goku_rose, homelander, meruem, shisui_itachi_kids, zoldyck
  rosterTotal:          183,       // 2026-11-29 coverage pass: 129 rekka + 13 standard-string + 41 zoner
}
