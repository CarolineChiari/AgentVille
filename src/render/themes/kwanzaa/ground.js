// Kwanzaa ground, ways and fences: a lawn, swept earth, brick paving or a courtyard laid with straw
// matting inside each plot, a swept stone street round it, a trodden path across it, and fences of
// cloth on poles, woven straw screens, pennant rails and rows of harvest baskets.
//
// Contract (see ThemePack in ../index.js and the village's src/render/sprites/tiles.js):
// - `tone` is a plot's yard, an index into THEMES.kwanzaa.dims.yard (lawn, earth, paving,
//   matting).
// - Ground, trail and road tiles are 16×16 and fully opaque; each variant is its own picture.
// - A fence's `style` indexes THEMES.kwanzaa.dims.fence; `mask` which sides carry on (1 N,
//   2 E, 4 S, 8 W). A straight run meets the next tile's edge to edge, so nothing a run draws may
//   differ in shape between its first column and its last. Every pattern below therefore has a
//   period that divides 15 — 3 or 5 — which is the only way column 0 and column 15 agree.
// - `patches(tone)` is [plain, sunny, lush]: the ground's plain colours, and what each becomes
//   where it has dried out and where it grows lush. Only pixels exactly a plain colour change.
// - `kwanzaaCover` is pure: the same tile always has the same thing lying on it, or nothing.
import { PALETTE as P } from '../../sprites/palette.js'
import { PixelCanvas } from '../../sprites/pixel.js'
import { mulberry32 } from '../../../sim/rng.js'
import { fbm, lattice } from '../../../sim/noise.js'

const T = 16
const LAWN = 0
const EARTH = 1
const PAVING = 2

const [RED, BLACK, GREEN] = P.kwanzaaPaint
/** The bendera's three colours, which every cloth, pennant and ribbon here goes through in turn. */
const CLOTH = [RED, BLACK, GREEN]
const clothOf = (i) => CLOTH[Math.abs(Math.floor(i)) % CLOTH.length]

const toneOf = (tone) => (tone || 0) % P.kwanzaaGround.length
/** A ground's colours: base, shade, light, deepest. All four are its plain colours. */
const groundOf = (tone) => P.kwanzaaGround[toneOf(tone)]
/** What gets dropped on everything: a wisp of straw, a kernel of corn, a thread of red or green. */
const FALL = [P.kwanzaaStrawLight, P.kernelGold, RED, GREEN]

/** How many looks each thing lying about has; drawn as `deco.<kind>.<variant>`. */
export const COVER_VARIANTS = { strawmat: 2, chaff: 2, cornhusks: 2, kernels: 2, threads: 1, gourdbowl: 2 }
/** The lip drawn where the lane meets anything else: the kerb of its stones. */
export const ROAD_EDGE = P.kwanzaaLaneEdge
/** What the harvest mat is edged in: the dark binding round its straw. */
export const BED_EDGE = P.kwanzaaMatDeep

// ---------- the ground ----------

/** Seeds per kind of tile, so a path and a ground of the same variant don't share a scatter. */
const SEED = { ground: 91, trail: 92, road: 93 }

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

/** One bit of what the day leaves about: two pixels, in whichever colour. */
function fallen(pc, x, y, i) {
  const c = FALL[i % FALL.length]
  pc.px(x, y, c)
  pc.px(x + 1, y + (i & 1), c)
}

/** The ground itself, before anything is found in it. */
function texture(pc, rand, t) {
  const [base, dark, light, deep] = P.kwanzaaGround[t]
  pc.rect(0, 0, T, T, base)
  if (t === LAWN) {
    // A lawn kept short for the week's visitors, a tuft left here and there.
    scatter(rand, 14, (x, y) => pc.px(x, y, dark))
    scatter(rand, 10, (x, y) => pc.px(x, y, light))
    scatter(rand, 3, (x, y) => tuft(pc, x, y, light, dark))
    scatter(rand, 4, (x, y) => pc.px(x, y, deep))
  } else if (t === EARTH) {
    // Swept earth: the broom's long strokes, a few small stones it left.
    for (let y = 2; y < T; y += 5) for (let x = 0; x < T; x++) if ((x * 3 + y) % 7 > 1) pc.px(x, y, dark)
    scatter(rand, 14, (x, y) => pc.px(x, y, light))
    scatter(rand, 6, (x, y) => pc.px(x, y, deep))
    scatter(rand, 2, (x, y) => fallen(pc, x, y, x + y))
  } else if (t === PAVING) {
    // Brick paving laid in courses, every other course half a brick along.
    for (let y = 0; y < T; y++) {
      const row = y >> 2
      for (let x = 0; x < T; x++) {
        if (y % 4 === 3 || (x + (row % 2) * 4) % 8 === 7) pc.px(x, y, deep)
        else if (y % 4 === 0) pc.px(x, y, light)
      }
    }
    scatter(rand, 10, (x, y) => pc.px(x, y, dark))
  } else {
    // Straw matting: strands over and under each other in squares, four pixels to a strand.
    for (let y = 0; y < T; y++) {
      for (let x = 0; x < T; x++) {
        const across = ((x >> 2) + (y >> 2)) % 2 === 0
        const u = across ? y % 4 : x % 4
        if (u === 3) pc.px(x, y, deep)
        else if (u === 0) pc.px(x, y, light)
        else if (u === 2) pc.px(x, y, dark)
      }
    }
    scatter(rand, 2, (x, y) => fallen(pc, x, y, x + y))
  }
}

/** What a rare tile has in it: variants 3, 4 and 5 of each ground. */
function find(pc, rand, t, variant) {
  const [, dark] = P.kwanzaaGround[t]
  const x = 4 + Math.floor(rand() * 6)
  const y = 4 + Math.floor(rand() * 6)
  const k = variant - 3
  if (k === 0) {
    // Straw swept into a drift, the pale stalks on top.
    pc.ellipse(x, y, 4.5, 2.5, dark)
    for (let i = 0; i < 9; i++) {
      const c = i % 2 ? P.kwanzaaStrawLight : P.kwanzaaStraw
      pc.hline(x - 4 + ((i * 3) % 8), y - 2 + ((i * 5) % 4), x - 3 + ((i * 3) % 8), c)
    }
  } else if (k === 1) {
    // Kernels shelled off an ear of corn: gold, with a dark red one among them.
    for (const [dx, dy] of [[0, 0], [3, 1], [-2, 2], [1, 3], [-3, -1]]) {
      pc.px(x + dx, y + dy, P.kernelGold)
      pc.px(x + dx + 1, y + dy, P.squashDark)
    }
    pc.px(x + 2, y - 2, P.kernelRed)
  } else {
    // A strip of cloth left folded on the ground, the three bands across it.
    CLOTH.forEach((c, i) => pc.rect(x - 3, y + i, 6, 1, c))
    pc.px(x + 3, y + 1, P.kwanzaaStrawLight)
    pc.px(x - 4, y + 1, P.kwanzaaStrawLight)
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
 * The harvest mat, where the village has its flower bed: the mkeka, straw woven in bands, with a
 * woven ring for every spot a bowl of crops stands on. The rings are on the village's grid, 8 px
 * apart: variant 0 is the mat's top row, variant 1 every row below it, which carries the grid on
 * from the row above (see the village's `bed` tile). Its straw is its own, not the plot's ground,
 * so a crop reads against it whatever the plot is laid in.
 */
export function drawBed(variant) {
  const pc = new PixelCanvas(T, T)
  pc.rect(0, 0, T, T, P.kwanzaaMat)
  for (let y = 0; y < T; y++) {
    for (let x = 0; x < T; x++) {
      const s = y % 4
      if (s === 1) pc.px(x, y, (x * 5 + y) % 7 ? P.kwanzaaMatLight : P.kwanzaaMat)
      else if (s === 3) pc.px(x, y, (x + y) % 2 ? P.kwanzaaMatDark : P.kwanzaaMat)
    }
  }
  for (const y0 of variant ? [-4, 4] : [4]) {
    for (const x0 of [0, 8]) {
      pc.hline(x0 + 3, x0 + 5, y0 + 6, P.kwanzaaMatDeep)
      pc.px(x0 + 4, y0 + 5, P.kwanzaaMatDeep)
      pc.px(x0 + 2, y0 + 5, P.kwanzaaMatLight)
      pc.px(x0 + 6, y0 + 5, P.kwanzaaMatDark)
    }
  }
  if (!variant) {
    // The top row is the mat's end: its fringe, and the three colours woven in a band across it.
    for (let x = 0; x < T; x++) {
      pc.px(x, 0, x % 2 ? P.kwanzaaMatLight : P.kwanzaaMatDeep)
      pc.px(x, 1, clothOf(x / 4))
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
  const g = P.kwanzaaGround[t]
  const pc = new PixelCanvas(T, T)
  const rand = mulberry32(variant * 149 + links * 19 + t * 6151 + SEED.trail)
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
        pc.px(x, y, n === 0 ? P.kwanzaaLaneDark : n === 5 ? P.kwanzaaLaneLight : P.kwanzaaLane)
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
  if (variant === 1) pc.hline(6, 8, 9, P.kwanzaaStrawLight)
  else if (variant === 2) fallen(pc, 7, 7, 1)
  else if (variant === 3) {
    pc.px(6, 8, P.kwanzaaLaneEdge)
    pc.px(7, 9, P.kwanzaaLaneEdge)
  }
  return pc
}

// ---------- the lane round a plot ----------

/**
 * The street round a plot: pale swept stone, grit and small stones in it on a scatter rather than
 * a grid, so the lane reads as one surface running on. Variants 0–2 are plain; 3 has a puddle in
 * it, 4 straw blown across it, 5 a scatter of kernels and thread.
 */
export function drawRoad(variant) {
  const pc = new PixelCanvas(T, T)
  const rand = mulberry32(variant * 149 + SEED.road)
  pc.rect(0, 0, T, T, P.kwanzaaLane)
  scatter(rand, 22, (x, y) => pc.px(x, y, P.kwanzaaLaneDark))
  scatter(rand, 16, (x, y) => pc.px(x, y, P.kwanzaaLaneLight))
  for (let i = 0; i < 5; i++) {
    const x = Math.floor(rand() * 15)
    const y = Math.floor(rand() * 15)
    pc.px(x, y, P.fieldstoneLight)
    pc.px(x, y + 1, P.kwanzaaLaneEdge)
    pc.px(x + 1, y, P.fieldstone)
  }
  if (variant === 3) {
    pc.ellipse(8, 8, 5.5, 2.5, P.water)
    pc.ellipse(7, 7.5, 3.5, 1.2, P.waterLight)
    pc.hline(4, 12, 11, P.kwanzaaLaneEdge)
  } else if (variant === 4) {
    for (let i = 0; i < 6; i++) {
      const x = Math.floor(rand() * 12)
      const y = Math.floor(rand() * 14)
      pc.hline(x, x + 3, y, i % 2 ? P.kwanzaaStraw : P.kwanzaaStrawLight)
      pc.px(x + 1, y + 1, P.kwanzaaStrawDark)
    }
  } else if (variant === 5) {
    for (let i = 0; i < 8; i++) fallen(pc, Math.floor(rand() * 14), Math.floor(rand() * 14), i)
  }
  return pc
}

// ---------- fences ----------

/** A timber post down a column, from y0 to y1. */
function post(pc, x, y0, y1, face = P.kwanzaaWood, dark = P.kwanzaaWoodDark, light = P.kwanzaaWoodLight) {
  pc.vline(x, y0, y1, face)
  pc.vline(x + 1, y0, y1, dark)
  pc.px(x, y0, light)
  pc.px(x + 1, y0, face)
}

/** A woven straw face: a twill, its diagonal five pixels from one strand to the next. */
const twill = (x, y) => ((x + y) % 5 < 2 ? P.kwanzaaStrawDark : (x + y) % 5 === 3 ? P.kwanzaaStrawLight : P.kwanzaaStraw)

/**
 * Each style draws a run across the tile (x from a to b, at the fence's height), a run down it
 * (y from a to b), and the post that stands at a corner or the end of a run.
 */
const FENCE_DRAW = {
  // Cloth on poles: a pole every fifth column, a crossbar between them and a length of cloth
  // hanging from it in the bendera's three bands, red over black over green.
  cloth: {
    across(pc, a, b) {
      pc.hline(a, b, 3, P.kwanzaaWoodLight)
      pc.hline(a, b, 4, P.kwanzaaWoodDark)
      for (let x = a; x <= b; x++) {
        const u = x % 5
        if (u === 0) post(pc, x, 2, 15)
        else if (u >= 2) {
          pc.vline(x, 5, 7, RED)
          pc.vline(x, 8, 9, BLACK)
          pc.vline(x, 10, 12, GREEN)
          pc.px(x, 5, P.kwanzaaRedLight)
          pc.px(x, 8, P.kwanzaaBlackLight)
          pc.px(x, 12, P.kwanzaaGreenDark)
        }
      }
    },
    down(pc, a, b) {
      pc.vline(6, a, b, P.kwanzaaWoodLight)
      pc.vline(7, a, b, P.kwanzaaWood)
      pc.vline(8, a, b, RED)
      pc.vline(9, a, b, BLACK)
      pc.vline(10, a, b, GREEN)
      for (let y = a; y <= b; y++) if (y % 5 === 0) pc.hline(5, 10, y, P.kwanzaaWoodDark)
    },
    post(pc) {
      pc.rect(6, 3, 4, 13, P.kwanzaaWood)
      pc.vline(6, 3, 15, P.kwanzaaWoodLight)
      pc.vline(9, 3, 15, P.kwanzaaWoodDark)
      pc.hline(6, 9, 3, P.kwanzaaWoodLight)
      CLOTH.forEach((c, i) => pc.rect(10, 4 + i * 2, 3, 2, c))
      return pc
    },
  },
  // A woven screen: straw twill between a top and a bottom rail, on stakes (period five).
  woven: {
    across(pc, a, b) {
      for (let x = a; x <= b; x++) {
        const u = x % 5
        for (let y = 6; y <= 11; y++) pc.px(x, y, twill(x, y))
        pc.px(x, 5, P.kwanzaaWoodLight)
        pc.px(x, 12, P.kwanzaaWoodDark)
        if (u === 0) pc.vline(x, 13, 15, P.kwanzaaWood)
        else if (u === 1) pc.vline(x, 13, 15, P.kwanzaaWoodDark)
      }
    },
    down(pc, a, b) {
      for (let y = a; y <= b; y++) {
        for (let x = 6; x <= 9; x++) pc.px(x, y, twill(x, y))
        pc.px(5, y, P.kwanzaaWoodLight)
        pc.px(10, y, P.kwanzaaWoodDark)
        if (y % 5 === 0) pc.hline(4, 11, y, P.kwanzaaWoodDark)
      }
    },
    post(pc) {
      pc.rect(5, 4, 6, 12, P.kwanzaaWood)
      pc.vline(5, 4, 15, P.kwanzaaWoodLight)
      pc.vline(10, 4, 15, P.kwanzaaWoodDark)
      for (let y = 6; y <= 9; y++) for (let x = 6; x <= 9; x++) pc.px(x, y, twill(x, y))
      pc.hline(5, 10, 4, P.kwanzaaWoodLight)
      return pc
    },
  },
  // Pennants: two rails on stakes with pennants along the top one, red, black and green in turn.
  pennants: {
    across(pc, a, b) {
      for (const y of [7, 11]) {
        pc.hline(a, b, y, P.kwanzaaWoodLight)
        pc.hline(a, b, y + 1, P.kwanzaaWood)
        pc.hline(a, b, y + 2, P.kwanzaaWoodDark)
      }
      for (let x = a; x <= b; x++) {
        if (x % 5 === 0) {
          pc.vline(x, 4, 15, P.kwanzaaWoodDark)
          pc.vline(x + 1, 5, 15, P.kwanzaaWood)
          pc.px(x, 4, P.kwanzaaWoodLight)
        }
        // A pennant standing off the rail every fifth column.
        if (x % 5 === 2) {
          const c = clothOf(x / 5)
          pc.hline(x - 1, x + 1, 6, c)
          pc.hline(x - 1, x + 1, 5, c)
          pc.px(x, 4, c)
          pc.px(x, 3, c)
        }
      }
    },
    down(pc, a, b) {
      pc.vline(6, a, b, P.kwanzaaWoodLight)
      pc.vline(7, a, b, P.kwanzaaWood)
      pc.vline(8, a, b, P.kwanzaaWoodDark)
      for (let y = a; y <= b; y++) if (y % 5 === 0) pc.hline(5, 9, y, clothOf(y / 5))
    },
    post(pc) {
      pc.rect(6, 3, 4, 13, P.kwanzaaWood)
      pc.vline(6, 3, 15, P.kwanzaaWoodLight)
      pc.vline(9, 3, 15, P.kwanzaaWoodDark)
      pc.hline(6, 9, 3, P.kwanzaaWoodLight)
      pc.hline(10, 12, 5, RED)
      pc.hline(10, 12, 6, GREEN)
      pc.px(11, 7, GREEN)
      return pc
    },
  },
  // Harvest baskets: a low woven kerb with a basket of crops every fifth column, so they meet edge to edge.
  baskets: {
    across(pc, a, b) {
      for (let x = a; x <= b; x++) {
        const u = x % 5
        pc.px(x, 12, P.kwanzaaStrawLight)
        pc.px(x, 13, twill(x, 13))
        pc.px(x, 14, P.kwanzaaStrawDark)
        if (u === 0) continue
        // The basket: four columns of weave, and what is heaped in it.
        for (let y = 8; y <= 11; y++) pc.px(x, y, (x + y) % 2 ? P.kwanzaaStraw : P.kwanzaaStrawDark)
        pc.px(x, 7, P.kwanzaaStrawLight)
        const crop = [P.apple, P.squash, P.vegLeaf, P.kernelGold][(Math.floor(x / 5) + u) % 4]
        pc.px(x, 6, crop)
        if (u === 2 || u === 3) pc.px(x, 5, crop)
      }
    },
    down(pc, a, b) {
      for (let y = a; y <= b; y++) {
        const u = y % 5
        pc.px(5, y, P.kwanzaaStrawLight)
        for (let x = 6; x <= 8; x++) pc.px(x, y, u === 0 ? P.kwanzaaStrawDark : (x + y) % 2 ? P.kwanzaaStraw : P.kwanzaaStrawDark)
        pc.px(9, y, P.kwanzaaStrawDark)
        if (u === 2) pc.px(7, y, [P.apple, P.squash, P.vegLeaf, P.kernelGold][Math.floor(y / 5) % 4])
      }
    },
    post(pc) {
      pc.rect(4, 8, 8, 7, P.kwanzaaStraw)
      for (let y = 9; y <= 14; y++) for (let x = 4; x <= 11; x++) if ((x + y) % 2) pc.px(x, y, P.kwanzaaStrawDark)
      pc.hline(4, 11, 8, P.kwanzaaStrawLight)
      pc.hline(4, 11, 14, P.kwanzaaStrawDark)
      for (const [x, c] of [[5, P.apple], [6, P.squash], [7, P.vegLeaf], [8, P.kernelGold], [9, P.apple], [10, P.vegLeafDark]]) pc.px(x, 7, c)
      for (const [x, c] of [[6, P.kernelGold], [7, P.apple], [8, P.squash], [9, P.vegLeaf]]) pc.px(x, 6, c)
      return pc
    },
  },
}
const STYLES = ['cloth', 'woven', 'pennants', 'baskets']

/**
 * A plot's fence, one tile of it. A run reaches the edge of the tile on a linked side and stops
 * in the middle otherwise, so it ends in a post at a gap and turns a proper corner.
 */
export function drawFence(style, mask) {
  const pc = new PixelCanvas(T, T)
  const f = FENCE_DRAW[STYLES[style]] || FENCE_DRAW.pennants
  const across = mask & (2 | 8)
  const down = mask & (1 | 4)
  if (across) f.across(pc, mask & 8 ? 0 : 7, mask & 2 ? T - 1 : 8)
  if (down) f.down(pc, mask & 1 ? 0 : 7, mask & 4 ? T - 1 : 8)
  const straight = mask === (2 | 8) || mask === (1 | 4)
  if (!straight) f.post(pc)
  return pc
}

/**
 * What lies at a fence's foot where the mower doesn't reach: dry grass, a creeping vine, a wisp of
 * straw. `mask` as the fence's (1 N, 2 E, 4 S, 8 W). The grass is drawn in the ground's own
 * colours, so the patches tint it along with the ground round it.
 */
export function drawVerge(mask, tone) {
  const pc = new PixelCanvas(T, T)
  const [, dark, light, deep] = groundOf(tone)
  const rand = mulberry32(mask * 883 + toneOf(tone) * 149 + 57)
  const long = (x, y) => {
    pc.vline(x, y - 2, y, dark)
    pc.px(x + 1, y - 1, light)
    pc.px(x + 1, y, dark)
    pc.px(x - 1, y, deep)
  }
  const vine = (x, y) => {
    pc.hline(x, x + 2, y, P.bine)
    pc.px(x + 1, y - 1, P.vegLeafDark)
    pc.px(x + 2, y + 1, P.bine)
  }
  const across = mask & (2 | 8)
  const down = mask & (1 | 4)
  if (across) {
    const x0 = mask & 8 ? 0 : 4
    const x1 = mask & 2 ? T - 3 : 10
    long(x0 + 1 + Math.floor(rand() * 2), 15)
    for (let x = x0 + 3; x <= x1; x += 3) {
      const r = rand()
      if (r < 0.4) long(x, 15)
      else if (r < 0.6) vine(x, 14)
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
    if (right) vine(12, mask & 4 ? 14 : 10)
    else if (left) vine(2, mask & 4 ? 14 : 10)
  }
  if (!across && !down) {
    long(3, 15)
    vine(9, 14)
    fallen(pc, 6, 13, 2)
  }
  return pc
}

/**
 * The plot's ground spilling over the edge of the lane: its own colours creeping out onto
 * the swept stone. Variant `side * 2 + k`, as the village's grass fringe: side 0 top, 1 right, 2
 * bottom, 3 left of the lane's tile, k one of two scatters, and 8 more leaves the mouth of a path
 * open.
 */
export function drawFringe(variant, tone) {
  const pc = new PixelCanvas(T, T)
  const [base, dark, light] = groundOf(tone)
  const mouth = variant >= 8
  const side = (variant & 7) >> 1
  const rand = mulberry32(variant * 661 + toneOf(tone) * 79 + 67)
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
  if (kind === 'strawmat') {
    // A small mat left out on the ground: woven straw, a band of the three colours at each end.
    const w = variant ? 11 : 9
    const x0 = 3
    const y0 = 5
    for (let y = 0; y < 7; y++) for (let x = 0; x < w; x++) pc.px(x0 + x, y0 + y, twill(x, y * 2))
    for (let y = 0; y < 7; y++) {
      pc.px(x0, y0 + y, clothOf(y / 2.4))
      pc.px(x0 + w - 1, y0 + y, clothOf(y / 2.4))
    }
    pc.hline(x0, x0 + w - 1, y0 + 6, P.kwanzaaStrawDark)
    return dropShadow(pc)
  }
  if (kind === 'chaff') {
    // Straw and chaff swept into a heap.
    pc.ellipse(8.5, 10, variant ? 5 : 4, 2.6, P.kwanzaaStrawDark)
    pc.ellipse(8, 9, variant ? 4 : 3, 1.8, P.kwanzaaStraw)
    pc.hline(6, 9, 8, P.kwanzaaStrawLight)
    if (variant) pc.px(12, 7, P.kwanzaaStrawLight)
    pc.px(4, 11, P.kwanzaaStrawLight)
    return pc
  }
  if (kind === 'cornhusks') {
    // Husks stripped off the corn and left where they fell, an ear still in one of them.
    pc.line(3, 11, 10, 8, P.husk)
    pc.line(3, 12, 10, 9, P.huskDark)
    pc.line(6, 5, 8, 11, P.husk)
    pc.px(7, 5, P.huskDark)
    if (variant) {
      pc.rect(9, 11, 4, 2, P.kernelGold)
      pc.px(11, 11, P.kernelRed)
      pc.px(8, 12, P.husk)
    }
    return dropShadow(pc)
  }
  if (kind === 'kernels') {
    // Kernels of corn scattered where somebody was shelling it.
    const n = variant ? 8 : 5
    for (let i = 0; i < n; i++) {
      const x = 1 + ((i * 5) % 12)
      const y = 3 + ((i * 7) % 11)
      pc.px(x, y, i % 3 ? P.kernelGold : P.kernelRed)
      pc.px(x + 1, y, P.squashDark)
    }
    return pc
  }
  if (kind === 'gourdbowl') {
    // A bowl cut from a gourd, set down on the ground: empty, or with a few oranges in it.
    pc.ellipse(8, 10.5, 4.5, 2.6, P.squashDark)
    pc.ellipse(8, 9.5, 4.5, 2, P.squash)
    pc.ellipse(8, 9.2, 3, 1, P.kwanzaaWoodDark)
    if (variant) {
      pc.px(7, 8, P.kwanzaaMango)
      pc.px(9, 8, P.kwanzaaMango)
      pc.px(8, 7, P.kwanzaaMango)
    }
    return dropShadow(pc)
  }
  // threads: three ends of weaving yarn dropped in passing, red, black and green.
  pc.line(4, 12, 11, 5, RED)
  pc.line(5, 12, 12, 6, BLACK)
  pc.line(5, 11, 11, 4, GREEN)
  pc.px(3, 13, P.kwanzaaRedDark)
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
/** What gathers in a drift, by ground: mats on the lawn, husks on the earth, kernels on the paving, thread on the matting. */
const WORK = ['strawmat', 'cornhusks', 'kernels', 'threads']
/** And what lies loose everywhere between the drifts. */
const LOOSE = ['chaff', 'chaff', 'kernels', 'chaff']
/** The odd thing, anywhere, by ground. */
const ODDS = [
  ['gourdbowl', 'threads', 'kernels', 'strawmat'],
  ['gourdbowl', 'strawmat', 'chaff', 'threads'],
  ['gourdbowl', 'threads', 'chaff', 'cornhusks'],
  ['gourdbowl', 'chaff', 'strawmat', 'cornhusks'],
]
const ODD_SHARE = 0.03

/** What lies on the plot ground tile (tx, ty), if anything: `{ kind, variant }`, or null. */
export function kwanzaaCover(tx, ty, tone) {
  const t = toneOf(tone)
  const h = lattice(tx, ty, 791)
  const v = lattice(tx, ty, 792)
  const x = tx * DRIFT_SCALE
  const y = ty * DRIFT_SCALE
  if (fbm(x, y, 737) > WORK_DRIFT) {
    const kind = WORK[t]
    if (h < WORK_FILL[t]) return { kind, variant: Math.floor(v * COVER_VARIANTS[kind]) }
  } else if (fbm(x, y, 731) > LOOSE_DRIFT) {
    const kind = LOOSE[t]
    if (h < LOOSE_FILL) return { kind, variant: v < 0.55 ? 0 : 1 }
  }
  if (h > 1 - ODD_SHARE) {
    const list = ODDS[t]
    const kind = list[Math.floor(v * list.length)]
    return { kind, variant: Math.floor(lattice(tx, ty, 793) * COVER_VARIANTS[kind]) }
  }
  return null
}

/** The ground's plain colours, each paired with its dry partner and its lush one. */
export function patches(tone) {
  const t = toneOf(tone)
  return [P.kwanzaaGround[t], P.kwanzaaGroundSunny[t], P.kwanzaaGroundLush[t]]
}
