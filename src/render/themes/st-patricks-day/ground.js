// St Patrick's Day ground, ways and fences: a shamrock field, a green meadow, limestone flags or
// heather inside each plot, a limestone street round it, a trodden path across it, and fences of
// dry stone, tricolour bunting, hawthorn hedge and green iron railings.
//
// Contract (see ThemePack in ../index.js and the village's src/render/sprites/tiles.js):
// - `tone` is a plot's yard, an index into THEMES['st-patricks-day'].dims.yard (shamrock, meadow,
//   flagstone, heath).
// - Ground, trail and road tiles are 16×16 and fully opaque; each variant is its own picture.
// - A fence's `style` indexes THEMES['st-patricks-day'].dims.fence; `mask` which sides carry on
//   (1 N, 2 E, 4 S, 8 W). A straight run meets the next tile's edge to edge, so nothing a run draws
//   may differ in shape between its first column and its last. Every pattern below therefore has
//   a period that divides 15 — 3 or 5 — which is the only way column 0 and column 15 agree.
// - `patches(tone)` is [plain, sunny, lush]: the ground's plain colours, and what each becomes
//   where it has dried out and where it grows lush. Only pixels exactly a plain colour change.
// - `patrickCover` is pure: the same tile always has the same thing lying on it, or nothing.
import { PALETTE as P } from '../../sprites/palette.js'
import { PixelCanvas } from '../../sprites/pixel.js'
import { mulberry32 } from '../../../sim/rng.js'
import { fbm, lattice } from '../../../sim/noise.js'

const T = 16
const SHAMROCK = 0
const MEADOW = 1
const FLAGSTONE = 2

const toneOf = (tone) => (tone || 0) % P.patrickGround.length
/** A ground's colours: base, shade, light, deepest. All four are its plain colours. */
const groundOf = (tone) => P.patrickGround[toneOf(tone)]
/** What gets dropped on everything: a shamrock leaf, a scrap of green, white or orange ribbon. */
const FALL = [P.shamrockLight, P.patrickTricolour[0], P.patrickTricolour[1], P.patrickTricolour[2]]

/** How many looks each thing lying about has; drawn as `deco.<kind>.<variant>`. */
export const COVER_VARIANTS = { shamrocks: 2, streamer: 2, turfs: 2, daffodils: 2, whistle: 1 }
/** The lip drawn where the lane meets anything else: the kerb of its limestone. */
export const ROAD_EDGE = P.patrickLaneEdge
/** What the shamrock bed is edged in: the stones that hold its peat in. */
export const BED_EDGE = P.fieldstoneDark

// ---------- the ground ----------

/** Seeds per kind of tile, so a path and a ground of the same variant don't share a scatter. */
const SEED = { ground: 171, trail: 172, road: 173 }

function scatter(rand, n, draw) {
  for (let i = 0; i < n; i++) draw(Math.floor(rand() * T), Math.floor(rand() * T))
}

/** A tuft of grass: three blades. */
function tuft(pc, x, y, c, dark) {
  pc.px(x, y, dark)
  pc.px(x + 1, y - 1, c)
  pc.px(x + 1, y, dark)
  pc.px(x + 2, y, c)
}

/** A shamrock leaf on the ground: three pixels round a darker middle. */
function trefoil(pc, x, y, c, dark) {
  pc.px(x, y - 1, c)
  pc.px(x - 1, y, c)
  pc.px(x + 1, y, c)
  pc.px(x, y, dark)
}

/** One bit of what the day leaves about: two pixels, in whichever colour. */
function fallen(pc, x, y, i) {
  const c = FALL[i % FALL.length]
  pc.px(x, y, c)
  pc.px(x + 1, y + (i & 1), c)
}

/** The ground itself, before anything is found in it. */
function texture(pc, rand, t) {
  const [base, dark, light, deep] = P.patrickGround[t]
  pc.rect(0, 0, T, T, base)
  if (t === SHAMROCK) {
    // A field thick with shamrock: three-leaved clusters all over, a few in shadow.
    scatter(rand, 8, (x, y) => pc.px(x, y, deep))
    scatter(rand, 7, (x, y) => trefoil(pc, x, y, light, dark))
    scatter(rand, 3, (x, y) => trefoil(pc, x, y, dark, deep))
  } else if (t === MEADOW) {
    // A meadow of long grass, grazed in places, the odd tuft standing.
    scatter(rand, 16, (x, y) => pc.px(x, y, dark))
    scatter(rand, 8, (x, y) => tuft(pc, x, y, light, dark))
    scatter(rand, 5, (x, y) => pc.px(x, y, deep))
    scatter(rand, 2, (x, y) => fallen(pc, x, y, x + y))
  } else if (t === FLAGSTONE) {
    // Limestone flags, laid in rows of long slabs, the joints dark and the edges pale.
    for (let y = 0; y < T; y++) {
      const row = y >> 2
      for (let x = 0; x < T; x++) {
        const u = (x + row * 5) % 8
        if (y % 4 === 3 || u === 7) pc.px(x, y, deep)
        else if (y % 4 === 0 || u === 0) pc.px(x, y, light)
      }
    }
    scatter(rand, 8, (x, y) => pc.px(x, y, dark))
    scatter(rand, 2, (x, y) => fallen(pc, x, y, x + y))
  } else {
    // Heather on the hill: low purple-brown scrub with a flush of bloom, bare peat between.
    scatter(rand, 20, (x, y) => pc.px(x, y, dark))
    scatter(rand, 10, (x, y) => {
      pc.px(x, y, light)
      pc.px(x + 1, y, light)
    })
    scatter(rand, 8, (x, y) => pc.px(x, y, deep))
  }
}

/** What a rare tile has in it: variants 3, 4 and 5 of each ground. */
function find(pc, rand, t, variant) {
  const [, dark] = P.patrickGround[t]
  const x = 4 + Math.floor(rand() * 6)
  const y = 4 + Math.floor(rand() * 6)
  const k = variant - 3
  if (k === 0) {
    // A four-leaved clover, the lucky find, among the three-leaved.
    pc.px(x, y, P.shamrockDark)
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) pc.px(x + dx, y + dy, P.shamrockLight)
    trefoil(pc, x + 4, y + 2, P.shamrock, dark)
  } else if (k === 1) {
    // A few daffodils come up early: yellow trumpets on green stalks.
    for (const dx of [0, 3]) {
      pc.vline(x + dx, y, y + 3, P.shamrockDark)
      pc.px(x + dx, y - 1, P.patrickGold)
      pc.px(x + dx - 1, y - 1, P.patrickGoldLight)
      pc.px(x + dx + 1, y - 1, P.patrickGoldLight)
    }
  } else {
    // A grey stone half sunk in the ground, lichen on it.
    pc.ellipse(x, y, 3.5, 2.2, P.fieldstone)
    pc.hline(x - 2, x + 1, y - 1, P.fieldstoneLight)
    pc.hline(x - 3, x + 3, y + 2, P.fieldstoneDark)
    pc.px(x + 1, y, P.patrickGoldDark)
  }
}

/**
 * A plot's ground. Variants 0–2 are plain and carry the ground; 3–5 are rare (see TILE_WEIGHTS in
 * the village's tiles) and each holds something the day has left there.
 */
export function drawGround(variant, tone) {
  const t = toneOf(tone)
  const pc = new PixelCanvas(T, T)
  const rand = mulberry32(variant * 157 + t * 6197 + SEED.ground)
  texture(pc, rand, t)
  if (variant >= 3) find(pc, rand, t, variant)
  return pc
}

/**
 * The shamrock bed, where the village has its flower bed: dark peat raked into rows, a tuft of
 * shamrock for every spot a keepsake lies on. The tufts are on the village's grid, 8 px apart:
 * variant 0 is the patch's top row, variant 1 every row below it, which carries the grid on from
 * the row above (see the village's `bed` tile). Its peat is its own, not the plot's ground, so a
 * keepsake reads against it whatever the plot is laid in.
 */
export function drawBed(variant) {
  const pc = new PixelCanvas(T, T)
  pc.rect(0, 0, T, T, P.patrickPeat)
  for (let y = 0; y < T; y++) {
    for (let x = 0; x < T; x++) {
      const s = y % 4
      if (s === 1) pc.px(x, y, (x * 5 + y) % 7 ? P.patrickPeatLight : P.patrickPeat)
      else if (s === 3) pc.px(x, y, P.patrickPeatDark)
    }
  }
  for (const y0 of variant ? [-4, 4] : [4]) {
    for (const x0 of [0, 8]) {
      pc.hline(x0 + 3, x0 + 5, y0 + 6, P.patrickPeatDeep)
      trefoil(pc, x0 + 1, y0 + 6, P.shamrock, P.shamrockDark)
      pc.px(x0 + 6, y0 + 5, P.shamrockLight)
    }
  }
  if (!variant) {
    // The top row is where the bed starts: a line of whitewashed stones along it.
    for (let x = 0; x < T; x += 3) {
      pc.hline(x, x + 1, 1, P.patrickWhitewash)
      pc.px(x + 1, 2, P.patrickWhitewashDark)
    }
  }
  return pc
}

// ---------- the path across a plot ----------

/** Where the path runs across its tile: 8 px wide, down the middle, so arms meet their neighbours'. */
const LO = 4
const HI = 11

/**
 * A path trodden across the plot: packed earth 8 px wide down the middle of the tile, an arm out
 * of each linked side to its edge, and the ground's own edge ragged either side.
 */
export function drawTrail(variant, links, tone) {
  const t = toneOf(tone)
  const g = P.patrickGround[t]
  const pc = new PixelCanvas(T, T)
  const rand = mulberry32(variant * 157 + links * 19 + t * 6197 + SEED.trail)
  texture(pc, rand, t)
  const N = links & 1
  const E = links & 2
  const S = links & 4
  const W = links & 8
  const down = N || S
  const across = E || W || !down
  const earth = (x0, y0, x1, y1) => {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const n = (x * 7 + y * 13 + variant * 3) % 11
        pc.px(x, y, n === 0 ? P.patrickLaneDark : n === 5 ? P.patrickLaneLight : P.patrickLane)
      }
    }
  }
  const dy0 = N ? 0 : LO
  const dy1 = S ? T - 1 : HI
  const ax0 = W ? 0 : LO
  const ax1 = E ? T - 1 : HI
  if (down) earth(LO, dy0, HI, dy1)
  if (across) earth(ax0, LO, ax1, HI)
  const ragged = (x, y) => {
    if ((x * 3 + y * 5) % 4 === 0) pc.px(x, y, g[1])
  }
  if (down) for (let y = dy0; y <= dy1; y++) {
    ragged(LO, y)
    ragged(HI, y)
  }
  if (across) for (let x = ax0; x <= ax1; x++) {
    ragged(x, LO)
    ragged(x, HI)
  }
  // Something on the path, by variant.
  if (variant === 1) pc.px(7, 9, P.shamrockLight)
  else if (variant === 2) fallen(pc, 7, 7, 1)
  else if (variant === 3) {
    pc.px(6, 8, P.patrickLaneEdge)
    pc.px(7, 9, P.patrickLaneEdge)
  }
  return pc
}

// ---------- the lane round a plot ----------

/**
 * The street round a plot: pale limestone setts in a grey binding, on a scatter rather than a grid
 * so the lane reads as one surface running on. Variants 0–2 are plain; 3 has a puddle in it (it is
 * March), 4 the parade's streamers blown across it, 5 a scatter of shamrock leaves.
 */
export function drawRoad(variant) {
  const pc = new PixelCanvas(T, T)
  const rand = mulberry32(variant * 157 + SEED.road)
  pc.rect(0, 0, T, T, P.patrickLane)
  scatter(rand, 22, (x, y) => pc.px(x, y, P.patrickLaneDark))
  scatter(rand, 16, (x, y) => pc.px(x, y, P.patrickLaneLight))
  for (let i = 0; i < 5; i++) {
    const x = Math.floor(rand() * 15)
    const y = Math.floor(rand() * 15)
    pc.px(x, y, P.fieldstoneLight)
    pc.px(x, y + 1, P.patrickLaneEdge)
    pc.px(x + 1, y, P.fieldstone)
  }
  if (variant === 3) {
    pc.ellipse(8, 8, 5.5, 2.5, P.water)
    pc.ellipse(7, 7.5, 3.5, 1.2, P.waterLight)
    pc.hline(4, 12, 11, P.patrickLaneEdge)
  } else if (variant === 4) {
    for (let i = 0; i < 3; i++) {
      const x = Math.floor(rand() * 10)
      const y = 2 + Math.floor(rand() * 12)
      pc.line(x, y, x + 4, y - 2, P.patrickTricolour[i])
    }
  } else if (variant === 5) {
    for (let i = 0; i < 5; i++) trefoil(pc, 1 + Math.floor(rand() * 13), 1 + Math.floor(rand() * 13), P.shamrockLight, P.shamrock)
  }
  return pc
}

// ---------- fences ----------

/** A stone in a dry-stone wall, (x, y) its top-left, w by h. */
function stone(pc, x, y, w, h) {
  pc.rect(x, y, w, h, P.fieldstone)
  pc.hline(x, x + w - 1, y, P.fieldstoneLight)
  pc.hline(x, x + w - 1, y + h - 1, P.fieldstoneDark)
}

/**
 * Each style draws a run across the tile (x from a to b, at the fence's height), a run down it
 * (y from a to b), and the post that stands at a corner or the end of a run.
 */
const FENCE_DRAW = {
  // A dry-stone wall: grey stones without mortar, three courses, joints staggered every fifth column.
  drystone: {
    across(pc, a, b) {
      for (let x = a; x <= b; x++) {
        for (let row = 0; row < 3; row++) {
          const y = 6 + row * 3
          const u = (x + row * 2) % 5
          pc.px(x, y, u === 0 ? P.fieldstoneDark : P.fieldstoneLight)
          pc.px(x, y + 1, u === 0 ? P.fieldstoneDark : P.fieldstone)
          pc.px(x, y + 2, P.fieldstoneDark)
        }
        // Capstones set on edge along the top.
        pc.px(x, 5, x % 5 === 2 ? P.fieldstoneDark : P.fieldstone)
        pc.px(x, 4, x % 5 === 2 ? P.fieldstone : P.fieldstoneLight)
      }
    },
    down(pc, a, b) {
      for (let y = a; y <= b; y++) {
        const u = y % 5
        for (let x = 5; x <= 10; x++) pc.px(x, y, u === 0 || x === 10 ? P.fieldstoneDark : x === 5 ? P.fieldstoneLight : P.fieldstone)
      }
    },
    post(pc) {
      stone(pc, 4, 4, 8, 4)
      stone(pc, 5, 8, 6, 4)
      stone(pc, 4, 12, 8, 4)
      return pc
    },
  },
  // Bunting: two rails on stakes with pennants of green, white and orange along the top one.
  bunting: {
    across(pc, a, b) {
      for (const y of [7, 11]) {
        pc.hline(a, b, y, P.barnTimberLight)
        pc.hline(a, b, y + 1, P.barnTimber)
        pc.hline(a, b, y + 2, P.barnTimberDark)
      }
      for (let x = a; x <= b; x++) {
        if (x % 5 === 0) {
          pc.vline(x, 4, 15, P.barnTimberDark)
          pc.vline(x + 1, 5, 15, P.barnTimber)
          pc.px(x, 4, P.barnTimberLight)
        }
        if (x % 5 === 2 || x % 5 === 3) {
          const c = P.patrickTricolour[Math.floor(x / 5) % 3]
          pc.vline(x, 3, 6, c)
          if (x % 5 === 3) pc.px(x, 3, P.barnTimberDark)
        }
      }
    },
    down(pc, a, b) {
      pc.vline(6, a, b, P.barnTimberLight)
      pc.vline(7, a, b, P.barnTimber)
      pc.vline(8, a, b, P.barnTimberDark)
      for (let y = a; y <= b; y++) if (y % 5 === 0) pc.hline(5, 9, y, P.patrickTricolour[(y / 5) % 3])
    },
    post(pc) {
      pc.rect(6, 3, 4, 13, P.barnTimber)
      pc.vline(6, 3, 15, P.barnTimberLight)
      pc.vline(9, 3, 15, P.barnTimberDark)
      pc.hline(6, 9, 3, P.barnTimberLight)
      for (let i = 0; i < 3; i++) pc.vline(10 + i, 4, 7, P.patrickTricolour[i])
      return pc
    },
  },
  // A hawthorn hedge, clipped: dark leaves with lighter tips, shamrock at its foot (period five).
  hedge: {
    across(pc, a, b) {
      for (let x = a; x <= b; x++) {
        const u = x % 5
        for (let y = 4; y <= 13; y++) pc.px(x, y, (x * 3 + y * 2) % 5 === 0 ? P.shamrockDark : P.leafDark)
        pc.px(x, 3, u === 1 || u === 3 ? P.leaf : P.leafDark)
        pc.px(x, 4, P.leaf)
        if (u === 2) pc.px(x, 7, P.white)
        pc.px(x, 14, u === 0 ? P.shamrockLight : P.shamrock)
        pc.px(x, 15, P.shamrockDark)
      }
    },
    down(pc, a, b) {
      for (let y = a; y <= b; y++) {
        for (let x = 4; x <= 11; x++) pc.px(x, y, (x * 3 + y * 2) % 5 === 0 ? P.shamrockDark : P.leafDark)
        pc.px(4, y, P.leaf)
        if (y % 5 === 2) pc.px(7, y, P.white)
      }
    },
    post(pc) {
      pc.ellipse(8, 9, 5, 6, P.leafDark)
      pc.ellipse(7, 7, 3, 3, P.leaf)
      pc.px(9, 10, P.white)
      pc.px(6, 12, P.white)
      return pc
    },
  },
  // Iron railings painted green: a bar every third column, spear tips, two rails across.
  railings: {
    across(pc, a, b) {
      pc.hline(a, b, 5, P.patrickPaint[0])
      pc.hline(a, b, 12, P.patrickPaint[0])
      pc.hline(a, b, 13, P.patrickTricolourDark[0])
      for (let x = a; x <= b; x++) {
        if (x % 3 === 0) {
          pc.vline(x, 3, 15, P.patrickPaint[0])
          pc.px(x, 2, P.patrickGold)
        }
      }
    },
    down(pc, a, b) {
      pc.vline(7, a, b, P.patrickPaint[0])
      pc.vline(8, a, b, P.patrickTricolourDark[0])
      for (let y = a; y <= b; y++) if (y % 3 === 0) pc.hline(5, 10, y, P.patrickPaint[0])
    },
    post(pc) {
      pc.rect(6, 3, 4, 13, P.patrickPaint[0])
      pc.vline(9, 3, 15, P.patrickTricolourDark[0])
      pc.rect(5, 1, 6, 2, P.patrickGold)
      pc.px(7, 0, P.patrickGold)
      return pc
    },
  },
}
const STYLES = ['drystone', 'bunting', 'hedge', 'railings']

/**
 * A plot's fence, one tile of it. A run reaches the edge of the tile on a linked side and stops
 * in the middle otherwise, so it ends in a post at a gap and turns a proper corner.
 */
export function drawFence(style, mask) {
  const pc = new PixelCanvas(T, T)
  const f = FENCE_DRAW[STYLES[style]] || FENCE_DRAW.drystone
  const across = mask & (2 | 8)
  const down = mask & (1 | 4)
  if (across) f.across(pc, mask & 8 ? 0 : 7, mask & 2 ? T - 1 : 8)
  if (down) f.down(pc, mask & 1 ? 0 : 7, mask & 4 ? T - 1 : 8)
  const straight = mask === (2 | 8) || mask === (1 | 4)
  if (!straight) f.post(pc)
  return pc
}

/**
 * What grows at a fence's foot where the grazing doesn't reach: long grass, shamrock, a daffodil.
 * `mask` as the fence's (1 N, 2 E, 4 S, 8 W). The grass is drawn in the ground's own colours, so
 * the patches tint it along with the ground round it.
 */
export function drawVerge(mask, tone) {
  const pc = new PixelCanvas(T, T)
  const [, dark, light, deep] = groundOf(tone)
  const rand = mulberry32(mask * 887 + toneOf(tone) * 157 + 59)
  const long = (x, y) => {
    pc.vline(x, y - 2, y, dark)
    pc.px(x + 1, y - 1, light)
    pc.px(x + 1, y, dark)
    pc.px(x - 1, y, deep)
  }
  const clover = (x, y) => trefoil(pc, x, y, P.shamrockLight, P.shamrock)
  const across = mask & (2 | 8)
  const down = mask & (1 | 4)
  if (across) {
    const x0 = mask & 8 ? 0 : 4
    const x1 = mask & 2 ? T - 3 : 10
    long(x0 + 1 + Math.floor(rand() * 2), 15)
    for (let x = x0 + 3; x <= x1; x += 3) {
      const r = rand()
      if (r < 0.4) long(x, 15)
      else if (r < 0.65) clover(x, 14)
      else if (r < 0.8) fallen(pc, x, 13, x)
    }
    for (let x = x0; x <= x1; x++) if (rand() < 0.2) pc.px(x, 15, light)
  }
  if (down) {
    const left = !(mask & 8)
    const right = !(mask & 2)
    for (let y = mask & 1 ? 3 : 6; y <= (mask & 4 ? 14 : 10); y += 3) {
      if (left && rand() < 0.5) long(2, y)
      if (right && rand() < 0.5) long(12, y)
    }
    if (right) clover(12, mask & 4 ? 14 : 10)
    else if (left) clover(2, mask & 4 ? 14 : 10)
  }
  if (!across && !down) {
    long(3, 15)
    clover(9, 14)
    fallen(pc, 6, 13, 2)
  }
  return pc
}

/**
 * The plot's ground spilling over the edge of the lane. Variant `side * 2 + k`, as the village's
 * grass fringe: side 0 top, 1 right, 2 bottom, 3 left of the lane's tile, k one of two scatters,
 * and 8 more leaves the mouth of a path open.
 */
export function drawFringe(variant, tone) {
  const pc = new PixelCanvas(T, T)
  const [base, dark, light] = groundOf(tone)
  const mouth = variant >= 8
  const side = (variant & 7) >> 1
  const rand = mulberry32(variant * 673 + toneOf(tone) * 83 + 71)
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

/** Flat things that lie about on a plot: `deco.<kind>.<variant>`, over the ground of `tone`. */
export function drawCover(kind, variant, tone) {
  const pc = new PixelCanvas(T, T)
  if (kind === 'shamrocks') {
    // A clump of shamrock, thicker than the field round it.
    const spots = variant ? [[4, 6], [8, 5], [11, 8], [6, 10], [10, 12]] : [[5, 7], [9, 8], [7, 11]]
    for (const [x, y] of spots) {
      trefoil(pc, x, y, P.shamrockLight, P.shamrockDark)
      pc.px(x, y + 1, P.shamrockDark)
    }
    return pc
  }
  if (kind === 'streamer') {
    // A streamer from the parade, in green, white and orange, dropped in a curl.
    const y = variant ? 9 : 7
    for (let i = 0; i < 3; i++) pc.line(3 + i, y + 4 - i, 11 + i, y - 2 - i, P.patrickTricolour[i])
    return dropShadow(pc)
  }
  if (kind === 'turfs') {
    // Sods of turf stacked to dry, for the fire: dark bricks of peat leaning together.
    const n = variant ? 3 : 2
    for (let i = 0; i < n; i++) {
      const x = 3 + i * 4
      pc.rect(x, 7, 4, 6, P.patrickTurf)
      pc.hline(x, x + 3, 7, P.patrickTurfLight)
      pc.vline(x + 3, 8, 12, P.patrickTurfDark)
    }
    pc.rect(5, 4, 6, 3, P.patrickTurfLight)
    pc.hline(5, 10, 6, P.patrickTurfDark)
    return dropShadow(pc)
  }
  if (kind === 'daffodils') {
    // A clump of daffodils, the first of the spring.
    const xs = variant ? [4, 7, 10, 12] : [5, 9]
    for (const x of xs) {
      pc.vline(x, 8, 13, P.shamrockDark)
      pc.px(x - 1, 7, P.patrickGoldLight)
      pc.px(x + 1, 7, P.patrickGoldLight)
      pc.px(x, 6, P.patrickGoldLight)
      pc.px(x, 7, P.patrickGold)
      pc.px(x, 8, P.patrickTricolour[2])
    }
    pc.line(3, 13, 6, 10, P.shamrock)
    return dropShadow(pc)
  }
  // whistle: a tin whistle someone put down, the mouthpiece green.
  pc.line(3, 11, 12, 6, P.laborSteel)
  pc.line(3, 12, 12, 7, P.laborSteelDark)
  pc.line(2, 12, 4, 11, P.patrickPaint[0])
  for (const x of [6, 8, 10]) pc.px(x, 9 - Math.floor((x - 6) / 2), P.outline)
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
const WORK_FILL = [0.3, 0.22, 0.2, 0.22]
/** What gathers in a drift, by ground: shamrock in the field, daffodils in the meadow, streamers on the flags, turf on the hill. */
const WORK = ['shamrocks', 'daffodils', 'streamer', 'turfs']
/** And what lies loose everywhere between the drifts. */
const LOOSE = ['shamrocks', 'shamrocks', 'streamer', 'shamrocks']
/** The odd thing, anywhere, by ground. */
const ODDS = [
  ['whistle', 'daffodils', 'streamer', 'turfs'],
  ['whistle', 'shamrocks', 'turfs', 'streamer'],
  ['whistle', 'daffodils', 'shamrocks', 'turfs'],
  ['whistle', 'streamer', 'daffodils', 'shamrocks'],
]
const ODD_SHARE = 0.03

/** What lies on the plot ground tile (tx, ty), if anything: `{ kind, variant }`, or null. */
export function patrickCover(tx, ty, tone) {
  const t = toneOf(tone)
  const h = lattice(tx, ty, 811)
  const v = lattice(tx, ty, 812)
  const x = tx * DRIFT_SCALE
  const y = ty * DRIFT_SCALE
  if (fbm(x, y, 747) > WORK_DRIFT) {
    const kind = WORK[t]
    if (h < WORK_FILL[t]) return { kind, variant: Math.floor(v * COVER_VARIANTS[kind]) }
  } else if (fbm(x, y, 741) > LOOSE_DRIFT) {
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

/** The ground's plain colours, each paired with its dry partner and its lush one. */
export function patches(tone) {
  const t = toneOf(tone)
  return [P.patrickGround[t], P.patrickGroundSunny[t], P.patrickGroundLush[t]]
}
