// MLK Day buildings: what each thread builds in a village out on its day of service, drawn the way
// the village's buildings are (src/render/sprites/buildings.js): the plot's wall material and paint
// family on them, its accent on the doors and awnings, and a finished one weathered by its wear. A
// community hall with a mural going up its side, a food bank with boxes stacked at the door, a
// library behind stone steps and a garden shed beside a raised bed put to bed for winter. It is
// January, so snow lies along every roof. Signs are bands of colour: no words and no portraits.
//
// Contract (see ThemePack in ../index.js and the village's src/render/sprites/buildings.js):
// - A thread's building kind (KINDS in src/sim/building.js) maps to one of these through `fitted`.
// - Every sprite is BUILDING_W (32) wide and 48 tall, its bottom row on the ground. Down a
//   courtyard's sides (`fitted(kind, variant, false)`) nothing is drawn above row DOORSTEP_CLEAR
//   (9), outline included, at every stage: the villager at the door of the house above stands there.
// - Stages 0 and 1 are the ground being made ready; 2 is the building without its roof
//   (`roof: false`) inside a staging of poles and ladders; 3 is finished. Stage 3 is weathered by
//   `wear` exactly as the village's buildings are (see drawBuilding there).
// - `wall` indexes THEMES['mlk-day'].dims.wall; `roofs` its paint families; `accent` is the plot's
//   colour, for doors and awnings. Every colour from the palette.
//
// Windows keep the village's glass colours and its warm lit yellow: the weathering pass finds
// windows by those exact colours (GLASS_COLORS in weathering.js).
//
// The framing parts (a window, a door, a pitched roof, the staging) are the farm's own.
import { PALETTE as P, shade } from '../../sprites/palette.js'
import { PixelCanvas } from '../../sprites/pixel.js'
import { BUILDING_W, DOORSTEP_CLEAR, drawGradeTrim } from '../../sprites/buildings.js'
import { lookFor, weather } from '../../sprites/weathering.js'
import { mulberry32, pick, rngFor } from '../../../sim/rng.js'
import { THEMES } from '../../../sim/themes.js'
import { KEPT } from '../../../sim/wear.js'
import { box, doorOf, paneOf, roofOver, staging } from '../farm/buildings.js'

/** A thread's building, by its kind, on MLK Day. */
export const MLK_KINDS = {
  house: 'hall', cottage: 'shed', shop: 'pantry', barn: 'pantry', windmill: 'library',
  workshop: 'shed', well: 'shed', farm: 'hall', tower: 'library', greenhouse: 'shed', stall: 'pantry',
}
const MATERIALS = THEMES['mlk-day'].dims.wall
/**
 * The paint a plot's buildings share, by its `roofs`: three colours each, as indices into the
 * palette's mlkPaint (plum, orange, sky blue, gold, green, teal, berry, cream). One family per
 * sub-theme, which is what tells one street from the next.
 */
const PAINT_FAMILIES = [[0, 1, 7], [2, 3, 7], [4, 5, 7], [6, 5, 7]]
/** The cream every trim, sill and window frame is painted. */
const TRIM = P.mlkPaint[7]
const HEIGHT = 48
/** The highest row anything may be drawn on, leaving the outline its row above. */
const ceiling = (low) => (low ? DOORSTEP_CLEAR + 1 : 1)

export function fitted(kind, variant, roomy) {
  return { kind: MLK_KINDS[kind] || 'shed', low: !roomy }
}

export const heightOf = () => HEIGHT

/** The shed is narrower than the rest. */
export function shadowOf(kind) {
  return kind === 'shed' ? 28 : 34
}

/** Nothing here moves: the smoke does that. */
export const buildingFrames = () => 1

/** Where smoke leaves a finished building: the hall's, the food bank's and the library's stacks. The shed has none. */
export function chimneyOf(kind, variant = 0, wall = 0, roofs = 0, low = false) {
  if (kind === 'hall') return { x: 25, y: hallSpec(low).stackTop }
  if (kind === 'pantry') return { x: 7, y: pantrySpec(low).stackTop }
  if (kind === 'library') return { x: 25, y: librarySpec(low).stackTop }
  return null
}

// ---------- shared parts ----------

const specRand = (kind, variant) => rngFor(`mlk:${kind}:${variant}`)
/** A roof's or a sign's paint: the first two of the family; the cream is for trim. */
const roofPaintOf = (roofs, i) => {
  const f = PAINT_FAMILIES[(roofs || 0) % PAINT_FAMILIES.length]
  return P.mlkPaint[f[Math.abs(Math.floor(i)) % 2]]
}
const materialOf = (r, wall) => (r() < 0.7 ? MATERIALS[(wall || 0) % MATERIALS.length] : pick(r, MATERIALS))

/** A wall of one of the theme's four materials, x0..x1 by y0..y1. */
function wallOf(pc, x0, y0, x1, y1, material, rand) {
  if (material === 'clapboard') {
    // Pale clapboard, each lap's lip in shadow.
    box(pc, x0, y0, x1, y1, P.mlkClap)
    for (let y = y0 + 2; y <= y1; y += 3) {
      pc.hline(x0, x1, y, P.mlkClapDark)
      if (y + 1 <= y1) pc.hline(x0, x1, y + 1, P.mlkClapLight)
    }
  } else if (material === 'stone') {
    // Cut stone in long courses, the joints staggered.
    box(pc, x0, y0, x1, y1, P.mlkStone)
    for (let y = y0; y <= y1; y++) {
      const row = y - y0
      if (row % 4 === 3) pc.hline(x0, x1, y, P.mlkStoneDark)
      else for (let x = x0; x <= x1; x++) if ((x - x0 + (Math.floor(row / 4) % 2) * 4) % 8 === 7) pc.px(x, y, P.mlkStoneDark)
      if (row % 4 === 0) for (let x = x0; x <= x1; x += 3) pc.px(x, y, P.mlkStoneLight)
    }
  } else if (material === 'stucco') {
    // Warm stucco, trowelled: pale patches and a darker fleck here and there.
    box(pc, x0, y0, x1, y1, P.mlkStucco)
    for (let i = 0; i < 12; i++) pc.px(x0 + Math.floor(rand() * (x1 - x0 + 1)), y0 + Math.floor(rand() * (y1 - y0 + 1)), i % 2 ? P.mlkStuccoLight : P.mlkStuccoDark)
    pc.hline(x0, x1, y1 - 1, P.mlkStuccoDark)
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

/**
 * Snow lying along a roof roofOver drew over x0..x1, eaves on yBot and ridge `rise` above: the
 * same slope, a row of snow on its top edge and a shaded row under it, thicker at the ridge.
 */
function snowOn(pc, x0, x1, yBot, rise, limit) {
  const mid = (x0 + x1) / 2
  const half = Math.max(1, (x1 - x0) / 2)
  for (let x = x0; x <= x1; x++) {
    const t = Math.abs(x - mid) / half
    const y = Math.max(limit, yBot - rise + Math.round(t * rise))
    pc.px(x, y, P.mlkSnow)
    if (y + 1 < yBot) pc.px(x, y + 1, t < 0.5 ? P.mlkSnow : P.mlkSnowShade)
    if (t < 0.25 && y + 2 < yBot) pc.px(x, y + 2, P.mlkSnowShade)
  }
}

/** A drift of snow along a wall's foot or a sill, x0..x1 on row y. */
function driftAt(pc, x0, x1, y) {
  pc.hline(x0, x1, y, P.mlkSnow)
  for (let x = x0 + 1; x < x1; x += 3) pc.px(x, y - 1, P.mlkSnow)
  pc.px(x0, y, P.mlkSnowShade)
  pc.px(x1, y, P.mlkSnowShade)
}

/** A brick stack from row top down to bot at x, four wide, with its cap. */
function stackAt(pc, x, top, bot) {
  for (let y = top; y <= bot; y++) {
    pc.hline(x, x + 3, y, (y - top) % 3 === 2 ? P.brickDark : P.brick)
    pc.px(x, y, P.brickDark)
  }
  pc.hline(x - 1, x + 4, top, P.brickDark)
  pc.hline(x, x + 3, top - 1, P.mlkSnow)
}

/**
 * A mural on a wall, x0..x1 by y0..y1: a sun coming up over green hills under a sky that goes from
 * gold to blue, and a band of colours along the foot of it. `done` is how much of it is painted, by
 * column: a mural still going up stops short, with a ladder against it.
 */
function muralAt(pc, x0, y0, x1, y1, done = 1) {
  const w = x1 - x0 + 1
  const h = y1 - y0 + 1
  const last = x0 + Math.max(1, Math.round(w * done)) - 1
  const sx = x0 + w * 0.55
  const sy = y0 + h * 0.62
  for (let x = x0; x <= last; x++) {
    for (let y = y0; y <= y1; y++) {
      const v = (y - y0) / h
      let c = v < 0.3 ? P.mlkMural[3] : v < 0.5 ? P.mlkMural[1] : P.mlkMural[0]
      // The sun, a half disc sitting on the hills.
      if (Math.hypot(x - sx, (y - sy) * 1.2) < h * 0.3) c = P.mlkMural[1]
      // The hills.
      const hill = y0 + h * 0.62 + Math.sin((x - x0) * 0.7) * 1.5
      if (y >= hill) c = P.mlkMural[2]
      // A band of every colour along the foot.
      if (y >= y1 - 1) c = P.mlkMural[(x - x0) % P.mlkMural.length]
      pc.px(x, y, c)
    }
  }
  // Rays off the sun.
  for (const dx of [-3, 0, 3]) {
    const x = Math.round(sx + dx)
    if (x <= last) pc.px(x, Math.round(sy - h * 0.38), P.mlkMural[1])
  }
  if (done < 1) {
    // Where the painting stops: a pot on the ground and a ladder against the wall.
    pc.rect(last + 1, y1 - 2, 3, 3, P.mlkTin)
    pc.hline(last + 1, last + 3, y1 - 2, P.mlkMural[4])
    pc.vline(last + 4, y0 + 2, y1, P.barnTimberLight)
    for (let y = y0 + 3; y <= y1; y += 3) pc.px(last + 3, y, P.barnTimberDark)
  }
}

/** A cardboard box at x with its foot on row y, `w` wide and `h` tall, taped down the middle. */
function boxAt(pc, x, y, w = 5, h = 4, tape = P.mlkCardLight) {
  box(pc, x, y - h + 1, x + w - 1, y, P.mlkCard)
  pc.hline(x, x + w - 1, y - h + 1, P.mlkCardLight)
  pc.vline(x + w - 1, y - h + 2, y, P.mlkCardDark)
  pc.vline(x + Math.floor(w / 2), y - h + 1, y - h + 2, tape)
}

/** A heart at (x, y), its top-left corner, five wide and four tall. */
function heartAt(pc, x, y, c) {
  pc.px(x + 1, y, c)
  pc.px(x + 3, y, c)
  pc.hline(x, x + 4, y + 1, c)
  pc.hline(x + 1, x + 3, y + 2, c)
  pc.px(x + 2, y + 3, c)
}

/** A sign board in `c`, x0..x1 by y0..y1, with a dashed line of lettering across it that says nothing in particular. */
function signAt(pc, x0, y0, x1, y1, c) {
  box(pc, x0, y0, x1, y1, c)
  pc.hline(x0, x1, y0, shade(c, 0.2))
  pc.hline(x0, x1, y1, shade(c, -0.3))
  const mid = Math.round((y0 + y1) / 2)
  for (let x = x0 + 2; x <= x1 - 2; x += 2) if ((x - x0) % 7 !== 6) pc.px(x, mid, TRIM)
}

// ---------- the ground being made ready ----------

function site(pc, rand, stage, variant) {
  const [, shadeC, light, deep] = P.mlkGround[0]
  pc.ellipse(16, 43, 15.5, 4.5, shadeC)
  for (let i = 0; i < 14; i++) pc.px(2 + Math.floor(rand() * 28), 40 + Math.floor(rand() * 7), i % 2 ? light : deep)
  const left = variant % 2 === 0
  if (stage === 0) {
    // Swept clear of snow and marked out: stakes with a line run between them, a stack of
    // donated boxes waiting and a placard on a stake.
    for (const dx of [-13, -6, 0, 6, 13]) {
      pc.vline(16 + dx, 37, 43, P.barnTimber)
      pc.px(16 + dx, 37, P.mlkSnow)
    }
    pc.hline(3, 29, 38, P.mlkPaint[1])
    boxAt(pc, left ? 20 : 6, 45, 6, 4)
    boxAt(pc, left ? 21 : 7, 41, 4, 3)
    const px = left ? 6 : 25
    pc.vline(px, 30, 44, P.barnTimber)
    box(pc, px - 3, 30, px + 3, 35, P.mlkPaint[variant % 7])
    pc.hline(px - 2, px + 2, 32, TRIM)
    pc.hline(px - 2, px + 1, 34, TRIM)
    return
  }
  // The frame up: a sill on the ground, corner posts and a wall plate, studs between them, a
  // ladder against it and boxes at its foot.
  box(pc, 4, 41, 27, 43, P.barnTimberDark)
  pc.hline(4, 27, 41, P.barnTimber)
  for (const x of [7, 24]) {
    box(pc, x, 27, x + 1, 41, P.barnTimber)
    pc.vline(x, 27, 41, P.barnTimberLight)
  }
  pc.hline(6, 26, 26, P.barnTimberLight)
  pc.hline(6, 26, 27, P.barnTimberDark)
  pc.hline(6, 26, 25, P.mlkSnow)
  for (let x = 11; x <= 21; x += 5) pc.vline(x, 28, 40, P.barnTimberDark)
  pc.line(8, 40, 23, 28, P.barnTimber)
  const lx = left ? 2 : 29
  const dx = left ? 1 : -1
  pc.line(lx, 43, lx + dx * 5, 24, P.barnTimberLight)
  pc.line(lx + dx, 43, lx + dx * 6, 24, P.barnTimber)
  for (let i = 0; i < 6; i++) {
    const t = i / 6
    pc.hline(lx + Math.round(dx * t * 5), lx + Math.round(dx * (1 + t * 5)), 42 - i * 3, P.barnTimberDark)
  }
  boxAt(pc, left ? 14 : 12, 46, 6, 4)
  driftAt(pc, left ? 22 : 3, left ? 28 : 9, 46)
}

// ---------- hall: the community hall, a mural going up its side, double doors under a sign ----------

function hallSpec(low = false) {
  const base = 46
  const wallTop = low ? base - 22 : base - 28
  return { base, wallTop, stackTop: Math.max(DOORSTEP_CLEAR + 2, wallTop - 11) }
}

function hall(pc, o) {
  const s = hallSpec(o.low)
  const lim = ceiling(o.low)
  const r = specRand('hall', o.variant)
  const material = materialOf(r, o.wall)
  const tone = Math.floor(r() * 3)
  const muralLeft = r() < 0.5
  wallOf(pc, 4, s.wallTop, 27, s.base, material, o.rand)
  pc.hline(4, 27, s.base, P.mlkStoneDark)
  // The mural on one side of the doors, finished once the roof is on.
  const mx = muralLeft ? 5 : 19
  muralAt(pc, mx, s.wallTop + 3, mx + 7, s.base - 2, o.roof ? 1 : 0.5)
  // Double doors, a leaf each, under a sign in the plot's paint.
  const dx = muralLeft ? 15 : 9
  doorOf(pc, dx, s.base - 1, 4, 12, o.accent)
  doorOf(pc, dx + 4, s.base - 1, 4, 12, o.accent)
  signAt(pc, dx - 1, s.base - 17, dx + 8, s.base - 14, roofPaintOf(o.roofs, tone + 1))
  // A window on the far side, lit when somebody is in.
  paneOf(pc, muralLeft ? 24 : 4, s.base - 14, 3, 7, o.lit)
  if (!o.roof) return { x0: 3, x1: 28, top: s.wallTop }
  const rise = o.low ? 8 : 10
  stackAt(pc, 24, s.stackTop, s.wallTop - 5)
  roofOver(pc, 1, 30, s.wallTop - 1, rise, roofPaintOf(o.roofs, tone), lim)
  snowOn(pc, 1, 30, s.wallTop - 1, rise, lim)
  stackAt(pc, 24, s.stackTop, Math.max(s.stackTop, s.wallTop - 8))
  driftAt(pc, muralLeft ? 15 : 4, muralLeft ? 27 : 16, s.base)
  return null
}

// ---------- pantry: the food bank, an awning over shelves of tins, boxes stacked by the door ----------

function pantrySpec(low = false) {
  const base = 46
  const wallTop = low ? base - 22 : base - 25
  return { base, wallTop, stackTop: Math.max(DOORSTEP_CLEAR + 2, wallTop - 9) }
}

function pantry(pc, o) {
  const s = pantrySpec(o.low)
  const lim = ceiling(o.low)
  const r = specRand('pantry', o.variant)
  const material = materialOf(r, o.wall)
  const tone = Math.floor(r() * 3)
  const doorLeft = r() < 0.5
  wallOf(pc, 4, s.wallTop, 27, s.base, material, o.rand)
  pc.hline(4, 27, s.base, P.mlkStoneDark)
  // The big window, shelves of tins behind it: a row of labels in every colour.
  const wx = doorLeft ? 13 : 5
  paneOf(pc, wx, s.base - 14, 13, 9, o.lit)
  for (const y of [s.base - 11, s.base - 8]) {
    pc.hline(wx + 1, wx + 11, y + 1, P.barnTimberDark)
    for (let x = wx + 1; x <= wx + 11; x += 2) {
      pc.px(x, y, P.mlkMural[(x + y) % P.mlkMural.length])
      pc.px(x, y - 1, P.mlkTin)
    }
  }
  doorOf(pc, doorLeft ? 6 : 21, s.base - 1, 5, 12, o.accent)
  // The sign over the door: a heart on the plot's paint.
  const sx = doorLeft ? 5 : 20
  const sign = roofPaintOf(o.roofs, tone + 1)
  box(pc, sx, s.base - 18, sx + 6, s.base - 14, sign)
  pc.hline(sx, sx + 6, s.base - 14, shade(sign, -0.3))
  heartAt(pc, sx + 1, s.base - 17, TRIM)
  // Boxes of donations stacked by the door.
  if (o.roof) {
    boxAt(pc, doorLeft ? 25 : 1, s.base, 6, 4)
    boxAt(pc, doorLeft ? 26 : 2, s.base - 4, 4, 3)
  }
  if (!o.roof) return { x0: 3, x1: 28, top: s.wallTop }
  stackAt(pc, 5, s.stackTop, s.wallTop - 5)
  roofOver(pc, 1, 30, s.wallTop - 1, o.low ? 8 : 9, roofPaintOf(o.roofs, tone), lim)
  snowOn(pc, 1, 30, s.wallTop - 1, o.low ? 8 : 9, lim)
  stackAt(pc, 5, s.stackTop, Math.max(s.stackTop, s.wallTop - 8))
  // The awning over the window, striped in the plot's colour and cream, snow along its top.
  for (let x = wx - 1; x <= wx + 13; x++) {
    const c = ((x >> 1) & 1) ? o.accent : TRIM
    pc.px(x, s.base - 16, c)
    pc.px(x, s.base - 15, shade(c, -0.22))
  }
  pc.hline(wx - 1, wx + 13, s.base - 17, P.mlkSnow)
  return null
}

// ---------- library: stone steps up to the door between columns, tall windows, a pediment ----------

function librarySpec(low = false) {
  const base = 46
  const wallTop = low ? base - 22 : base - 27
  return { base, wallTop, stackTop: Math.max(DOORSTEP_CLEAR + 2, wallTop - 10) }
}

function library(pc, o) {
  const s = librarySpec(o.low)
  const lim = ceiling(o.low)
  const r = specRand('library', o.variant)
  // A library is stone more often than not, whatever else the plot is built of.
  const material = r() < 0.6 ? 'stone' : materialOf(r, o.wall)
  const tone = Math.floor(r() * 3)
  wallOf(pc, 4, s.wallTop, 27, s.base - 3, material, o.rand)
  // Steps, widening to the ground.
  for (let i = 0; i < 3; i++) {
    const y = s.base - 2 + i
    pc.hline(9 - i * 2, 22 + i * 2, y, i % 2 ? P.mlkStoneLight : P.mlkStone)
  }
  pc.hline(3, 28, s.base, P.mlkStoneDark)
  // The door in the middle, tall windows either side, columns between.
  doorOf(pc, 13, s.base - 3, 6, 12, o.accent)
  for (const x of [5, 22]) paneOf(pc, x, s.wallTop + 4, 5, s.base - s.wallTop - 10, o.lit)
  for (const x of [11, 20]) {
    box(pc, x, s.wallTop + 1, x + 1, s.base - 3, P.mlkStoneLight)
    pc.vline(x + 1, s.wallTop + 1, s.base - 3, P.mlkStoneDark)
    pc.hline(x - 1, x + 2, s.wallTop + 1, P.mlkStoneLight)
    pc.hline(x - 1, x + 2, s.base - 3, P.mlkStoneDark)
  }
  // Over the door, an open book carved in a panel.
  box(pc, 13, s.wallTop + 2, 18, s.wallTop + 5, P.mlkStoneLight)
  pc.hline(14, 15, s.wallTop + 3, roofPaintOf(o.roofs, tone + 1))
  pc.hline(16, 17, s.wallTop + 3, roofPaintOf(o.roofs, tone + 1))
  pc.vline(15, s.wallTop + 3, s.wallTop + 4, P.mlkStoneDark)
  // A crate of donated books on the step.
  if (o.roof) {
    boxAt(pc, 23, s.base - 1, 5, 3, P.mlkCardDark)
    for (let x = 23; x <= 27; x++) pc.px(x, s.base - 4, P.mlkMural[x % P.mlkMural.length])
    driftAt(pc, 2, 7, s.base)
  }
  if (!o.roof) return { x0: 3, x1: 28, top: s.wallTop }
  const rise = o.low ? 7 : 9
  stackAt(pc, 24, s.stackTop, s.wallTop - 5)
  roofOver(pc, 1, 30, s.wallTop - 1, rise, roofPaintOf(o.roofs, tone), lim)
  snowOn(pc, 1, 30, s.wallTop - 1, rise, lim)
  stackAt(pc, 24, s.stackTop, Math.max(s.stackTop, s.wallTop - 8))
  // The pediment's cream tympanum under the roof's peak.
  for (let y = 0; y < 3; y++) pc.hline(13 + y, 18 - y, s.wallTop - 2 - y, TRIM)
  return null
}

// ---------- shed: the community garden's tool shed, a raised bed under straw beside it ----------

function shed(pc, o) {
  const base = 46
  const lim = ceiling(o.low)
  const r = specRand('shed', o.variant)
  const material = r() < 0.5 ? 'clapboard' : materialOf(r, o.wall)
  const tone = Math.floor(r() * 3)
  const left = r() < 0.5
  const x0 = left ? 4 : 12
  const x1 = x0 + 15
  const wallTop = base - 18
  wallOf(pc, x0, wallTop, x1, base, material, o.rand)
  pc.hline(x0, x1, base, P.mlkStoneDark)
  doorOf(pc, x0 + 2, base - 1, 5, 12, o.accent)
  paneOf(pc, x0 + 9, base - 13, 5, 5, o.lit)
  // Tools hung by the door: a rake and a spade.
  pc.vline(x0 + 9, base - 6, base - 1, P.barnTimber)
  pc.hline(x0 + 8, x0 + 10, base - 6, P.mlkTinDark)
  pc.vline(x0 + 12, base - 6, base - 1, P.barnTimber)
  pc.rect(x0 + 11, base - 3, 3, 3, P.mlkTin)
  // The raised bed beside it, put to bed under straw, a marker stake at its end.
  const bx = left ? 21 : 1
  box(pc, bx, base - 4, bx + 9, base, P.barnTimber)
  pc.hline(bx, bx + 9, base - 4, P.barnTimberLight)
  pc.hline(bx + 1, bx + 8, base - 5, P.hay)
  for (let x = bx + 1; x <= bx + 8; x += 2) pc.px(x, base - 6, P.hayLight)
  pc.vline(bx + (left ? 8 : 1), base - 10, base - 5, P.barnTimberLight)
  box(pc, bx + (left ? 7 : 0), base - 11, bx + (left ? 9 : 2), base - 9, P.mlkPaint[tone + 2])
  if (!o.roof) return { x0: x0 - 1, x1: x1 + 1, top: wallTop }
  // A shallow roof, a lean of boards, snow along it.
  roofOver(pc, x0 - 2, x1 + 2, wallTop - 1, 6, roofPaintOf(o.roofs, tone), lim)
  snowOn(pc, x0 - 2, x1 + 2, wallTop - 1, 6, lim)
  pc.hline(bx + 1, bx + 8, base - 5, P.mlkSnow)
  return null
}

// ---------- drawing one ----------

const KINDS = { hall, pantry, library, shed }

/**
 * @param {{ kind: string, stage: number, accent: string, variant: number, lit: boolean, frame?: number, wall?: number, roofs?: number, low?: boolean, wear?: number, grade?: number }} o
 */
export function drawMlkBuilding(o) {
  const kind = KINDS[o.kind] ? o.kind : 'shed'
  const variant = o.variant || 0
  const pc = new PixelCanvas(BUILDING_W, HEIGHT)
  const seed = variant * 6151 + 73
  if (o.stage <= 1) {
    site(pc, mulberry32(seed), o.stage, variant)
    return pc.outline(P.outline)
  }
  const draw = KINDS[kind]
  const opts = {
    rand: mulberry32(seed), accent: o.accent || P.mlkPaint[0], lit: Boolean(o.lit), roof: o.stage >= 3, variant,
    wall: o.wall || 0, roofs: o.roofs || 0, low: Boolean(o.low),
  }
  const sc = draw(pc, opts)
  if (o.stage === 2 && sc) staging(pc, sc.x0, sc.x1, Math.max(ceiling(opts.low), sc.top), HEIGHT - 2)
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
