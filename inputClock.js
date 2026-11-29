// inputClock.js — the clock that command-input buffers are stamped and aged with.
//
// Motion rolls (↓↘→), double-taps and ↓↓↑ summons are windows measured in ms. Reading the WALL clock
// (performance.now) for them meant a slow display — the sim advances one tick per drawn frame — let
// a window expire in real time before the player's inputs had been processed, so motions silently
// failed on slow machines (and in headless test browsers). game.js registers its frame counter here;
// time is then ticks × 1000/60, i.e. the same ms the windows were tuned for at 60 Hz, but tied to
// the simulation. Without a registered source (plain node unit tests) it falls back to the wall clock.
const TICK_MS = 1000 / 60
let _frameSource = null

export function setInputClockSource(fn) { _frameSource = typeof fn === "function" ? fn : null }

export function inputNow() {
  if (_frameSource) return _frameSource() * TICK_MS
  return typeof performance !== "undefined" ? performance.now() : Date.now()
}
