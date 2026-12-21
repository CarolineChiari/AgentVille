// St Patrick's Day buildings: what each thread builds in a St Patrick's Day village, drawn the way the
// village's buildings are (src/render/sprites/buildings.js): the plot's wall material and paint
// family on them, its accent on the doors, and a finished one weathered by its wear. A whitewashed
// cottage under thatch with a half-door, a painted shopfront with its name on the fascia, a stone
// céilí hall with a harp over the door, and a stand hung with bunting for the parade to pass.
//
// Contract (see ThemePack in ../index.js and the village's src/render/sprites/buildings.js):
// - A thread's building kind (KINDS in src/sim/building.js) maps to one of these through `fitted`.
// - Every sprite is BUILDING_W (32) wide and 48 tall, its bottom row on the ground. Down a
//   courtyard's sides (`fitted(kind, variant, false)`) nothing is drawn above row DOORSTEP_CLEAR
//   (9), outline included, at every stage: the villager at the door of the house above stands there.
// - Stages 0 and 1 are the ground being made ready; 2 is the building without its roof
//   (`roof: false`) inside a staging of poles and ladders; 3 is finished. Stage 3 is weathered by
//   `wear` exactly as the village's buildings are (see drawBuilding there).
// - `wall` indexes THEMES['st-patricks-day'].dims.wall; `roofs` its paint families; `accent` is
//   the plot's colour, for doors. Every colour from the palette.
//
// Windows keep the village's glass colours and its warm lit yellow: the weathering pass finds
// windows by those exact colours (GLASS_COLORS in weathering.js).
//
// The framing parts (a window, a door, a pitched roof, the staging) are the farm's own. The harp
// is the one emblem drawn: it is Ireland's, on the hall where the music is, and on nobody's clothes.
import { PALETTE as P, shade } from '../../sprites/palette.js'
import { PixelCanvas } from '../../sprites/pixel.js'
import { BUILDING_W, DOORSTEP_CLEAR, drawGradeTrim } from '../../sprites/buildings.js'
import { lookFor, weather } from '../../sprites/weathering.js'
import { mulberry32, pick, rngFor } from '../../../sim/rng.js'
import { THEMES } from '../../../sim/themes.js'
import { KEPT } from '../../../sim/wear.js'
import { box, doorOf, paneOf, roofOver, staging } from '../farm/buildings.js'

/** A thread's building, by its kind, in a St Patrick's Day village. */
export const PATRICK_KINDS = {
  house: 'cottage', cottage: 'cottage', shop: 'shopfront', barn: 'hall', windmill: 'hall',
  workshop: 'shopfront', well: 'stand', farm: 'cottage', tower: 'hall', greenhouse: 'shopfront', stall: 'stand',
}
const MATERIALS = THEMES['st-patricks-day'].dims.wall
/**
 * The paint a plot's buildings share, by its `roofs`: three related colours each, as indices into
 * the palette's patrickPaint (emerald, kelly, orange, cream, gold, navy, red, teal). One family per
 * sub-theme, which is what tells one street from the next.
 */
const PAINT_FAMILIES = [[0, 6, 3], [1, 5, 3], [5, 4, 3], [7, 2, 3]]
/** The cream every trim, sill and window frame is painted. */
const TRIM = P.patrickPaint[3]
const HEIGHT = 48
const BASE = 46
/** The highest row anything may be drawn on, leaving the outline its row above. */
const ceiling = (low) => (low ? DOORSTEP_CLEAR + 1 : 1)

export function fitted(kind, variant, roomy) {
  return { kind: PATRICK_KINDS[kind] || 'cottage', low: !roomy }
}

export const heightOf = () => HEIGHT

/** The stand is open underneath and casts a narrower shadow; the rest stand as wide as their plot. */
export function shadowOf(kind) {
  return kind === 'stand' ? 30 : 34
}

/** Nothing here moves: the smoke does that. */
export const buildingFrames = () => 1

/** Where smoke leaves a finished building: the cottage's turf fire, the shop's stack, the hall's. */
export function chimneyOf(kind, variant = 0, wall = 0, roofs = 0, low = false) {
  if (kind === 'cottage') return { x: 25, y: cottageSpec(low).stackTop }
  if (kind === 'shopfront') return { x: 7, y: shopSpec(low).stackTop }
  if (kind === 'hall') return { x: 25, y: hallSpec(low).stackTop }
  return null
}

// ---------- shared parts ----------

const specRand = (kind, variant) => rngFor(`patrick:${kind}:${variant}`)
/** A roof's or a shopfront's paint: the first two of the family; the cream is for trim. */
const roofPaintOf = (roofs, i) => {
  const f = PAINT_FAMILIES[(roofs || 0) % PAINT_FAMILIES.length]
  return P.patrickPaint[f[Math.abs(Math.floor(i)) % 2]]
}
const materialOf = (r, wall) => (r() < 0.7 ? MATERIALS[(wall || 0) % MATERIALS.length] : pick(r, MATERIALS))

/** A wall of one of the theme's five materials, x0..x1 by y0..y1. `paint` is a painted front's colour. */
function wallOf(pc, x0, y0, x1, y1, material, rand, paint, variant) {
  if (material === 'whitewash') {
    // Lime-washed rubble: white over the bumps of the stone, a grey splash where the rain hits.
    box(pc, x0, y0, x1, y1, P.patrickWhitewash)
    for (let i = 0; i < 10; i++) pc.px(x0 + Math.floor(rand() * (x1 - x0 + 1)), y0 + Math.floor(rand() * (y1 - y0 + 1)), i % 3 ? P.patrickWhitewashDark : P.patrickWhitewashLight)
    pc.hline(x0, x1, y1 - 1, P.patrickWhitewashDark)
  } else if (material === 'stone') {
    // Grey limestone in rough courses, the joints dark.
    box(pc, x0, y0, x1, y1, P.fieldstone)
    for (let y = y0; y <= y1; y++) {
      const row = y - y0
      if (row % 4 === 3) pc.hline(x0, x1, y, P.fieldstoneDark)
      else for (let x = x0; x <= x1; x++) if ((x - x0 + (Math.floor(row / 4) % 2) * 4) % 7 === 6) pc.px(x, y, P.fieldstoneDark)
    }
    for (let i = 0; i < 6; i++) pc.px(x0 + Math.floor(rand() * (x1 - x0 + 1)), y0 + Math.floor(rand() * (y1 - y0 + 1)), P.fieldstoneLight)
  } else if (material === 'painted') {
    // Boards painted the plot's colour, as a shopfront is, every joint in shadow.
    box(pc, x0, y0, x1, y1, paint)
    for (let y = y0 + 2; y <= y1; y += 3) pc.hline(x0, x1, y, shade(paint, -0.18))
    pc.hline(x0, x1, y0, shade(paint, 0.15))
  } else if (material === 'render') {
    // Smooth render in one of the town's pastels, by the building, its foot darker.
    const i = (variant || 0) % P.patrickRender.length
    box(pc, x0, y0, x1, y1, P.patrickRender[i])
    for (let k = 0; k < 6; k++) pc.px(x0 + Math.floor(rand() * (x1 - x0 + 1)), y0 + Math.floor(rand() * (y1 - y0 + 1)), P.patrickRenderDark[i])
    pc.hline(x0, x1, y1, P.patrickRenderDark[i])
    pc.hline(x0, x1, y1 - 1, P.patrickRenderDark[i])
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

/** A shamrock at (x, y): three leaves round a point and a stalk below. */
function shamrockAt(pc, x, y, c = P.shamrock) {
  pc.px(x, y - 1, c)
  pc.px(x - 1, y, c)
  pc.px(x + 1, y, c)
  pc.px(x, y, shade(c, -0.2))
  pc.px(x, y + 1, P.shamrockDark)
}

/** A window box under a window x..x+w-1 on row y, full of shamrock. */
function windowBox(pc, x, y, w) {
  pc.hline(x - 1, x + w, y + 1, P.barnTimberDark)
  pc.hline(x - 1, x + w, y, P.barnTimber)
  for (let i = x; i < x + w; i++) pc.px(i, y - 1, i % 2 ? P.shamrockLight : P.shamrock)
}

/** A tricolour flag on a pole at x, the pole's foot on `y`, `h` rows of pole, flying right or left. */
function flagAt(pc, x, y, h, dir = 1) {
  const top = y - h
  pc.vline(x, top, y, P.barnTimberLight)
  pc.px(x, top - 1, P.patrickGold)
  for (let i = 0; i < 6; i++) {
    const c = P.patrickTricolour[Math.floor(i / 2)]
    pc.vline(x + dir * (i + 1), top + 1, top + 4, c)
  }
  pc.hline(Math.min(x + dir, x + dir * 6), Math.max(x + dir, x + dir * 6), top + 4, P.patrickTricolourDark[1])
}

/** Bunting in green, white and orange swagged from (x0, y) to (x1, y), sagging `sag` rows. */
function buntingAt(pc, x0, x1, y, sag = 2) {
  for (let x = x0; x <= x1; x++) {
    const t = (x - x0) / Math.max(1, x1 - x0)
    const yy = y + Math.round(Math.sin(t * Math.PI) * sag)
    pc.px(x, yy, P.barnTimberDark)
    if ((x - x0) % 3 < 2) {
      const c = P.patrickTricolour[Math.floor((x - x0) / 3) % 3]
      pc.px(x, yy + 1, c)
      if ((x - x0) % 3 === 0) pc.px(x, yy + 2, c)
    }
  }
}

/** A harp in gold, 5 wide and 7 tall, its foot on (x, y): the pillar, the curved neck and strings. */
function harpAt(pc, x, y) {
  pc.vline(x, y - 6, y, P.patrickGold)
  pc.hline(x, x + 3, y - 6, P.patrickGold)
  pc.px(x + 4, y - 5, P.patrickGold)
  pc.line(x + 4, y - 4, x + 1, y, P.patrickGoldDark)
  for (const dx of [1, 2, 3]) pc.vline(x + dx, y - 5, y - 1 - Math.max(0, 3 - dx), P.patrickGoldLight)
  pc.px(x, y - 6, P.patrickGoldLight)
}

/** A thatched roof over x0..x1, its eaves on yBot: golden reed, combed dark, a darker ridge. */
function thatchOver(pc, x0, x1, yBot, rise, limit) {
  const mid = (x0 + x1) / 2
  const half = Math.max(1, (x1 - x0) / 2)
  let top = yBot
  for (let x = x0; x <= x1; x++) {
    const t = Math.abs(x - mid) / half
    // Thatch rounds over its ridge rather than coming to a point.
    const y = Math.max(limit, yBot - rise + Math.round(t * t * rise))
    top = Math.min(top, y)
    for (let yy = y; yy <= yBot; yy++) pc.px(x, yy, (x * 5 + yy * 3) % 7 === 0 ? P.thatchDark : P.thatch)
    pc.px(x, y, P.thatchDark)
    if (y + 1 <= yBot) pc.px(x, y + 1, P.thatchDark)
  }
  pc.hline(x0, x1, yBot, P.thatchDark)
  pc.hline(x0 + 1, x1 - 1, yBot + 1, shade(P.thatchDark, -0.25))
  return top
}

/** A chimney stack x..x+w-1 from `top` down to `bottom`, whitewashed or of stone, with a dark cap. */
function stackAt(pc, x, w, top, bottom, white) {
  for (let y = top; y <= bottom; y++) {
    pc.hline(x, x + w - 1, y, white ? P.patrickWhitewash : P.fieldstone)
    pc.px(x + w - 1, y, white ? P.patrickWhitewashDark : P.fieldstoneDark)
  }
  pc.hline(x - 1, x + w, top, P.fieldstoneDark)
}

// ---------- the ground being made ready ----------

function site(pc, rand, stage, variant) {
  const [, shadeC, light, deep] = P.patrickGround[1]
  pc.ellipse(16, 43, 15.5, 4.5, shadeC)
  for (let i = 0; i < 12; i++) pc.px(2 + Math.floor(rand() * 28), 40 + Math.floor(rand() * 7), i % 2 ? light : deep)
  // Shamrock coming up round the edge of the work, whatever the ground.
  for (let i = 0; i < 4; i++) shamrockAt(pc, 3 + Math.floor(rand() * 26), 44 + Math.floor(rand() * 2))
  const left = variant % 2 === 0
  if (stage === 0) {
    // Marked out: stakes with a string between them, a pile of stones for the walls and a pennant
    // of the tricolour on a stake at one end.
    for (const dx of [-13, -6, 0, 6, 13]) {
      pc.vline(16 + dx, 37, 43, P.barnTimber)
      pc.px(16 + dx, 37, P.barnTimberLight)
    }
    pc.hline(3, 29, 38, P.patrickWhitewash)
    flagAt(pc, left ? 24 : 6, 44, 12, left ? -1 : 1)
    for (const [x, y] of [[9, 43], [12, 43], [10, 41]]) {
      const sx = left ? x : x + 10
      pc.rect(sx, y, 3, 2, P.fieldstone)
      pc.px(sx, y, P.fieldstoneLight)
    }
    return
  }
  // The walls going up: courses of stone to the sill, door and window gaps left, a ladder against
  // them and a pile of reed bundles for the thatch.
  for (let y = 36; y <= 45; y++) {
    for (let x = 4; x <= 27; x++) {
      if (x >= 13 && x <= 18 && y < 45) continue
      pc.px(x, y, (x + (y >> 1) * 3) % 6 === 0 || y % 2 === 0 ? P.fieldstoneDark : P.fieldstone)
    }
  }
  pc.hline(4, 27, 36, P.fieldstoneLight)
  const lx = left ? 2 : 29
  const dx = left ? 1 : -1
  pc.line(lx, 45, lx + dx * 4, 26, P.barnTimberLight)
  pc.line(lx + dx, 45, lx + dx * 5, 26, P.barnTimber)
  for (let i = 0; i < 6; i++) pc.hline(lx + Math.round(dx * i * 0.7), lx + Math.round(dx * (1 + i * 0.7)), 43 - i * 3, P.barnTimberDark)
  const bx = left ? 21 : 6
  for (let i = 0; i < 3; i++) {
    pc.hline(bx, bx + 5, 34 - i * 2, P.thatch)
    pc.hline(bx, bx + 5, 35 - i * 2, P.thatchDark)
  }
}

// ---------- cottage: whitewash under thatch, a half-door, shamrock in the window boxes ----------

function cottageSpec(low = false) {
  const wallTop = low ? BASE - 20 : BASE - 22
  return { wallTop, stackTop: Math.max(DOORSTEP_CLEAR + 1, wallTop - 11) }
}

function cottage(pc, o) {
  const s = cottageSpec(o.low)
  const lim = ceiling(o.low)
  const r = specRand('cottage', o.variant)
  // A cottage is whitewashed more often than not, whatever else the plot is built of.
  const material = r() < 0.6 ? 'whitewash' : materialOf(r, o.wall)
  const slate = r() < 0.25
  const doorLeft = r() < 0.5
  wallOf(pc, 4, s.wallTop, 27, BASE, material, o.rand, roofPaintOf(o.roofs, 0), o.variant)
  pc.hline(4, 27, BASE, P.fieldstoneDark)
  // The half-door, in the plot's colour: its top leaf and its bottom one, with a line between.
  const dx = doorLeft ? 7 : 19
  doorOf(pc, dx, BASE - 1, 6, 12, o.accent)
  pc.hline(dx, dx + 5, BASE - 7, shade(o.accent, -0.35))
  // Small deep windows either side of it, each with a box of shamrock.
  const wins = doorLeft ? [15, 22] : [6, 12]
  for (const x of wins) {
    paneOf(pc, x, BASE - 13, 5, 5, o.lit)
    windowBox(pc, x, BASE - 7, 5)
  }
  if (!o.roof) return { x0: 3, x1: 28, top: s.wallTop }
  // The chimney at the gable end, for the turf fire.
  stackAt(pc, 23, 4, s.stackTop, s.wallTop - 4, material === 'whitewash')
  if (slate) roofOver(pc, 1, 30, s.wallTop - 1, o.low ? 9 : 11, roofPaintOf(o.roofs, 1), lim)
  else thatchOver(pc, 1, 30, s.wallTop - 1, o.low ? 9 : 12, lim)
  stackAt(pc, 23, 4, s.stackTop, s.wallTop - 8, material === 'whitewash')
  return null
}

// ---------- shopfront: a painted front with its name on the fascia, bunting across it ----------

function shopSpec(low = false) {
  const wallTop = low ? BASE - 24 : BASE - 30
  return { wallTop, stackTop: Math.max(DOORSTEP_CLEAR + 1, wallTop - 9) }
}

function shopfront(pc, o) {
  const s = shopSpec(o.low)
  const lim = ceiling(o.low)
  const r = specRand('shopfront', o.variant)
  const tone = Math.floor(r() * 3)
  const doorLeft = r() < 0.5
  const material = r() < 0.5 ? pick(r, ['painted', 'render']) : materialOf(r, o.wall)
  const paint = roofPaintOf(o.roofs, tone)
  wallOf(pc, 4, s.wallTop, 27, BASE, material, o.rand, paint, o.variant)
  pc.hline(4, 27, BASE, P.fieldstoneDark)
  // The shopfront itself: pilasters, a fascia with gold lettering, the display window and the door.
  const front = roofPaintOf(o.roofs, tone + 1)
  const fy = BASE - 17
  box(pc, 4, fy, 27, fy + 3, front)
  pc.hline(4, 27, fy, shade(front, 0.2))
  pc.hline(4, 27, fy + 3, shade(front, -0.3))
  for (let x = 7; x <= 24; x += 2) if (x % 7 !== 0) pc.px(x, fy + 2, P.patrickGold)
  for (const x of [4, 27]) pc.vline(x, fy + 4, BASE - 1, front)
  const wx = doorLeft ? 13 : 6
  paneOf(pc, wx, BASE - 12, 13, 9, o.lit)
  // What is in the window: a row of shamrock pots and a little flag.
  for (let i = 0; i < 3; i++) {
    pc.rect(wx + 2 + i * 4, BASE - 6, 2, 2, P.patrickFiddle)
    shamrockAt(pc, wx + 2 + i * 4, BASE - 8)
  }
  doorOf(pc, doorLeft ? 6 : 21, BASE - 1, 5, 12, o.accent)
  // Upstairs, two windows with boxes.
  if (!o.low) {
    paneOf(pc, 7, s.wallTop + 3, 5, 6, o.lit)
    paneOf(pc, 20, s.wallTop + 3, 5, 6, o.lit)
    windowBox(pc, 7, s.wallTop + 10, 5)
    windowBox(pc, 20, s.wallTop + 10, 5)
  } else paneOf(pc, 14, s.wallTop + 2, 5, 4, o.lit)
  if (!o.roof) return { x0: 3, x1: 28, top: s.wallTop }
  stackAt(pc, 5, 4, s.stackTop, s.wallTop - 4, false)
  roofOver(pc, 1, 30, s.wallTop - 1, o.low ? 8 : 9, P.slate, lim)
  stackAt(pc, 5, 4, s.stackTop, s.wallTop - 7, false)
  // Bunting across the front, under the eaves.
  buntingAt(pc, 4, 27, s.wallTop + 1, 2)
  return null
}

// ---------- hall: a céilí hall of stone, an arched door, a harp over it and music inside ----------

function hallSpec(low = false) {
  const wallTop = low ? BASE - 22 : BASE - 27
  return { wallTop, stackTop: Math.max(DOORSTEP_CLEAR + 1, wallTop - 11) }
}

function hall(pc, o) {
  const s = hallSpec(o.low)
  const lim = ceiling(o.low)
  const r = specRand('hall', o.variant)
  const material = r() < 0.6 ? 'stone' : materialOf(r, o.wall)
  const tone = Math.floor(r() * 3)
  wallOf(pc, 4, s.wallTop, 27, BASE, material, o.rand, roofPaintOf(o.roofs, tone), o.variant)
  pc.hline(4, 27, BASE, P.fieldstoneDark)
  // The arched double door in the plot's colour, a cut-stone surround.
  doorOf(pc, 12, BASE - 1, 4, 12, o.accent)
  doorOf(pc, 16, BASE - 1, 4, 12, o.accent)
  pc.hline(13, 18, BASE - 13, P.fieldstoneLight)
  pc.px(12, BASE - 12, P.fieldstoneLight)
  pc.px(19, BASE - 12, P.fieldstoneLight)
  pc.clearPx(12, BASE - 12 + 1)
  pc.clearPx(19, BASE - 12 + 1)
  pc.px(12, BASE - 11, P.fieldstoneLight)
  pc.px(19, BASE - 11, P.fieldstoneLight)
  // A plaque over the door with the harp on it.
  const plaque = roofPaintOf(o.roofs, tone + 1)
  box(pc, 12, BASE - 22, 19, BASE - 15, plaque)
  pc.hline(12, 19, BASE - 22, shade(plaque, 0.2))
  harpAt(pc, 14, BASE - 16)
  // Tall windows either side, round-headed, lit when the music is on.
  for (const x of [6, 22]) {
    paneOf(pc, x, BASE - 16, 4, 10, o.lit)
    pc.clearPx(x, BASE - 16)
    pc.clearPx(x + 3, BASE - 16)
  }
  // Bunting from the door's corners to the walls' ends.
  buntingAt(pc, 4, 11, BASE - 14, 1)
  buntingAt(pc, 20, 27, BASE - 14, 1)
  if (!o.roof) return { x0: 3, x1: 28, top: s.wallTop }
  stackAt(pc, 23, 4, s.stackTop, s.wallTop - 4, false)
  const top = roofOver(pc, 1, 30, s.wallTop - 1, o.low ? 10 : 11, roofPaintOf(o.roofs, tone), lim)
  stackAt(pc, 23, 4, s.stackTop, s.wallTop - 8, false)
  // A little flag on the gable, on a roomy hall.
  if (!o.low && top - 6 >= lim) flagAt(pc, 15, top + 1, 6, 1)
  return null
}

// ---------- stand: the parade's stand, a platform under a canopy, bunting and flags ----------

function stand(pc, o) {
  const deck = BASE - 10
  // The platform on its legs, steps up the front, a rail along it hung with bunting.
  for (const x of [3, 15, 28]) pc.vline(x, deck, BASE, P.barnTimberDark)
  box(pc, 2, deck, 29, deck + 2, P.barnTimber)
  pc.hline(2, 29, deck, P.barnTimberLight)
  pc.hline(2, 29, deck + 2, P.barnTimberDark)
  for (let i = 0; i < 4; i++) pc.hline(11 - i, 20 + i, deck + 3 + i * 2, i % 2 ? P.barnTimber : P.barnTimberLight)
  pc.hline(2, 29, deck - 5, P.barnTimberLight)
  for (const x of [2, 9, 22, 29]) pc.vline(x, deck - 5, deck, P.barnTimber)
  // A skirt of green, white and orange along the front of the deck.
  for (let x = 4; x <= 27; x++) if (x < 9 || x > 22) pc.vline(x, deck + 3, deck + 6, P.patrickTricolour[Math.floor((x - 4) / 3) % 3])
  if (!o.roof) return null
  // The canopy on two posts, striped in the plot's colour and cream, a flag at each end.
  for (const x of [4, 27]) pc.vline(x, BASE - 26, deck - 1, P.barnTimberDark)
  for (let x = 2; x <= 29; x++) {
    const c = ((x >> 1) & 1) ? o.accent : TRIM
    pc.vline(x, BASE - 27, BASE - 25, c)
    if (x % 2 === 0) pc.px(x, BASE - 24, shade(c, -0.2))
  }
  pc.hline(2, 29, BASE - 28, shade(o.accent, -0.3))
  buntingAt(pc, 2, 29, deck - 5, 2)
  flagAt(pc, 1, BASE - 28, 7, 1)
  flagAt(pc, 30, BASE - 28, 7, -1)
  // Somebody's fiddle case and a lantern on the deck, lit when somebody is in.
  pc.rect(6, deck - 3, 5, 3, P.patrickFiddleDark)
  pc.px(8, deck - 3, P.patrickGold)
  pc.vline(24, deck - 4, deck - 1, P.farmIron)
  pc.px(24, deck - 3, o.lit ? P.windowLit : P.window)
  pc.px(24, deck - 5, P.farmIron)
  return null
}

// ---------- drawing one ----------

const KINDS = { cottage, shopfront, hall, stand }
/** The stand is put up in a morning: it needs no staging. */
const NO_STAGING = new Set(['stand'])

/**
 * @param {{ kind: string, stage: number, accent: string, variant: number, lit: boolean, frame?: number, wall?: number, roofs?: number, low?: boolean, wear?: number, grade?: number }} o
 */
export function drawPatrickBuilding(o) {
  const kind = KINDS[o.kind] ? o.kind : 'cottage'
  const variant = o.variant || 0
  const pc = new PixelCanvas(BUILDING_W, HEIGHT)
  const seed = variant * 6197 + 317
  if (o.stage <= 1) {
    site(pc, mulberry32(seed), o.stage, variant)
    return pc.outline(P.outline)
  }
  const draw = KINDS[kind]
  const opts = {
    rand: mulberry32(seed), accent: o.accent || P.patrickPaint[6], lit: Boolean(o.lit), roof: o.stage >= 3, variant,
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

export { shamrockAt, harpAt, buntingAt }
