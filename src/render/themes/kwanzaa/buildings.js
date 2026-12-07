// Kwanzaa buildings: what each thread builds in a village keeping Kwanzaa, drawn the way the
// village's buildings are (src/render/sprites/buildings.js): the plot's wall material and paint
// family on them, its accent on the doors, and a finished one weathered by its wear. A gathering
// hall with a kinara in its window, a neighbourhood store with baskets of crops at the door and
// ears of corn under the eaves, a maker's studio with cloth on the wall and a drum on the step,
// and the karamu table set outdoors.
//
// What is drawn is what the holiday itself names. The kinara holds the mishumaa saba, seven
// candles: three red on the left, one black in the middle, three green on the right. The cloth is
// the bendera's three bands, red over black over green. The mat under everything is the mkeka,
// the crops on it mazao, the ears of corn muhindi, the cup the kikombe cha umoja.
//
// Contract (see ThemePack in ../index.js and the village's src/render/sprites/buildings.js):
// - A thread's building kind (KINDS in src/sim/building.js) maps to a Kwanzaa kind through `fitted`.
// - Every sprite is BUILDING_W (32) wide and 48 tall, its bottom row on the ground. Down a
//   courtyard's sides (`fitted(kind, variant, false)`) nothing is drawn above row DOORSTEP_CLEAR
//   (9), outline included, at every stage: the villager at the door of the house above stands there.
// - Stages 0 and 1 are the ground being made ready; 2 is the building without its roof
//   (`roof: false`) inside a staging of poles and ladders; 3 is finished. Stage 3 is weathered by
//   `wear` exactly as the village's buildings are (see drawBuilding there).
// - `wall` indexes THEMES.kwanzaa.dims.wall; `roofs` its paint families; `accent` is the plot's
//   colour, for doors. Every colour from the palette.
//
// Windows keep the village's glass colours and its warm lit yellow: the weathering pass finds
// windows by those exact colours (GLASS_COLORS in weathering.js). A kinara's candles burn only
// while the window behind them is lit, so a flame says what a lit window says: somebody is in.
//
// The framing parts (a window, a door, a pitched roof, the poles of the staging) are the farm's
// own: the same carpenters built this street. What is drawn here is the week on them.
import { PALETTE as P, shade } from '../../sprites/palette.js'
import { PixelCanvas } from '../../sprites/pixel.js'
import { BUILDING_W, DOORSTEP_CLEAR, drawGradeTrim } from '../../sprites/buildings.js'
import { lookFor, weather } from '../../sprites/weathering.js'
import { mulberry32, pick, rngFor } from '../../../sim/rng.js'
import { THEMES } from '../../../sim/themes.js'
import { KEPT } from '../../../sim/wear.js'
import { box, doorOf, paneOf, roofOver, staging } from '../farm/buildings.js'

/** A thread's building, by its kind, in a village keeping Kwanzaa. */
export const KWANZAA_KINDS = {
  house: 'hall', cottage: 'studio', shop: 'store', barn: 'studio', windmill: 'store',
  workshop: 'studio', well: 'feast', farm: 'store', tower: 'hall', greenhouse: 'hall', stall: 'feast',
}
const MATERIALS = THEMES.kwanzaa.dims.wall
/**
 * The paint a plot's buildings share, by its `roofs`: two colours each, as indices into the
 * palette's kwanzaaPaint (red, black, green, gold). One family per sub-theme, which is what tells
 * one street from the next.
 */
const PAINT_FAMILIES = [[0, 1], [2, 3], [3, 0], [1, 2]]
/** The cream every trim and sill is painted. */
const TRIM = P.kwanzaaPaint[4]
const [RED, BLACK, GREEN, GOLD] = P.kwanzaaPaint
/** The bendera's three bands, top to bottom. */
const BANDS = [RED, BLACK, GREEN]
const HEIGHT = 48
/** The highest row anything may be drawn on, leaving the outline its row above. */
const ceiling = (low) => (low ? DOORSTEP_CLEAR + 1 : 1)

export function fitted(kind, variant, roomy) {
  return { kind: KWANZAA_KINDS[kind] || 'studio', low: !roomy }
}

export const heightOf = () => HEIGHT

/** The table is low; the rest stand as wide as their plot. */
export function shadowOf(kind) {
  return kind === 'studio' ? 32 : 34
}

/** Nothing here moves: the smoke does that. */
export const buildingFrames = () => 1

/** Where smoke leaves a finished building: the hall's stack and the studio's stovepipe. */
export function chimneyOf(kind, variant = 0, wall = 0, roofs = 0, low = false) {
  if (kind === 'hall') return { x: 25, y: hallSpec(low).stackTop }
  if (kind === 'studio') return { x: 24, y: studioSpec(low).stackTop }
  return null
}

// ---------- shared parts ----------

const specRand = (kind, variant) => rngFor(`kwanzaa:${kind}:${variant}`)
const roofPaintOf = (roofs, i) => {
  const f = PAINT_FAMILIES[(roofs || 0) % PAINT_FAMILIES.length]
  return P.kwanzaaPaint[f[Math.abs(Math.floor(i)) % 2]]
}
const materialOf = (r, wall) => (r() < 0.7 ? MATERIALS[(wall || 0) % MATERIALS.length] : pick(r, MATERIALS))

/** A wall of one of the theme's five materials, x0..x1 by y0..y1. */
function wallOf(pc, x0, y0, x1, y1, material, rand) {
  const speck = (n, c, margin = 0) => {
    for (let i = 0; i < n; i++) pc.px(x0 + Math.floor(rand() * (x1 - x0 + 1)), y0 + Math.floor(rand() * (y1 - y0 + 1 - margin)), c)
  }
  if (material === 'clapboard') {
    // Cream clapboard: lapped boards, each lip in shadow.
    box(pc, x0, y0, x1, y1, P.kwanzaaCream)
    for (let y = y0 + 2; y <= y1; y += 3) {
      pc.hline(x0, x1, y, P.kwanzaaCreamDark)
      if (y + 1 <= y1) pc.hline(x0, x1, y + 1, P.kwanzaaCreamLight)
    }
    speck(4, P.kwanzaaCreamDark)
  } else if (material === 'timber') {
    // Upright boards, a batten over every joint, the foot of them dark where it is wet.
    box(pc, x0, y0, x1, y1, P.barnTimber)
    for (let x = x0 + 1; x <= x1; x += 4) {
      pc.vline(x, y0, y1, P.barnTimberLight)
      pc.vline(x + 1, y0, y1, P.barnTimberDark)
    }
    pc.hline(x0, x1, y1, P.barnTimberDark)
    speck(4, P.kwanzaaStrawDark, 3)
  } else if (material === 'plaster') {
    // Ochre plaster, trowelled: pale patches and a darker splash here and there.
    box(pc, x0, y0, x1, y1, P.kwanzaaOchre)
    for (let i = 0; i < 12; i++) speck(1, i % 2 ? P.kwanzaaOchreLight : P.kwanzaaOchreDark)
    pc.hline(x0, x1, y1 - 1, P.kwanzaaOchreDark)
  } else if (material === 'clay') {
    // Smoothed clay, a band of darker slip along the foot and the sun on its shoulder.
    box(pc, x0, y0, x1, y1, P.clay)
    pc.hline(x0, x1, y0, P.clayLight)
    for (let i = 0; i < 10; i++) speck(1, i % 3 ? P.clayDark : P.clayLight)
    pc.rect(x0, y1 - 2, x1 - x0 + 1, 3, P.clayDark)
  } else {
    // Brick in running bond.
    box(pc, x0, y0, x1, y1, P.brick)
    for (let y = y0; y <= y1; y++) {
      const row = y - y0
      if (row % 3 === 2) pc.hline(x0, x1, y, P.brickDark)
      else for (let x = x0; x <= x1; x++) if ((x - x0 + (Math.floor(row / 3) % 2) * 3) % 6 === 5) pc.px(x, y, P.brickDark)
    }
  }
}

/** The bendera's three bands across x0..x1, two rows each from row y: red over black over green. */
function bandsAt(pc, x0, x1, y) {
  BANDS.forEach((c, i) => {
    pc.hline(x0, x1, y + i * 2, c)
    pc.hline(x0, x1, y + i * 2 + 1, i === 1 ? P.kwanzaaBlackLight : shade(c, -0.18))
  })
}

/**
 * A length of cloth on a pole at cx, its foot on row y, `h` rows tall: the three bands hanging
 * from a crossbar toward `dir` (1 right, -1 left).
 */
function clothAt(pc, cx, y, h, dir = 1) {
  const top = y - h
  pc.vline(cx, top, y, P.kwanzaaWoodLight)
  pc.px(cx, top - 1, GOLD)
  const x0 = Math.min(cx + dir, cx + dir * 4)
  const x1 = Math.max(cx + dir, cx + dir * 4)
  pc.hline(Math.min(cx, x1), Math.max(cx, x1), top + 1, P.kwanzaaWood)
  bandsAt(pc, x0, x1, top + 2)
  pc.hline(cx - 1, cx + 1, y, P.kwanzaaWoodDark)
}

/**
 * A kinara, thirteen wide about cx with its foot on row y: a carved wooden holder and the seven
 * candles, three red on the left, the black one in the middle standing a little taller, three
 * green on the right. Lit, each carries a flame.
 */
function kinaraAt(pc, cx, y, lit) {
  pc.hline(cx - 6, cx + 6, y, P.kwanzaaWoodDark)
  pc.hline(cx - 6, cx + 6, y - 1, P.kwanzaaWood)
  pc.px(cx - 6, y - 1, P.kwanzaaWoodLight)
  for (let i = -3; i <= 3; i++) {
    const x = cx + i * 2
    const c = i < 0 ? RED : i > 0 ? GREEN : BLACK
    const top = y - (i ? 4 : 5)
    pc.vline(x, top, y - 2, c)
    if (!i) pc.px(x, top, P.kwanzaaBlackLight)
    if (lit) pc.px(x, top - 1, P.flameTip)
  }
}

/**
 * A window of one sheet of glass, for what stands in it to be seen whole: the farm's pane has
 * glazing bars, which would cross a kinara's candles. The same glass colours, so it weathers and
 * lights as every other window does.
 */
function showPane(pc, x, y, w, h, lit) {
  box(pc, x, y, x + w - 1, y + h - 1, TRIM)
  box(pc, x + 1, y + 1, x + w - 2, y + h - 2, lit ? P.windowLit : P.window)
  if (lit) box(pc, x + 2, y + 2, x + w - 3, y + h - 3, P.windowLitCore)
  else pc.px(x + 1, y + 1, P.windowShine)
  pc.hline(x - 1, x + w, y + h, P.barnTimberDark) // the sill
}

/** A basket of crops, `w` wide with its foot on row y: woven straw, and the harvest heaped in it. */
function basketAt(pc, x, y, w = 6) {
  pc.rect(x, y - 3, w, 4, P.kwanzaaStraw)
  pc.hline(x, x + w - 1, y - 3, P.kwanzaaStrawLight)
  pc.hline(x, x + w - 1, y, P.kwanzaaStrawDark)
  for (let i = 1; i < w; i += 2) pc.px(x + i, y - 2, P.kwanzaaStrawDark)
  for (let i = 0; i < w; i += 2) pc.px(x + i, y - 1, P.kwanzaaStrawDark)
  const crops = [P.apple, P.squash, P.vegLeaf, P.kernelGold, P.kwanzaaMango, P.vegLeafDark]
  for (let i = 0; i < w; i++) pc.px(x + i, y - 4, crops[i % crops.length])
  for (let i = 1; i < w - 1; i++) pc.px(x + i, y - 5, crops[(i + 2) % crops.length])
}

/** An ear of corn hung by its husk from row y: two wide, the kernels gold with a dark one among them. */
function cornAt(pc, x, y, tall = 4) {
  pc.px(x, y, P.husk)
  pc.px(x + 1, y, P.huskDark)
  pc.rect(x, y + 1, 2, tall - 1, P.kernelGold)
  pc.px(x + 1, y + 2, P.kernelRed)
  pc.px(x, y + tall - 1, P.squashDark)
}

/** A goblet drum, five wide about cx with its foot on row y: a skin, a carved bowl, a waist and a foot. */
function drumAt(pc, cx, y) {
  pc.hline(cx - 2, cx + 2, y - 6, P.kwanzaaHide)
  pc.rect(cx - 2, y - 5, 5, 2, P.kwanzaaWood)
  pc.px(cx - 2, y - 5, P.kwanzaaWoodLight)
  pc.hline(cx - 2, cx + 2, y - 5, GOLD)
  pc.px(cx - 1, y - 5, RED)
  pc.px(cx + 1, y - 5, GREEN)
  pc.hline(cx - 1, cx + 1, y - 3, P.kwanzaaWood)
  pc.vline(cx, y - 2, y - 1, P.kwanzaaWoodDark)
  pc.hline(cx - 1, cx + 1, y, P.kwanzaaWood)
}

/** A brick stack between x0 and x1, from row top down to row y. */
function stackOf(pc, x0, x1, top, y) {
  for (let r = top; r <= y; r++) {
    pc.hline(x0, x1, r, (r - top) % 3 === 2 ? P.brickDark : P.brick)
    pc.px(x0, r, P.brickDark)
  }
  pc.hline(x0 - 1, x1 + 1, top, P.brickDark)
}

// ---------- the ground being made ready ----------

function site(pc, rand, stage, oy, variant) {
  const Y = (y) => y + oy
  const [, shadeC, light, deep] = P.kwanzaaGround[1]
  pc.ellipse(16, Y(43), 15.5, 4.5, shadeC)
  for (let i = 0; i < 12; i++) pc.px(2 + Math.floor(rand() * 28), Y(40 + Math.floor(rand() * 7)), i % 2 ? light : deep)
  // Straw trodden in round it, whatever the ground.
  for (let i = 0; i < 8; i++) pc.px(2 + Math.floor(rand() * 28), Y(39 + Math.floor(rand() * 8)), i % 2 ? P.kwanzaaStrawLight : P.kwanzaaStraw)
  const left = variant % 2 === 0
  if (stage === 0) {
    // Cleared and marked out: stakes with a cord run between them, a length of cloth on a pole at
    // one end and a basket waiting on the ground.
    for (const dx of [-13, -6, 0, 6, 13]) {
      pc.vline(16 + dx, Y(37), Y(43), P.barnTimber)
      pc.px(16 + dx, Y(37), P.barnTimberLight)
    }
    pc.hline(3, 29, Y(38), TRIM)
    clothAt(pc, left ? 26 : 5, Y(44), 14, left ? -1 : 1)
    basketAt(pc, left ? 8 : 18, Y(45))
    return
  }
  // The frame up: a sill on the ground, corner posts and a wall plate, studs between them, a
  // ladder against it and baskets at its foot.
  box(pc, 4, Y(41), 27, Y(43), P.barnTimberDark)
  pc.hline(4, 27, Y(41), P.barnTimber)
  for (const x of [7, 24]) {
    box(pc, x, Y(27), x + 1, Y(41), P.barnTimber)
    pc.vline(x, Y(27), Y(41), P.barnTimberLight)
  }
  pc.hline(6, 26, Y(26), P.barnTimberLight)
  pc.hline(6, 26, Y(27), P.barnTimberDark)
  for (let x = 11; x <= 21; x += 5) pc.vline(x, Y(28), Y(40), P.barnTimberDark)
  pc.line(8, Y(40), 23, Y(28), P.barnTimber)
  const lx = left ? 2 : 29
  const dx = left ? 1 : -1
  pc.line(lx, Y(43), lx + dx * 5, Y(24), P.barnTimberLight)
  pc.line(lx + dx, Y(43), lx + dx * 6, Y(24), P.barnTimber)
  for (let i = 0; i < 6; i++) {
    const t = i / 6
    pc.hline(lx + Math.round(dx * t * 5), lx + Math.round(dx * (1 + t * 5)), Y(42 - i * 3), P.barnTimberDark)
  }
  basketAt(pc, left ? 13 : 7, Y(46))
  basketAt(pc, left ? 22 : 14, Y(46), 5)
}

// ---------- hall: the kinara in a wide window, and the three bands on a board over it ----------

function hallSpec(low = false) {
  const base = 46
  const wallTop = low ? base - 22 : base - 27
  return { base, wallTop, stackTop: Math.max(DOORSTEP_CLEAR + 1, wallTop - 11) }
}

function hall(pc, o) {
  const s = hallSpec(o.low)
  const lim = ceiling(o.low)
  const r = specRand('hall', o.variant)
  // A hall is brick more often than not, whatever else the plot is built of.
  const material = r() < 0.6 ? 'brick' : materialOf(r, o.wall)
  const tone = Math.floor(r() * 2)
  const doorLeft = r() < 0.5
  wallOf(pc, 4, s.wallTop, 27, s.base, material, o.rand)
  pc.hline(4, 27, s.base, P.fieldstoneDark)
  // The wide window, and the kinara standing in it on the sill.
  const wx = doorLeft ? 12 : 5
  showPane(pc, wx, s.base - 14, 15, 10, o.lit)
  kinaraAt(pc, wx + 7, s.base - 6, o.lit)
  doorOf(pc, doorLeft ? 5 : 22, s.base - 1, 5, 12, o.accent)
  // The three bands painted over the window, on a board with a cream edge.
  const bx = doorLeft ? wx : wx + 4
  box(pc, bx, s.wallTop + 1, bx + 10, s.wallTop + 8, TRIM)
  bandsAt(pc, bx + 1, bx + 9, s.wallTop + 2)
  if (!o.roof) return { x0: 3, x1: 28, top: s.wallTop }
  const top = roofOver(pc, 1, 30, s.wallTop - 1, o.low ? 8 : 10, roofPaintOf(o.roofs, tone), lim)
  // The stack at the gable end, of brick.
  stackOf(pc, 23, 27, s.stackTop, s.wallTop - 6)
  if (!o.low && top + 6 < s.wallTop) paneOf(pc, 14, top + 5, 4, 4, o.lit)
  return null
}

// ---------- store: double doors under an awning, baskets of crops either side, corn under the eaves ----------

function storeSpec(low = false) {
  const base = 46
  return { base, wallTop: low ? base - 22 : base - 26 }
}

function store(pc, o) {
  const s = storeSpec(o.low)
  const lim = ceiling(o.low)
  const r = specRand('store', o.variant)
  const material = r() < 0.5 ? pick(r, ['clay', 'plaster']) : materialOf(r, o.wall)
  const tone = Math.floor(r() * 2)
  wallOf(pc, 4, s.wallTop, 27, s.base, material, o.rand)
  pc.hline(4, 27, s.base, P.fieldstoneDark)
  doorOf(pc, 11, s.base - 1, 5, 13, o.accent)
  doorOf(pc, 16, s.base - 1, 5, 13, o.accent)
  paneOf(pc, 5, s.base - 15, 5, 8, o.lit)
  paneOf(pc, 22, s.base - 15, 5, 8, o.lit)
  // Baskets of crops under each window: the harvest, set out where the street can see it.
  basketAt(pc, 4, s.base, 6)
  basketAt(pc, 22, s.base, 6)
  // Ears of corn hung in a row under the eaves.
  for (const x of [6, 12, 18, 24]) cornAt(pc, x, s.wallTop + 1)
  if (!o.roof) return { x0: 3, x1: 28, top: s.wallTop }
  roofOver(pc, 1, 30, s.wallTop - 1, o.low ? 8 : 10, roofPaintOf(o.roofs, tone), lim)
  // The awning over the doors, in stripes of red, black and green.
  for (let x = 9; x <= 22; x++) {
    const c = BANDS[Math.floor((x - 9) / 2) % 3]
    pc.px(x, s.base - 17, shade(c, 0.15))
    pc.px(x, s.base - 16, c)
    pc.px(x, s.base - 15, c === BLACK ? P.kwanzaaBlackLight : shade(c, -0.22))
  }
  pc.hline(9, 22, s.base - 18, P.barnTimberDark)
  return null
}

// ---------- studio: a maker's, doors thrown open, woven cloth on the wall and a drum on the step ----------

function studioSpec(low = false) {
  const base = 46
  const wallTop = low ? base - 20 : base - 24
  return { base, wallTop, stackTop: Math.max(DOORSTEP_CLEAR + 1, wallTop - 9) }
}

function stovepipe(pc, top, y) {
  for (let r = top; r <= y; r++) {
    pc.hline(23, 25, r, P.farmIron)
    pc.px(23, r, P.farmIronLight)
  }
  pc.hline(22, 26, top, P.farmIron)
}

function studio(pc, o) {
  const s = studioSpec(o.low)
  const lim = ceiling(o.low)
  const r = specRand('studio', o.variant)
  const tone = Math.floor(r() * 2)
  const doorLeft = r() < 0.5
  const material = r() < 0.5 ? pick(r, ['timber', 'clay']) : materialOf(r, o.wall)
  wallOf(pc, 4, s.wallTop, 27, s.base, material, o.rand)
  pc.hline(4, 27, s.base, P.fieldstoneDark)
  // The big doors open on a dark workroom with a loom's frame in it and, lit, the glow of a lamp.
  const dx = doorLeft ? 6 : 14
  const dy = s.base - 14
  box(pc, dx, dy, dx + 11, s.base - 1, o.lit ? P.windowLit : P.interior)
  if (o.lit) box(pc, dx + 3, dy + 3, dx + 8, s.base - 5, P.windowLitCore)
  pc.hline(dx + 1, dx + 10, s.base - 6, P.kwanzaaWoodLight)
  for (const x of [dx + 2, dx + 9]) pc.vline(x, s.base - 9, s.base - 1, P.kwanzaaWoodDark)
  for (const [x0, x1] of [[dx - 1, dx], [dx + 11, dx + 12]]) {
    box(pc, x0, dy, x1, s.base - 1, o.accent)
    pc.vline(x0, dy, s.base - 1, shade(o.accent, 0.18))
    pc.hline(x0, x1, dy + 3, shade(o.accent, -0.3))
  }
  pc.hline(dx - 1, dx + 12, dy - 1, TRIM)
  // Two lengths of strip-woven cloth hung on the wall beside them, banded in gold and the three colours.
  const tx = doorLeft ? 21 : 6
  const weave = [GOLD, RED, GOLD, GREEN, GOLD, BLACK]
  for (const [x, shift] of [[tx, 0], [tx + 3, 3]]) {
    for (let y = s.wallTop + 3; y <= s.base - 6; y++) pc.hline(x, x + 1, y, weave[(y + shift) % weave.length])
    pc.hline(x, x + 1, s.wallTop + 2, P.kwanzaaWoodDark)
  }
  // A drum on the step, on the wall's side of the doors.
  drumAt(pc, doorLeft ? 23 : 8, s.base)
  if (!o.roof) return { x0: 3, x1: 28, top: s.wallTop }
  // The stovepipe at the back of the roof. Drawn twice on purpose: the roof covers its lower
  // part, so the first pass is the part that shows beside the roof's slope and the second, after
  // the roof, the part standing above it.
  stovepipe(pc, s.stackTop, s.wallTop - 5)
  roofOver(pc, 1, 30, s.wallTop - 1, o.low ? 8 : 10, roofPaintOf(o.roofs, tone), lim)
  stovepipe(pc, s.stackTop, s.wallTop - 8)
  return null
}

// ---------- feast: the karamu table set outdoors on its mat, under a string of pennants ----------

function feast(pc, o) {
  const base = 46
  const top = base - 13
  // The two posts the pennants hang from.
  for (const x of [1, 30]) {
    pc.vline(x, base - 28, base, P.kwanzaaWood)
    pc.px(x, base - 28, P.kwanzaaWoodLight)
  }
  // Benches, front and back, on trestles.
  pc.rect(3, base - 5, 26, 2, P.barnTimberLight)
  pc.hline(3, 28, base - 3, P.barnTimberDark)
  for (const x of [5, 15, 25]) pc.vline(x, base - 3, base, P.barnTimberDark)
  // The table, the mkeka laid along it: woven straw with a band of the three colours at its hem.
  pc.rect(2, top, 28, 2, P.kwanzaaStrawLight)
  pc.rect(2, top + 2, 28, 4, P.kwanzaaStraw)
  for (let x = 2; x < 30; x++) pc.px(x, top + 2 + (x % 2), P.kwanzaaStrawDark)
  for (let x = 2; x < 30; x++) pc.px(x, top + 5, BANDS[Math.floor(x / 3) % 3])
  for (let x = 2; x < 30; x += 2) pc.px(x, top + 6, P.kwanzaaStrawDark)
  for (const x of [4, 14, 24]) pc.vline(x, top + 6, top + 12, P.barnTimberDark)
  if (!o.roof) return null
  // What stands on it: the kinara in the middle, the unity cup at one end, a bowl of crops at the
  // other and an ear of corn laid beside each.
  kinaraAt(pc, 16, top - 1, o.lit)
  pc.rect(4, top - 5, 3, 2, P.kwanzaaWood)
  pc.hline(4, 6, top - 5, P.kwanzaaWoodLight)
  pc.vline(5, top - 3, top - 2, P.kwanzaaWoodDark)
  pc.hline(4, 6, top - 1, P.kwanzaaWood)
  pc.hline(24, 28, top - 1, P.kwanzaaWoodDark)
  pc.hline(23, 29, top - 2, P.kwanzaaWood)
  for (const [x, c] of [[24, P.apple], [25, P.kwanzaaMango], [26, P.vegLeaf], [27, P.squash], [28, P.apple]]) pc.px(x, top - 3, c)
  for (const [x, c] of [[25, P.squash], [26, P.apple], [27, P.kwanzaaMango]]) pc.px(x, top - 4, c)
  // The pennants sagging between the posts, red, black and green in turn.
  for (let x = 2; x <= 29; x++) {
    const y = base - 28 + Math.round(Math.sin(((x - 1) / 29) * Math.PI) * 4)
    pc.px(x, y, P.kwanzaaWoodDark)
    if (x % 4 < 3) {
      const c = BANDS[(x >> 2) % 3]
      pc.px(x, y + 1, c)
      if (x % 4 === 1) pc.px(x, y + 2, c === BLACK ? P.kwanzaaBlackLight : shade(c, -0.2))
    }
  }
  return null
}

// ---------- drawing one ----------

const KINDS = { hall, store, studio, feast }
/** The table is set on the ground: it needs no staging. */
const NO_STAGING = new Set(['feast'])

/**
 * @param {{ kind: string, stage: number, accent: string, variant: number, lit: boolean, frame?: number, wall?: number, roofs?: number, low?: boolean, wear?: number, grade?: number }} o
 */
export function drawKwanzaaBuilding(o) {
  const kind = KINDS[o.kind] ? o.kind : 'studio'
  const variant = o.variant || 0
  const pc = new PixelCanvas(BUILDING_W, HEIGHT)
  // Its own texture stream, so nothing here shares a scatter with another theme's building.
  const seed = variant * 6151 + 71
  if (o.stage <= 1) {
    site(pc, mulberry32(seed), o.stage, 0, variant)
    return pc.outline(P.outline)
  }
  const draw = KINDS[kind]
  const opts = {
    rand: mulberry32(seed), accent: o.accent || RED, lit: Boolean(o.lit), roof: o.stage >= 3, variant,
    wall: o.wall || 0, roofs: o.roofs || 0, low: Boolean(o.low),
  }
  const sc = draw(pc, opts)
  if (o.stage === 2 && !NO_STAGING.has(kind) && sc) {
    staging(pc, sc.x0, sc.x1, Math.max(ceiling(opts.low), sc.top), HEIGHT - 2)
  }
  const look = o.stage >= 3 ? lookFor(o.wear ?? KEPT) : null
  if (look) {
    // As the village's: roof told from walls by the building drawn without it, every drawing given
    // the same texture stream as the first.
    const again = (roof) => {
      const other = new PixelCanvas(BUILDING_W, HEIGHT)
      draw(other, { ...opts, rand: mulberry32(seed), roof })
      return other
    }
    weather(pc, again(false), look, variant, [])
  }
  if (o.stage >= 3) drawGradeTrim(pc, o)
  return pc.outline(P.outline)
}
