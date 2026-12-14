// MLK Day ground, ways and fences: fresh snow, frosted grass, swept brick pavers or a garden's straw
// mulch inside each plot, a slushy street round it, a shovelled path across it, and fences of
// mural-painted hoarding, placards on stakes, snow-capped iron railings and stacked donation boxes.
//
// Contract (see ThemePack in ../index.js and the village's src/render/sprites/tiles.js):
// - `tone` is a plot's yard, an index into THEMES['mlk-day'].dims.yard (snow, frost, pavers, straw).
// - Ground, trail and road tiles are 16×16 and fully opaque; each variant is its own picture.
// - A fence's `style` indexes THEMES['mlk-day'].dims.fence; `mask` which sides carry on (1 N, 2 E,
//   4 S, 8 W). A straight run meets the next tile's edge to edge, so nothing a run draws may differ
//   in shape between its first column and its last. Every pattern below therefore has a period that
//   divides 15 — 3 or 5 — which is the only way column 0 and column 15 agree.
// - `patches(tone)` is [plain, sunny, lush]: the ground's plain colours, and what each becomes where
//   the sun has got at it and where it lies thick. Only pixels exactly a plain colour change.
// - `mlkCover` is pure: the same tile always has the same thing lying on it, or nothing.
import { PALETTE as P } from '../../sprites/palette.js'
import { PixelCanvas } from '../../sprites/pixel.js'
import { mulberry32 } from '../../../sim/rng.js'
import { fbm, lattice } from '../../../sim/noise.js'

const T = 16
const SNOW = 0
const FROST = 1
const PAVERS = 2

const toneOf = (tone) => (tone || 0) % P.mlkGround.length
/** A ground's colours: base, shade, light, deepest. All four are its plain colours. */
const groundOf = (tone) => P.mlkGround[toneOf(tone)]
/** What gets dropped on everything: a fleck of paint in each of the mural's colours. */
const FALL = P.mlkMural

/** How many looks each thing lying about has; drawn as `deco.<kind>.<variant>`. */
export const COVER_VARIANTS = { snowpile: 2, footprints: 2, paintdrops: 2, salt: 2, mitten: 1, flyer: 2 }
/** The lip drawn where the lane meets anything else: its kerb. */
export const ROAD_EDGE = P.mlkLaneEdge
/** What the donation table is edged in. */
export const BED_EDGE = P.mlkTableDeep

// ---------- the ground ----------

/** Seeds per kind of tile, so a path and a ground of the same variant don't share a scatter. */
const SEED = { ground: 91, trail: 92, road: 93 }

function scatter(rand, n, draw) {
  for (let i = 0; i < n; i++) draw(Math.floor(rand() * T), Math.floor(rand() * T))
}

/** One fleck of paint: two pixels, in whichever colour. */
function fleck(pc, x, y, i) {
  const c = FALL[i % FALL.length]
  pc.px(x, y, c)
  pc.px(x + 1, y + (i & 1), c)
}

/** The ground itself, before anything is found in it. */
function texture(pc, rand, t) {
  const [base, dark, light, deep] = P.mlkGround[t]
  pc.rect(0, 0, T, T, base)
  if (t === SNOW) {
    // Fresh snow: soft blue hollows and a sparkle on the crust.
    scatter(rand, 6, (x, y) => pc.hline(x, Math.min(T - 1, x + 2), y, dark))
    scatter(rand, 10, (x, y) => pc.px(x, y, light))
    scatter(rand, 2, (x, y) => pc.px(x, y, deep))
  } else if (t === FROST) {
    // Frosted grass: blades grey-green, a white rime on every other one.
    scatter(rand, 16, (x, y) => pc.px(x, y, dark))
    scatter(rand, 14, (x, y) => pc.px(x, y, light))
    scatter(rand, 5, (x, y) => pc.px(x, y, deep))
  } else if (t === PAVERS) {
    // Brick pavers in a herringbone of two-by-four bricks, swept clear, the joints dark.
    for (let y = 0; y < T; y++) {
      for (let x = 0; x < T; x++) {
        const band = ((x >> 2) + (y >> 2)) & 1
        const u = band ? x % 4 : y % 4
        if (u === 3) pc.px(x, y, deep)
        else if (u === 0) pc.px(x, y, light)
      }
    }
    scatter(rand, 8, (x, y) => pc.px(x, y, dark))
  } else {
    // Straw mulch: short stalks lying every which way.
    scatter(rand, 14, (x, y) => pc.hline(x, Math.min(T - 1, x + 1), y, light))
    scatter(rand, 12, (x, y) => pc.px(x, y, dark))
    scatter(rand, 6, (x, y) => pc.vline(x, y, Math.min(T - 1, y + 1), deep))
  }
}

/** What a rare tile has in it: variants 3, 4 and 5 of each ground. */
function find(pc, rand, t, variant) {
  const [, dark] = P.mlkGround[t]
  const x = 4 + Math.floor(rand() * 6)
  const y = 4 + Math.floor(rand() * 6)
  const k = variant - 3
  if (k === 0) {
    // A snow angel, or the hollow one leaves: a body and the sweep of two arms.
    pc.ellipse(x + 1, y + 2, 2, 3, dark)
    pc.line(x - 3, y, x - 1, y + 2, dark)
    pc.line(x + 5, y, x + 3, y + 2, dark)
    pc.px(x + 1, y - 2, dark)
  } else if (k === 1) {
    // Drips from a paint pot carried across: a trail of colours.
    for (let i = 0; i < 4; i++) fleck(pc, x - 3 + i * 3, y + (i & 1), i + variant)
  } else {
    // A scatter of grit spread for the ice.
    for (let i = 0; i < 9; i++) pc.px(x - 3 + ((i * 5) % 9), y - 2 + ((i * 3) % 6), i % 2 ? P.mlkLaneDark : P.mlkLaneEdge)
  }
}

/**
 * A plot's ground. Variants 0–2 are plain and carry the ground; 3–5 are rare (see TILE_WEIGHTS in
 * the village's tiles) and each holds something the day has left there.
 */
export function drawGround(variant, tone) {
  const t = toneOf(tone)
  const pc = new PixelCanvas(T, T)
  const rand = mulberry32(variant * 149 + t * 6151 + SEED.ground)
  texture(pc, rand, t)
  if (variant >= 3) find(pc, rand, t, variant)
  return pc
}

/**
 * The donation table, where the village has its flower bed: dark boards running across, a cloth
 * square laid at every spot a gift stands on. The squares are on the village's grid, 8 px apart:
 * variant 0 is the patch's top row, variant 1 every row below it, which carries the grid on from
 * the row above (see the village's `bed` tile). Its boards are its own, not the plot's ground, so a
 * gift reads against it whatever the plot is laid in.
 */
export function drawBed(variant) {
  const pc = new PixelCanvas(T, T)
  pc.rect(0, 0, T, T, P.mlkTable)
  for (let y = 0; y < T; y++) {
    if (y % 4 === 3) pc.hline(0, T - 1, y, P.mlkTableDark)
    else if (y % 4 === 0) for (let x = 0; x < T; x++) if ((x * 5 + y) % 7) pc.px(x, y, P.mlkTableLight)
  }
  for (const y0 of variant ? [-4, 4] : [4]) {
    for (const x0 of [0, 8]) {
      pc.hline(x0 + 2, x0 + 6, y0 + 6, P.mlkTableDeep)
      pc.hline(x0 + 3, x0 + 5, y0 + 5, P.mlkTableDark)
    }
  }
  if (!variant) {
    // The top row is the table's edge, a runner of cream along it.
    pc.hline(0, T - 1, 1, P.mlkPaint[7])
    pc.hline(0, T - 1, 0, P.mlkTableDeep)
  }
  return pc
}

// ---------- the path across a plot ----------

/** Where the path runs across its tile: 8 px wide, down the middle, so arms meet their neighbours'. */
const LO = 4
const HI = 11

/**
 * A path shovelled across the plot: grey slush 8 px wide down the middle of the tile, an arm out of
 * each linked side to its edge, and a bank of the ground's own colours either side.
 */
export function drawTrail(variant, links, tone) {
  const t = toneOf(tone)
  const g = P.mlkGround[t]
  const pc = new PixelCanvas(T, T)
  const rand = mulberry32(variant * 149 + links * 19 + t * 6151 + SEED.trail)
  texture(pc, rand, t)
  const N = links & 1
  const E = links & 2
  const S = links & 4
  const W = links & 8
  const down = N || S
  const across = E || W || !down
  const slush = (x0, y0, x1, y1) => {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const n = (x * 7 + y * 13 + variant * 3) % 11
        pc.px(x, y, n === 0 ? P.mlkLaneDark : n === 5 ? P.mlkLaneLight : P.mlkLane)
      }
    }
  }
  const dy0 = N ? 0 : LO
  const dy1 = S ? T - 1 : HI
  const ax0 = W ? 0 : LO
  const ax1 = E ? T - 1 : HI
  if (down) slush(LO, dy0, HI, dy1)
  if (across) slush(ax0, LO, ax1, HI)
  const bank = (x, y) => {
    if ((x * 3 + y * 5) % 4 === 0) pc.px(x, y, g[2])
  }
  if (down) for (let y = dy0; y <= dy1; y++) {
    bank(LO, y)
    bank(HI, y)
  }
  if (across) for (let x = ax0; x <= ax1; x++) {
    bank(x, LO)
    bank(x, HI)
  }
  // Something on the path, by variant.
  if (variant === 1) pc.hline(6, 8, 9, P.mlkLaneEdge)
  else if (variant === 2) fleck(pc, 7, 7, 2)
  else if (variant === 3) {
    pc.px(6, 8, P.mlkSnow)
    pc.px(9, 6, P.mlkSnow)
  }
  return pc
}

// ---------- the lane round a plot ----------

/**
 * The street round a plot: grey slush and grit, the stones on a scatter rather than a grid so the
 * lane reads as one surface running on. Variants 0–2 are plain; 3 has a puddle of meltwater in it,
 * 4 a ridge of ploughed snow, 5 the flecks of paint that came off somebody's boots.
 */
export function drawRoad(variant) {
  const pc = new PixelCanvas(T, T)
  const rand = mulberry32(variant * 149 + SEED.road)
  pc.rect(0, 0, T, T, P.mlkLane)
  scatter(rand, 22, (x, y) => pc.px(x, y, P.mlkLaneDark))
  scatter(rand, 16, (x, y) => pc.px(x, y, P.mlkLaneLight))
  scatter(rand, 5, (x, y) => pc.px(x, y, P.mlkSnowShade))
  if (variant === 3) {
    pc.ellipse(8, 8, 5.5, 2.5, P.water)
    pc.ellipse(7, 7.5, 3.5, 1.2, P.waterLight)
    pc.hline(4, 12, 11, P.mlkLaneEdge)
  } else if (variant === 4) {
    for (let x = 1; x < 15; x++) {
      const y = 10 + Math.round(Math.sin(x * 0.8))
      pc.px(x, y, P.mlkSnow)
      pc.px(x, y + 1, P.mlkSnowShade)
    }
  } else if (variant === 5) {
    for (let i = 0; i < 6; i++) fleck(pc, Math.floor(rand() * 14), Math.floor(rand() * 14), i)
  }
  return pc
}

// ---------- fences ----------

/** A timber post down a column, from y0 to y1, snow on its top. */
function post(pc, x, y0, y1) {
  pc.vline(x, y0, y1, P.barnTimber)
  pc.vline(x + 1, y0, y1, P.barnTimberDark)
  pc.px(x, y0, P.mlkSnow)
  pc.px(x + 1, y0, P.mlkSnowShade)
}

const muralOf = (i) => P.mlkMural[((i % P.mlkMural.length) + P.mlkMural.length) % P.mlkMural.length]

/**
 * Each style draws a run across the tile (x from a to b, at the fence's height), a run down it
 * (y from a to b), and the post that stands at a corner or the end of a run.
 */
const FENCE_DRAW = {
  // Hoarding boards painted with the mural: sky over hills, a band of colour along the foot, a
  // batten every fifth column and snow along the top.
  muralboards: {
    across(pc, a, b) {
      for (let x = a; x <= b; x++) {
        const u = x % 5
        pc.px(x, 3, P.mlkSnow)
        pc.vline(x, 4, 6, P.mlkMural[3])
        pc.vline(x, 7, 8, P.mlkMural[1])
        pc.vline(x, 9, 11, P.mlkMural[2])
        pc.px(x, 12, muralOf(Math.floor(x / 5)))
        pc.px(x, 13, P.barnTimberDark)
        if (u === 0) pc.vline(x, 4, 13, P.barnTimberDark)
        if (u === 2 || u === 3) pc.px(x, 8 + (u === 2 ? 0 : 1), P.mlkMural[0])
        if (u === 0 || u === 4) pc.vline(x, 14, 15, P.barnTimber)
      }
    },
    down(pc, a, b) {
      for (let y = a; y <= b; y++) {
        pc.px(5, y, P.mlkSnow)
        pc.hline(6, 9, y, muralOf(Math.floor(y / 5)))
        pc.px(10, y, P.barnTimberDark)
        if (y % 5 === 0) pc.hline(5, 10, y, P.barnTimberDark)
      }
    },
    post(pc) {
      pc.rect(5, 3, 6, 13, P.barnTimber)
      pc.vline(5, 3, 15, P.barnTimberLight)
      pc.vline(10, 3, 15, P.barnTimberDark)
      pc.hline(5, 10, 3, P.mlkSnow)
      pc.rect(6, 6, 4, 3, P.mlkMural[1])
      pc.rect(6, 9, 4, 2, P.mlkMural[2])
      return pc
    },
  },
  // Placards on stakes: a stake every fifth column, a painted card on each in a band of colour with
  // a line of lettering that says nothing in particular, a rope along their feet.
  placards: {
    across(pc, a, b) {
      pc.hline(a, b, 12, P.hayDark)
      for (let x = a; x <= b; x++) {
        const u = x % 5
        if (u === 0) continue
        pc.vline(x, 3, 7, muralOf(Math.floor(x / 5) * 2 + 1))
        pc.px(x, 3, P.mlkSnow)
        if (u !== 2) pc.px(x, 5, P.mlkPaint[7])
        if (u === 2) post(pc, x, 8, 15)
      }
    },
    down(pc, a, b) {
      pc.vline(7, a, b, P.hayDark)
      for (let y = a; y <= b; y++) if (y % 5 === 0) {
        pc.hline(5, 10, y, muralOf(y / 5))
        pc.px(7, y, P.barnTimberDark)
      }
    },
    post(pc) {
      post(pc, 7, 6, 15)
      pc.rect(4, 2, 8, 5, P.mlkMural[0])
      pc.hline(4, 11, 2, P.mlkSnow)
      pc.hline(5, 10, 4, P.mlkPaint[7])
      return pc
    },
  },
  // Iron railings: a rail top and bottom, a bar every third column with a spear point, snow along the top rail.
  railing: {
    across(pc, a, b) {
      pc.hline(a, b, 5, P.mlkSnow)
      pc.hline(a, b, 6, P.mlkIronLight)
      pc.hline(a, b, 7, P.mlkIron)
      pc.hline(a, b, 13, P.mlkIron)
      for (let x = a; x <= b; x++) {
        if (x % 3 === 0) {
          pc.vline(x, 8, 15, P.mlkIron)
          pc.px(x, 4, P.mlkIron)
        } else if (x % 3 === 1) pc.px(x, 14, P.mlkSnowShade)
      }
    },
    down(pc, a, b) {
      pc.vline(6, a, b, P.mlkSnow)
      pc.vline(7, a, b, P.mlkIronLight)
      pc.vline(8, a, b, P.mlkIron)
      for (let y = a; y <= b; y++) if (y % 3 === 0) pc.hline(5, 9, y, P.mlkIron)
    },
    post(pc) {
      pc.rect(6, 3, 4, 13, P.mlkIron)
      pc.vline(6, 3, 15, P.mlkIronLight)
      pc.hline(5, 10, 3, P.mlkIron)
      pc.hline(6, 9, 2, P.mlkSnow)
      pc.px(7, 1, P.mlkIron)
      return pc
    },
  },
  // Boxes of donations stacked two high, laid like bricks, each five wide, so they meet edge to edge.
  boxes: {
    across(pc, a, b) {
      for (let row = 0; row < 2; row++) {
        const y = 5 + row * 5
        for (let x = a; x <= b; x++) {
          const u = (x + row * 2) % 5
          pc.px(x, y, u === 0 ? P.mlkCardDark : P.mlkCardLight)
          for (let k = 1; k <= 3; k++) pc.px(x, y + k, u === 0 ? P.mlkCardDark : P.mlkCard)
          pc.px(x, y + 4, P.mlkCardDark)
          // The tape down every box's middle, and a can poking out of the top row.
          if (u === 2) pc.px(x, y + 1, P.mlkCardLight)
          if (row === 0 && u === 3) pc.px(x, y - 1, muralOf(Math.floor(x / 5)))
        }
      }
      for (let x = a; x <= b; x++) if (x % 5 === 1) pc.px(x, 4, P.mlkSnow)
    },
    down(pc, a, b) {
      for (let y = a; y <= b; y++) {
        const u = y % 5
        pc.px(5, y, P.mlkCardLight)
        for (let x = 6; x <= 8; x++) pc.px(x, y, u === 0 ? P.mlkCardDark : P.mlkCard)
        pc.px(9, y, P.mlkCardDark)
        if (u === 2) pc.px(7, y, P.mlkCardLight)
      }
    },
    post(pc) {
      pc.rect(5, 4, 6, 11, P.mlkCard)
      pc.hline(5, 10, 4, P.mlkCardLight)
      pc.hline(5, 10, 14, P.mlkCardDark)
      pc.vline(10, 4, 14, P.mlkCardDark)
      pc.hline(5, 10, 9, P.mlkCardDark)
      pc.hline(5, 10, 3, P.mlkSnow)
      return pc
    },
  },
}
const STYLES = ['muralboards', 'placards', 'railing', 'boxes']

/**
 * A plot's fence, one tile of it. A run reaches the edge of the tile on a linked side and stops in
 * the middle otherwise, so it ends in a post at a gap and turns a proper corner.
 */
export function drawFence(style, mask) {
  const pc = new PixelCanvas(T, T)
  const f = FENCE_DRAW[STYLES[style]] || FENCE_DRAW.railing
  const across = mask & (2 | 8)
  const down = mask & (1 | 4)
  if (across) f.across(pc, mask & 8 ? 0 : 7, mask & 2 ? T - 1 : 8)
  if (down) f.down(pc, mask & 1 ? 0 : 7, mask & 4 ? T - 1 : 8)
  const straight = mask === (2 | 8) || mask === (1 | 4)
  if (!straight) f.post(pc)
  return pc
}

/**
 * What gathers at a fence's foot: snow drifted against it, a fleck of paint. `mask` as the fence's
 * (1 N, 2 E, 4 S, 8 W). The drift is drawn in the ground's own colours, so the patches tint it
 * along with the ground round it.
 */
export function drawVerge(mask, tone) {
  const pc = new PixelCanvas(T, T)
  const [base, dark, light] = groundOf(tone)
  const rand = mulberry32(mask * 883 + toneOf(tone) * 149 + 59)
  const drift = (x, y) => {
    pc.hline(x - 1, x + 1, y, light)
    pc.px(x, y - 1, light)
    pc.px(x + 2, y, dark)
  }
  const across = mask & (2 | 8)
  const down = mask & (1 | 4)
  if (across) {
    const x0 = mask & 8 ? 1 : 5
    const x1 = mask & 2 ? T - 3 : 10
    for (let x = x0; x <= x1; x += 3) {
      const r = rand()
      if (r < 0.6) drift(x, 15)
      else if (r < 0.75) fleck(pc, x, 14, x)
    }
    for (let x = x0; x <= x1; x++) if (rand() < 0.2) pc.px(x, 15, base)
    drift(x0 + 1, 15)
  }
  if (down) {
    const left = !(mask & 8)
    const right = !(mask & 2)
    for (let y = mask & 1 ? 3 : 6; y <= (mask & 4 ? 14 : 10); y += 3) {
      if (left && rand() < 0.5) drift(3, y)
      if (right && rand() < 0.5) drift(12, y)
    }
    if (right) drift(12, mask & 4 ? 14 : 10)
    else if (left) drift(3, mask & 4 ? 14 : 10)
  }
  if (!across && !down) {
    drift(4, 15)
    fleck(pc, 9, 14, 2)
  }
  return pc
}

/**
 * The plot's ground spilling over the edge of the lane: snow and grit creeping out onto it.
 * Variant `side * 2 + k`, as the village's grass fringe: side 0 top, 1 right, 2 bottom, 3 left of
 * the lane's tile, k one of two scatters, and 8 more leaves the mouth of a path open.
 */
export function drawFringe(variant, tone) {
  const pc = new PixelCanvas(T, T)
  const [base, dark, light] = groundOf(tone)
  const mouth = variant >= 8
  const side = (variant & 7) >> 1
  const rand = mulberry32(variant * 661 + toneOf(tone) * 79 + 71)
  const set = (i, d, c) => {
    if (side === 0) pc.px(i, d, c)
    else if (side === 1) pc.px(T - 1 - d, i, c)
    else if (side === 2) pc.px(i, T - 1 - d, c)
    else pc.px(d, i, c)
  }
  const open = (i) => mouth && i >= 4 && i <= 11
  let n = 0
  for (let i = 0; i < T; i++) {
    const r = rand()
    if (r < 0.3 || open(i)) continue
    set(i, 0, r < 0.7 ? base : dark)
    if (r > 0.8) set(i, 1, r > 0.9 ? light : base)
    n++
  }
  for (let s = 0; s < 3; s++) {
    const i = Math.floor(rand() * T)
    if (open(i) || rand() < 0.3) continue
    set(i, 2 + Math.floor(rand() * 2), dark)
    n++
  }
  if (!n) set(0, 0, base)
  return pc
}

// ---------- what lies about ----------

/** A shadow on the ground under whatever has been drawn, where it meets the ground. */
function dropShadow(pc) {
  const under = []
  for (let y = 1; y < T; y++) for (let x = 0; x < T; x++) if (!pc.opaque(x, y) && pc.opaque(x, y - 1)) under.push(x, y)
  for (let i = 0; i < under.length; i += 2) pc.px(under[i], under[i + 1], P.shadow)
  return pc
}

/** Things that lie about on a plot: `deco.<kind>.<variant>`, over the ground of `tone`. */
export function drawCover(kind, variant, tone) {
  const pc = new PixelCanvas(T, T)
  if (kind === 'snowpile') {
    // A heap of shovelled snow, a shovel stuck in the bigger one.
    pc.ellipse(8.5, 11, variant ? 5.5 : 4, 3, P.mlkSnowShade)
    pc.ellipse(8, 10, variant ? 4.5 : 3, 2.2, P.mlkSnow)
    if (variant) {
      pc.vline(11, 3, 9, P.barnTimber)
      pc.rect(10, 9, 3, 2, P.mlkTin)
    }
    return dropShadow(pc)
  }
  if (kind === 'footprints') {
    // Boot prints crossing the plot, two by two.
    const n = variant ? 4 : 3
    for (let i = 0; i < n; i++) {
      const x = 3 + i * 3
      const y = 12 - i * 3 + (i % 2)
      pc.rect(x, y, 2, 2, P.mlkSnowDeep)
      pc.px(x, y - 1, P.mlkSnowShade)
    }
    return pc
  }
  if (kind === 'paintdrops') {
    // Paint spilled where the mural's pots stood: a drip or two in a couple of colours.
    for (let i = 0; i < (variant ? 6 : 4); i++) fleck(pc, 2 + ((i * 5) % 11), 3 + ((i * 7) % 10), i + variant)
    return pc
  }
  if (kind === 'salt') {
    // Grit spread on the ice: grey and white grains.
    for (let i = 0; i < (variant ? 10 : 6); i++) pc.px(1 + ((i * 5) % 13), 2 + ((i * 7) % 12), i % 2 ? P.mlkLaneDark : P.white)
    return pc
  }
  if (kind === 'flyer') {
    // A flyer for the day, dropped: a sheet with a band of colour and two lines of type.
    pc.rect(4, 5, 7, 8, P.paper)
    pc.hline(4, 10, 5, variant ? P.mlkMural[3] : P.mlkMural[0])
    pc.hline(4, 10, 6, variant ? P.mlkMural[3] : P.mlkMural[0])
    pc.hline(5, 9, 8, P.mlkLaneDark)
    pc.hline(5, 8, 10, P.mlkLaneDark)
    return dropShadow(pc)
  }
  // mitten: one mitten dropped in the snow, its cuff ribbed.
  pc.rect(5, 6, 5, 6, P.mlkMural[5])
  pc.rect(10, 8, 2, 3, P.mlkMural[5])
  pc.hline(5, 9, 6, P.mlkPaint[7])
  pc.hline(5, 9, 12, P.mlkPaint[7])
  pc.hline(5, 9, 13, P.mlkPaint[7])
  return dropShadow(pc)
}

/**
 * Where things lie: slow noise, a step every few tiles, so they gather in drifts rather than
 * peppering the ground, and only some tiles in a drift, so a drift thins out raggedly.
 */
const DRIFT_SCALE = 1 / 4.5
const LOOSE_DRIFT = 0.62
const LOOSE_FILL = 0.3
const WORK_DRIFT = 0.68
/** How much of a working drift holds anything, by ground. */
const WORK_FILL = [0.3, 0.2, 0.22, 0.2]
/** What gathers in a drift, by ground: boot prints in the snow, heaps on the grass, paint on the pavers, flyers in the garden. */
const WORK = ['footprints', 'snowpile', 'paintdrops', 'flyer']
/** And what lies loose everywhere between the drifts. */
const LOOSE = ['footprints', 'salt', 'salt', 'footprints']
/** The odd thing, anywhere, by ground. */
const ODDS = [
  ['mitten', 'snowpile', 'flyer', 'paintdrops'],
  ['mitten', 'flyer', 'footprints', 'paintdrops'],
  ['mitten', 'flyer', 'snowpile', 'salt'],
  ['mitten', 'snowpile', 'paintdrops', 'salt'],
]
const ODD_SHARE = 0.03

/** What lies on the plot ground tile (tx, ty), if anything: `{ kind, variant }`, or null. */
export function mlkCover(tx, ty, tone) {
  const t = toneOf(tone)
  const h = lattice(tx, ty, 811)
  const v = lattice(tx, ty, 812)
  const x = tx * DRIFT_SCALE
  const y = ty * DRIFT_SCALE
  if (fbm(x, y, 757) > WORK_DRIFT) {
    const kind = WORK[t]
    if (h < WORK_FILL[t]) return { kind, variant: Math.floor(v * COVER_VARIANTS[kind]) }
  } else if (fbm(x, y, 751) > LOOSE_DRIFT) {
    const kind = LOOSE[t]
    if (h < LOOSE_FILL) return { kind, variant: v < 0.55 ? 0 : 1 }
  }
  if (h > 1 - ODD_SHARE) {
    const list = ODDS[t]
    const kind = list[Math.floor(v * list.length)]
    return { kind, variant: Math.floor(lattice(tx, ty, 813) * COVER_VARIANTS[kind]) }
  }
  return null
}

/** The ground's plain colours, each paired with its sunny partner and its thick one. */
export function patches(tone) {
  const t = toneOf(tone)
  return [P.mlkGround[t], P.mlkGroundSunny[t], P.mlkGroundLush[t]]
}
