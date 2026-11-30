// Pride buildings: what each thread builds in a Pride village, drawn the way the village's
// buildings are (src/render/sprites/buildings.js): the plot's wall material and paint family on
// them, its accent on the doors and awnings, and a finished one weathered by its wear. Every
// building flies its folder's own flag: the plot's `roofs` is its sub-theme's index into FLAGS.
//
// Contract (see ThemePack in ../index.js and the village's src/render/sprites/buildings.js):
// - A thread's building kind (KINDS in src/sim/building.js) maps to a Pride kind through `fitted`.
// - Every sprite is BUILDING_W (32) wide and 48 tall, its bottom row on the ground. Down a
//   courtyard's sides (`fitted(kind, variant, false)`) nothing is drawn above row DOORSTEP_CLEAR
//   (9), outline included, at every stage: the villager at the door of the house above stands there.
// - Stages 0 and 1 are the ground being made ready; 2 is the building without its roof
//   (`roof: false`) inside a staging of poles and ladders; 3 is finished. Stage 3 is weathered by
//   `wear` exactly as the village's buildings are (see drawBuilding there).
// - `wall` indexes THEMES.pride.dims.wall; `roofs` its paint families, one per flag; `accent` is
//   the plot's colour, for doors and awnings. Every colour from the palette.
//
// Windows keep the village's glass colours and its warm lit yellow: the weathering pass finds
// windows by those exact colours (GLASS_COLORS in weathering.js).
//
// The framing parts (a window, a door, a pitched roof, the poles of the staging) are the farm's
// own, as Independence Day's are: the same carpenters, dressed for a different parade.
import { PALETTE as P, shade } from '../../sprites/palette.js'
import { PixelCanvas } from '../../sprites/pixel.js'
import { BUILDING_W, DOORSTEP_CLEAR, drawGradeTrim } from '../../sprites/buildings.js'
import { lookFor, weather } from '../../sprites/weathering.js'
import { mulberry32, pick, rngFor } from '../../../sim/rng.js'
import { THEMES } from '../../../sim/themes.js'
import { KEPT } from '../../../sim/wear.js'
import { box, doorOf, paneOf, roofOver, staging } from '../farm/buildings.js'
import { FLAGS, RAINBOW, drawFlag } from './banners.js'

/** A thread's building, by its kind, in a Pride village. */
export const PRIDE_KINDS = {
  house: 'townhouse', cottage: 'cottage', shop: 'cafe', barn: 'hall', windmill: 'hall',
  workshop: 'cottage', well: 'stage', farm: 'hall', tower: 'townhouse', greenhouse: 'cafe', stall: 'stage',
}
const MATERIALS = THEMES.pride.dims.wall
/** How many colours each paint family has in the palette's pridePaint. */
const FAMILY = 3
const TRIM = P.prideTrim
const HEIGHT = 48
/** The highest row anything may be drawn on, leaving the outline its row above. */
const ceiling = (low) => (low ? DOORSTEP_CLEAR + 1 : 1)

export function fitted(kind, variant, roomy) {
  return { kind: PRIDE_KINDS[kind] || 'cottage', low: !roomy }
}

export const heightOf = () => HEIGHT

/** The stage is a platform as wide as its plot; a cottage stands a little in from its edges. */
export function shadowOf(kind) {
  return kind === 'cottage' ? 30 : 34
}

/** Nothing here moves: the smoke does that. */
export const buildingFrames = () => 1

/** Where smoke leaves a finished building: the townhouse's and the cottage's stacks, the café's. */
export function chimneyOf(kind, variant = 0, wall = 0, roofs = 0, low = false) {
  if (kind === 'townhouse') return { x: 25, y: townhouseSpec(low).stackTop }
  if (kind === 'cottage') return { x: 24, y: cottageSpec(low).stackTop }
  if (kind === 'cafe') return { x: 24, y: cafeSpec(low).stackTop }
  return null
}

// ---------- shared parts ----------

const specRand = (kind, variant) => rngFor(`pride:${kind}:${variant}`)
const familyOf = (roofs) => Math.abs(Math.floor(roofs || 0)) % FLAGS.length
/** Colour `i` of a plot's paint family. */
const paintOf = (roofs, i) => P.pridePaint[familyOf(roofs) * FAMILY + (Math.abs(Math.floor(i)) % FAMILY)]
const materialOf = (r, wall) => (r() < 0.7 ? MATERIALS[(wall || 0) % MATERIALS.length] : pick(r, MATERIALS))

/** A wall of one of the theme's five materials, x0..x1 by y0..y1, `roofs` for painted boards. */
function wallOf(pc, x0, y0, x1, y1, material, rand, roofs) {
  if (material === 'clapboard') {
    // White clapboard: lapped boards, each lip in shadow.
    box(pc, x0, y0, x1, y1, P.porchWhite)
    for (let y = y0 + 2; y <= y1; y += 3) {
      pc.hline(x0, x1, y, P.porchWhiteDark)
      if (y + 1 <= y1) pc.hline(x0, x1, y + 1, P.porchWhiteLight)
    }
    for (let i = 0; i < 4; i++) pc.px(x0 + Math.floor(rand() * (x1 - x0 + 1)), y0 + Math.floor(rand() * (y1 - y0 + 1)), P.porchWhiteDark)
  } else if (material === 'painted') {
    // Board and batten, each board painted a colour of the plot's flag in turn, a dark batten
    // over every joint.
    for (let x = x0; x <= x1; x++) {
      const k = Math.floor((x - x0) / 4)
      const c = paintOf(roofs, k)
      pc.vline(x, y0, y1, (x - x0) % 4 === 3 ? shade(c, -0.3) : (x - x0) % 4 === 0 ? shade(c, 0.15) : c)
    }
    pc.hline(x0, x1, y1, P.barnTimberDark)
  } else if (material === 'stucco') {
    // Pale stucco, smoothed, a few trowel marks and a darker foot where the rain splashes.
    box(pc, x0, y0, x1, y1, P.stucco)
    for (let i = 0; i < 10; i++) pc.px(x0 + Math.floor(rand() * (x1 - x0 + 1)), y0 + Math.floor(rand() * (y1 - y0 + 1)), i % 2 ? P.stuccoLight : P.stuccoDark)
    pc.hline(x0, x1, y1 - 1, P.stuccoDark)
  } else if (material === 'fieldstone') {
    // Fieldstone in rough courses, the joints wide and the top of every stone catching the light.
    box(pc, x0, y0, x1, y1, P.fieldstone)
    for (let y = y0; y <= y1; y++) {
      const row = y - y0
      const off = (Math.floor(row / 4) * 5) % 7
      for (let x = x0; x <= x1; x++) {
        const s = (x - x0 + off) % 7
        if (row % 4 === 3 || s === 6) pc.px(x, y, P.fieldstoneDark)
        else if (row % 4 === 0 && s > 0 && s < 5) pc.px(x, y, P.fieldstoneLight)
      }
    }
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

/** A small hand flag planted at (cx, y), its foot on row y: flag `f` on a short white stick. */
function handFlagAt(pc, cx, y, f) {
  const top = y - 7
  pc.vline(cx, top, y, P.porchWhiteDark)
  drawFlag(pc, cx + 1, top, 4, 3, f)
}

/**
 * A flagpole at (cx, y): a tall white pole with a gold ball, flag `f` flying from it and its rope
 * tied off at the foot. `h` rows tall.
 */
function flagpoleAt(pc, cx, y, h, f) {
  pc.vline(cx, y - h, y, P.porchWhite)
  pc.vline(cx + 1, y - h + 1, y, P.porchWhiteDark)
  pc.px(cx, y - h - 1, P.starGold)
  const fw = Math.min(8, Math.max(5, h - 4))
  const left = cx > BUILDING_W / 2
  // A pole on the right of the building flies its flag to the left, so it stays on the canvas:
  // mirrored, so its hoist (and the progress flag's chevron) is still against the pole.
  drawFlag(pc, left ? cx - fw : cx + 2, y - h + 1, fw, 6, f, left)
  pc.hline(cx - 1, cx + 2, y, P.lawnSoilDark)
}

/** A wreath of rainbow ribbon at (cx, cy), hung on a door: each colour in turn round the ring. */
function wreathAt(pc, cx, cy) {
  const ring = [[0, -2], [1, -2], [2, -1], [2, 0], [2, 1], [1, 2], [0, 2], [-1, 2], [-2, 1], [-2, 0], [-2, -1], [-1, -2]]
  ring.forEach(([dx, dy], i) => pc.px(cx + dx, cy + dy, RAINBOW[Math.floor(i / 2)]))
}

/** A window box at (x, y), `w` wide, its foot on row y: flowers in the rainbow's colours. */
function windowBoxAt(pc, x, y, w) {
  pc.hline(x, x + w - 1, y, P.barnTimberDark)
  pc.hline(x, x + w - 1, y - 1, P.barnTimber)
  for (let i = 0; i < w; i += 2) {
    pc.px(x + i, y - 2, P.vegLeafDark)
    pc.px(x + i, y - 3, RAINBOW[(i >> 1) % RAINBOW.length])
  }
}

/** A string of rainbow pennants from (x0, y) to (x1, y), sagging `sag` rows in the middle. */
function buntingAcross(pc, x0, x1, y, sag) {
  for (let x = x0; x <= x1; x++) {
    const yy = y + Math.round(Math.sin(((x - x0) / Math.max(1, x1 - x0)) * Math.PI) * sag)
    pc.px(x, yy, P.barnTimberDark)
    if ((x - x0) % 3 < 2) {
      const c = RAINBOW[Math.floor((x - x0) / 3) % RAINBOW.length]
      pc.px(x, yy + 1, c)
      if ((x - x0) % 3 === 0) pc.px(x, yy + 2, shade(c, -0.2))
    }
  }
}

// ---------- the ground being made ready ----------

function site(pc, rand, stage, oy, variant, f) {
  const Y = (y) => y + oy
  const [, shadeC, light, deep] = P.prideGround[2]
  pc.ellipse(16, Y(43), 15.5, 4.5, shadeC)
  for (let i = 0; i < 12; i++) pc.px(2 + Math.floor(rand() * 28), Y(40 + Math.floor(rand() * 7)), i % 2 ? light : deep)
  // Confetti round it, whatever the ground.
  for (let i = 0; i < 8; i++) pc.px(2 + Math.floor(rand() * 28), Y(39 + Math.floor(rand() * 8)), RAINBOW[i % RAINBOW.length])
  const left = variant % 2 === 0
  if (stage === 0) {
    // Cleared and marked out: stakes with a twine run between them, a flagpole at one end and a
    // couple of hand flags waiting to be carried.
    for (const dx of [-13, -6, 0, 6, 13]) {
      pc.vline(16 + dx, Y(37), Y(43), P.barnTimber)
      pc.px(16 + dx, Y(37), P.barnTimberLight)
    }
    pc.hline(3, 29, Y(38), P.hayLight)
    flagpoleAt(pc, left ? 26 : 5, Y(44), 12, f)
    handFlagAt(pc, left ? 8 : 20, Y(45), 0)
    handFlagAt(pc, left ? 14 : 14, Y(45), f)
    return
  }
  // The frame up: a sill on the ground, corner posts and a wall plate, studs between them, a
  // ladder against it and the bunting waiting in a heap at its foot.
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
  buntingAcross(pc, 7, 24, Y(27), 3)
  handFlagAt(pc, left ? 26 : 5, Y(45), f)
}

// ---------- townhouse: a flag over the door, window boxes and a rainbow wreath ----------

function townhouseSpec(low = false) {
  const base = 46
  const wallTop = low ? base - 22 : base - 28
  return { base, wallTop, stackTop: Math.max(DOORSTEP_CLEAR + 1, wallTop - 11) }
}

function townhouse(pc, o) {
  const s = townhouseSpec(o.low)
  const lim = ceiling(o.low)
  const r = specRand('townhouse', o.variant)
  const material = materialOf(r, o.wall)
  const tone = Math.floor(r() * 3)
  const doorLeft = r() < 0.5
  wallOf(pc, 4, s.wallTop, 27, s.base, material, o.rand, o.roofs)
  pc.hline(4, 27, s.base, P.fieldstoneDark)
  const dx = doorLeft ? 7 : 19
  // The porch over the door: two posts and a little gabled roof.
  doorOf(pc, dx, s.base - 1, 6, 11, o.accent)
  for (const x of [dx - 1, dx + 6]) pc.vline(x, s.base - 12, s.base - 1, TRIM)
  wreathAt(pc, dx + 3, s.base - 7)
  // Windows up and down, a box of flowers under the one beside the door.
  const wx = doorLeft ? 18 : 6
  paneOf(pc, wx, s.base - 11, 7, 7, o.lit)
  windowBoxAt(pc, wx, s.base - 3, 7)
  paneOf(pc, 6, s.wallTop + 3, 6, 7, o.lit)
  paneOf(pc, 20, s.wallTop + 3, 6, 7, o.lit)
  // The folder's flag hung from the wall between the upper windows, and on a pole at the end.
  drawFlag(pc, 13, s.wallTop + 3, 6, 5, o.flag)
  pc.hline(12, 19, s.wallTop + 2, P.farmIron)
  flagpoleAt(pc, doorLeft ? 29 : 2, s.base, 12, o.flag)
  if (!o.roof) return { x0: 3, x1: 28, top: s.wallTop }
  const color = paintOf(o.roofs, tone)
  const top = roofOver(pc, 1, 30, s.wallTop - 1, 10, color, lim)
  // The stack at the gable end, of brick.
  for (let y = s.stackTop; y <= s.wallTop - 6; y++) {
    pc.hline(23, 27, y, (y - s.stackTop) % 3 === 2 ? P.brickDark : P.brick)
    pc.px(23, y, P.brickDark)
  }
  pc.hline(22, 28, s.stackTop, P.brickDark)
  roofOver(pc, dx - 2, dx + 7, s.base - 13, 3, paintOf(o.roofs, tone + 1), lim)
  if (!o.low) paneOf(pc, (doorLeft ? 11 : 20) - 2, top + 6, 5, 4, o.lit)
  return null
}

// ---------- cottage: a small house, a hand flag in every window box ----------

function cottageSpec(low = false) {
  const base = 46
  const wallTop = low ? base - 18 : base - 22
  return { base, wallTop, stackTop: Math.max(DOORSTEP_CLEAR + 1, wallTop - 10) }
}

function cottage(pc, o) {
  const s = cottageSpec(o.low)
  const lim = ceiling(o.low)
  const r = specRand('cottage', o.variant)
  const tone = Math.floor(r() * 3)
  const doorLeft = r() < 0.5
  const material = materialOf(r, o.wall)
  wallOf(pc, 5, s.wallTop, 26, s.base, material, o.rand, o.roofs)
  pc.hline(5, 26, s.base, P.fieldstoneDark)
  const dx = doorLeft ? 8 : 18
  doorOf(pc, dx, s.base - 1, 5, 10, o.accent)
  pc.hline(dx, dx + 4, s.base - 5, shade(o.accent, -0.3))
  const wx = doorLeft ? 16 : 8
  paneOf(pc, wx, s.wallTop + 5, 7, 6, o.lit)
  windowBoxAt(pc, wx, s.wallTop + 13, 7)
  // A hand flag stuck in the window box, and a rainbow one by the step.
  handFlagAt(pc, wx + 5, s.wallTop + 11, o.flag)
  handFlagAt(pc, doorLeft ? 2 : 27, s.base - 1, 0)
  if (!o.roof) return { x0: 4, x1: 27, top: s.wallTop }
  roofOver(pc, 2, 29, s.wallTop - 1, 11, paintOf(o.roofs, tone), lim)
  for (let y = s.stackTop; y <= s.wallTop - 7; y++) {
    pc.hline(21, 25, y, (y - s.stackTop) % 3 === 2 ? P.fieldstoneDark : P.fieldstone)
    pc.px(21, y, P.fieldstoneLight)
  }
  pc.hline(20, 26, s.stackTop, P.fieldstoneLight)
  return null
}

// ---------- café: cupcakes in the window, an awning in the flag's colours ----------

function cafeSpec(low = false) {
  const base = 46
  const wallTop = low ? base - 22 : base - 26
  return { base, wallTop, stackTop: Math.max(DOORSTEP_CLEAR + 1, wallTop - 10) }
}

/** A cupcake at (x, y), three wide with its foot on row y, iced in `c`. */
function cupcakeAt(pc, x, y, c) {
  pc.hline(x, x + 2, y, P.crustDark)
  pc.hline(x, x + 2, y - 1, P.crust)
  pc.hline(x, x + 2, y - 2, c)
  pc.px(x + 1, y - 3, shade(c, 0.3))
}

function cafe(pc, o) {
  const s = cafeSpec(o.low)
  const lim = ceiling(o.low)
  const r = specRand('cafe', o.variant)
  const material = r() < 0.6 ? pick(r, ['brick', 'painted']) : materialOf(r, o.wall)
  const tone = Math.floor(r() * 3)
  const doorLeft = r() < 0.5
  wallOf(pc, 4, s.wallTop, 27, s.base, material, o.rand, o.roofs)
  pc.hline(4, 27, s.base, P.fieldstoneDark)
  const wx = doorLeft ? 13 : 4
  paneOf(pc, wx, s.base - 14, 14, 9, o.lit)
  // Cupcakes on the shelf across the shop window, iced in the rainbow.
  pc.hline(wx + 1, wx + 12, s.base - 9, P.barnTimberDark)
  for (const i of [0, 1, 2, 3]) cupcakeAt(pc, wx + 1 + i * 3, s.base - 10, RAINBOW[(i + o.variant) % RAINBOW.length])
  doorOf(pc, doorLeft ? 6 : 22, s.base - 1, 5, 12, o.accent)
  // The sign across the front: the folder's flag in a frame.
  const fx = doorLeft ? 4 : 15
  box(pc, fx, s.wallTop + 2, fx + 12, s.wallTop + 8, TRIM)
  drawFlag(pc, fx + 1, s.wallTop + 3, 11, 5, o.flag)
  wreathAt(pc, (doorLeft ? 6 : 22) + 2, s.base - 8)
  if (!o.roof) return { x0: 3, x1: 28, top: s.wallTop }
  roofOver(pc, 1, 30, s.wallTop - 1, 9, paintOf(o.roofs, tone), lim)
  // The oven's chimney, brick, at the back of the roof.
  for (let y = s.stackTop; y <= s.wallTop - 8; y++) {
    pc.hline(23, 26, y, (y - s.stackTop) % 3 === 2 ? P.brickDark : P.brick)
    pc.px(23, y, P.brickDark)
  }
  pc.hline(22, 27, s.stackTop, P.brickDark)
  // The awning over the window, striped in the folder's paint and cream.
  for (let x = wx - 1; x <= wx + 14; x++) {
    const c = ((x >> 1) & 1) ? paintOf(o.roofs, x >> 2) : TRIM
    pc.px(x, s.base - 16, c)
    pc.px(x, s.base - 15, shade(c, -0.22))
  }
  pc.hline(wx - 1, wx + 14, s.base - 17, P.barnTimberDark)
  return null
}

// ---------- community hall: doors thrown open, a banner over them, bunting along the ridge ----------

function hall(pc, o) {
  const r = specRand('hall', o.variant)
  const tone = Math.floor(r() * 3)
  const material = materialOf(r, o.wall)
  const base = 46
  const eave = o.low ? base - 20 : base - 24
  const lim = ceiling(o.low)
  wallOf(pc, 3, eave, 28, base, material, o.rand, o.roofs)
  pc.hline(3, 28, base, P.fieldstoneDark)
  // The big doors, trimmed in cream with a panel on each leaf, open on whatever is inside.
  const dy = base - 15
  box(pc, 9, dy, 22, base - 1, shade(o.accent, -0.35))
  for (const [x0, x1] of [[9, 15], [16, 22]]) {
    pc.hline(x0, x1, dy, TRIM)
    pc.hline(x0, x1, base - 1, TRIM)
    pc.vline(x0, dy, base - 1, TRIM)
    pc.vline(x1, dy, base - 1, TRIM)
    box(pc, x0 + 2, dy + 2, x1 - 2, base - 3, o.accent)
  }
  pc.vline(15, dy + 1, base - 2, o.lit ? P.windowLit : P.interior)
  pc.vline(16, dy + 1, base - 2, o.lit ? P.windowLitCore : P.interior)
  // The folder's flag as a long banner over the doors.
  drawFlag(pc, 8, eave + 1, 16, 6, o.flag)
  pc.hline(7, 24, eave, P.farmIron)
  paneOf(pc, 4, base - 13, 4, 5, o.lit)
  paneOf(pc, 24, base - 13, 4, 5, o.lit)
  handFlagAt(pc, 5, base, 0)
  handFlagAt(pc, 25, base, o.flag)
  if (!o.roof) return { x0: 2, x1: 29, top: eave }
  const top = roofOver(pc, 1, 30, eave - 1, o.low ? 10 : 13, paintOf(o.roofs, tone), lim)
  // A string of pennants along the ridge, where there is room for one.
  if (top - 2 >= lim) {
    for (let x = 6; x <= 26; x += 2) pc.px(x, top - 1 + (x % 4 === 0 ? 1 : 0), RAINBOW[((x - 6) >> 1) % RAINBOW.length])
  }
  return null
}

// ---------- stage: a platform under a rainbow arch, a microphone waiting ----------

function stage(pc, o) {
  const base = 46
  const deck = base - 8
  // The two posts the arch and the bunting hang from.
  for (const x of [1, 30]) {
    pc.vline(x, base - 30, base, P.porchWhite)
    pc.px(x, base - 30, P.starGold)
  }
  // The deck on its trestles, its skirt hung with the folder's flag.
  pc.rect(2, deck, 28, 2, P.barnTimberLight)
  pc.hline(2, 29, deck + 2, P.barnTimberDark)
  drawFlag(pc, 3, deck + 3, 26, 5, o.flag)
  for (const x of [2, 29]) pc.vline(x, deck + 3, base, P.barnTimberDark)
  if (!o.roof) return null
  // The arch over it: the rainbow, a stripe deep each, from post to post.
  for (let i = 0; i < RAINBOW.length; i++) {
    const ry = 18 - i
    for (let x = 2; x <= 29; x++) {
      const t = (x - 15.5) / 14
      const y = Math.round(deck - 4 - Math.sqrt(Math.max(0, 1 - t * t)) * ry)
      if (y >= 1) pc.px(x, y, RAINBOW[i])
    }
  }
  // The microphone on its stand, and a speaker at each end, lit up when somebody is in.
  pc.vline(16, deck - 7, deck - 1, P.farmIron)
  pc.hline(14, 18, deck - 1, P.farmIron)
  pc.rect(15, deck - 9, 3, 2, o.lit ? P.flameTip : P.farmIronLight)
  for (const x of [4, 25]) {
    box(pc, x, deck - 6, x + 3, deck - 1, P.nbBlack)
    pc.px(x + 1, deck - 4, P.aceGrey)
    pc.px(x + 2, deck - 3, P.aceGrey)
  }
  buntingAcross(pc, 2, 29, base - 30, 3)
  return null
}

// ---------- drawing one ----------

const KINDS = { townhouse, cottage, cafe, hall, stage }
/** The stage is put up on the ground: it needs no staging round it. */
const NO_STAGING = new Set(['stage'])

/**
 * @param {{ kind: string, stage: number, accent: string, variant: number, lit: boolean, frame?: number, wall?: number, roofs?: number, low?: boolean, wear?: number }} o
 */
export function drawPrideBuilding(o) {
  const kind = KINDS[o.kind] ? o.kind : 'cottage'
  const variant = o.variant || 0
  const pc = new PixelCanvas(BUILDING_W, HEIGHT)
  const seed = variant * 6151 + 67
  const flag = familyOf(o.roofs)
  if (o.stage <= 1) {
    site(pc, mulberry32(seed), o.stage, 0, variant, flag)
    return pc.outline(P.outline)
  }
  const draw = KINDS[kind]
  const opts = {
    rand: mulberry32(seed), accent: o.accent || P.pridePaint[0], lit: Boolean(o.lit), roof: o.stage >= 3, variant,
    wall: o.wall || 0, roofs: o.roofs || 0, low: Boolean(o.low), flag,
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
