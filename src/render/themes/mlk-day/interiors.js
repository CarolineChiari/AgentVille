// Inside an MLK Day village's buildings: the community hall, the food bank, the potting shed and
// the reading room (the rooms are in src/sim/interiors.js). A room still says what it always says
// about the work — the board, the files, the commits — so what is drawn here is what the room is
// made of and the few things in it that give the day away: snow on the sill, boxes of tins and
// coats, a pot of cocoa on the stove, a table laid for sorting donations.
import { PALETTE as P, shade } from '../../sprites/palette.js'
import { PixelCanvas } from '../../sprites/pixel.js'
import { INTERIOR_SIZE, drawRoomFloor, drawRoomWall } from '../../sprites/interiors.js'

const CREAM = P.mlkPaint[7]

/**
 * What each wall material (dims.wall: brick, clapboard, stone, stucco) is like inside.
 * @type {import('../../sprites/interiors.js').RoomMaterial[]}
 */
const MATERIALS = [
  // brick: a timber floor under bare brick
  { floor: [P.barnTimberLight, P.barnTimber], wall: [P.brick, P.brickDark], floorPattern: 'plank', wallPattern: 'brick' },
  // clapboard: scrubbed boards under pale painted boards
  { floor: [P.barnTimberLight, P.oakBrown], wall: [P.mlkClap, P.mlkClapDark], floorPattern: 'plank', wallPattern: 'board' },
  // stone: flagstones under the library's cut stone
  { floor: [P.mlkStoneLight, P.mlkStoneDark], wall: [P.mlkStone, P.mlkStoneDark], floorPattern: 'flag', wallPattern: 'brick' },
  // stucco: quarry tiles under warm plaster
  { floor: [P.brick, P.brickDark], wall: [P.mlkStucco, P.mlkStuccoDark], floorPattern: 'flag', wallPattern: 'speck' },
]

/** A window: four panes in a cream frame, snow falling past by day, a drift on the sill. */
function window(variant) {
  const [w, h] = INTERIOR_SIZE.window
  const pc = new PixelCanvas(w, h)
  const night = variant === 1
  pc.rect(1, 1, w - 2, h - 6, CREAM)
  pc.rect(3, 3, w - 6, h - 10, night ? P.window : P.glass)
  if (night) pc.px(4, 4, P.windowShine)
  else for (let i = 0; i < 6; i++) pc.px(4 + ((i * 5) % (w - 8)), 4 + ((i * 3) % (h - 12)), P.mlkSnow)
  pc.vline(w / 2, 3, h - 8, CREAM)
  pc.hline(3, w - 4, (h - 6) / 2, CREAM)
  pc.rect(0, h - 5, w, 2, P.barnTimberDark) // the sill
  pc.hline(1, w - 2, h - 6, P.mlkSnow)
  pc.hline(3, w - 4, h - 7, P.mlkSnowShade)
  return pc.outline(P.outline)
}

/** What stands about the room: a box of tins, a box of coats, a crate of donated books. */
function crate(variant) {
  const [w, h] = INTERIOR_SIZE.crate
  const pc = new PixelCanvas(w, h)
  const kind = variant % 3
  const top = kind === 2 ? 12 : 10
  pc.rect(0, top, w, h - top, kind === 2 ? P.barnTimber : P.mlkCard)
  pc.hline(0, w - 1, top, kind === 2 ? P.barnTimberLight : P.mlkCardLight)
  pc.vline(w - 1, top, h - 1, kind === 2 ? P.barnTimberDark : P.mlkCardDark)
  if (kind === 0) {
    // Tins of soup and beans standing in a box, labels in every colour.
    for (let i = 0; i < 4; i++) {
      const x = 2 + i * 5
      pc.rect(x, 3, 4, top - 3, P.mlkTin)
      pc.rect(x, 5, 4, top - 6, P.mlkMural[i])
      pc.hline(x, x + 3, 3, P.mlkSnow)
    }
    pc.vline(w / 2, top, h - 1, P.mlkCardLight)
  } else if (kind === 1) {
    // Folded coats and a scarf, piled high.
    for (let i = 0; i < 3; i++) {
      const c = [P.mlkPaint[0], P.mlkPaint[5], P.mlkPaint[1]][i]
      pc.rect(2, top - 3 - i * 3, w - 4, 3, c)
      pc.hline(2, w - 3, top - 1 - i * 3, shade(c, -0.25))
    }
    pc.vline(w - 4, 1, top - 1, P.mlkPaint[3])
  } else {
    // Books in a crate, spines up.
    for (let x = 2; x < w - 2; x += 2) {
      const c = P.mlkMural[(x >> 1) % P.mlkMural.length]
      pc.rect(x, 4 + (x % 3), 2, top - 4 - (x % 3), c)
    }
    pc.hline(0, w - 1, top + 5, P.barnTimberDark)
  }
  return pc.outline(P.outline)
}

/**
 * A cast-iron stove with a pot of cocoa on it; lit, a glow at its door. The tall variant is a
 * tea urn on a stand, for the volunteers coming in from the cold.
 */
function stove(variant) {
  const [w, h] = INTERIOR_SIZE.stove
  const pc = new PixelCanvas(w, h)
  const lit = variant % 2 === 1
  if (variant >> 1 === 1) {
    // The urn: a steel drum on legs, a tap and a stack of cups beside it.
    pc.rect(4, 8, w - 8, h - 20, P.mlkTin)
    pc.vline(w - 5, 8, h - 13, P.mlkTinDark)
    pc.hline(3, w - 4, 8, P.mlkTinDark)
    pc.rect(w / 2 - 1, h - 14, 3, 2, P.mlkIron)
    for (const x of [5, w - 6]) pc.vline(x, h - 12, h - 1, P.mlkIron)
    pc.rect(0, h - 10, 4, 7, CREAM)
    if (lit) pc.px(w / 2, 6, P.mlkSnow)
    return pc.outline(P.outline)
  }
  pc.rect(6, 0, 5, 12, P.farmIron) // the flue
  pc.rect(7, 0, 2, 12, P.mlkIronLight)
  pc.rect(1, 12, w - 2, h - 15, P.farmIron)
  pc.rect(1, 12, w - 2, 3, P.mlkIronLight)
  pc.rect(3, 20, w - 6, 10, shade(P.farmIron, -0.3))
  if (lit) {
    pc.rect(5, 22, w - 10, 6, P.ember)
    pc.rect(8, 24, w - 16, 3, P.flame)
  }
  // A pot of cocoa on top.
  pc.rect(13, 7, 8, 5, P.mlkPaint[6])
  pc.hline(13, 20, 7, P.mlkCocoa)
  pc.px(21, 9, P.mlkIron)
  pc.rect(1, h - 3, w - 2, 3, P.farmIron)
  return pc.outline(P.outline)
}

/** A reading lamp: standing on its own foot, or a lantern hung off a hook. */
function lamp(variant) {
  const [w, h] = INTERIOR_SIZE.lamp
  const pc = new PixelCanvas(w, h)
  const lit = variant % 2 === 1
  const hung = variant >> 1 === 1
  const top = hung ? 6 : h - 18
  pc.ellipse(7, h - 3, 6, 3, P.barnTimberDark)
  if (hung) {
    pc.rect(2, 3, 2, h - 5, P.barnTimber)
    pc.hline(2, 8, 3, P.mlkIron)
    pc.vline(8, 3, top, P.mlkIron)
  } else pc.vline(7, top + 12, h - 3, P.mlkIron)
  pc.rect(4, top + 3, 8, 9, lit ? P.windowLit : P.glass)
  if (lit) pc.rect(6, top + 5, 4, 5, P.windowLitCore)
  pc.rect(3, top, 10, 3, P.mlkPaint[5])
  pc.rect(3, top + 12, 10, 3, P.mlkPaint[5])
  pc.vline(3, top + 3, top + 11, P.mlkIron)
  pc.vline(12, top + 3, top + 11, P.mlkIron)
  return pc.outline(P.outline)
}

/** The room's table, laid for sorting: a cream cloth, a stack of tins, a pair of mittens and a list. */
function table() {
  const [w, h] = INTERIOR_SIZE.table
  const pc = new PixelCanvas(w, h)
  pc.rect(0, 6, w, 4, CREAM)
  pc.rect(0, 10, w, 4, shade(CREAM, -0.15))
  pc.hline(0, w - 1, 13, P.mlkPaint[2])
  pc.rect(2, 14, 2, h - 14, P.barnTimberDark)
  pc.rect(w - 4, 14, 2, h - 14, P.barnTimberDark)
  for (let i = 0; i < 3; i++) {
    pc.rect(4 + i * 4, 1, 3, 5, P.mlkTin)
    pc.rect(4 + i * 4, 2, 3, 2, P.mlkMural[i])
  }
  pc.rect(18, 3, 3, 3, P.mlkPaint[6])
  pc.rect(22, 3, 3, 3, P.mlkPaint[6])
  pc.rect(26, 4, 4, 2, P.paper)
  return pc.outline(P.outline)
}

/** A plant: a winter amaryllis, a jar of paintbrushes, a pot of seedlings for spring. */
function plant(variant) {
  const [w, h] = INTERIOR_SIZE.plant
  const pc = new PixelCanvas(w, h)
  const kind = variant % 3
  pc.rect(6, h - 10, 10, 10, kind === 1 ? P.mlkTin : P.mlkPaint[1])
  pc.hline(5, 16, h - 10, shade(kind === 1 ? P.mlkTin : P.mlkPaint[1], 0.2))
  if (kind === 0) {
    // An amaryllis in flower: a tall stem and red trumpets.
    pc.vline(11, 5, h - 11, P.vegLeafDark)
    for (const [x, y] of [[8, 3], [13, 3], [10, 1]]) pc.rect(x, y, 3, 3, P.mlkPaint[6])
    pc.line(9, h - 11, 6, h - 16, P.crop)
    pc.line(13, h - 11, 16, h - 16, P.crop)
  } else if (kind === 1) {
    // A jar of brushes, bristles up in four of the mural's colours.
    for (let i = 0; i < 4; i++) {
      pc.vline(8 + i * 2, 4, h - 11, P.barnTimberLight)
      pc.rect(7 + i * 2, 1, 3, 4, P.mlkMural[i])
    }
  } else {
    // Seedlings for the garden come spring.
    for (const x of [8, 11, 14]) {
      pc.vline(x, h - 15, h - 11, P.vegLeafDark)
      pc.rect(x - 1, h - 17, 3, 2, P.crop)
    }
  }
  return pc.outline(P.outline)
}

const DRAW = { floor: (v) => drawRoomFloor(MATERIALS, v), wall: (v) => drawRoomWall(MATERIALS, v), window, crate, stove, lamp, table, plant }

/** One piece of a room, or null for the ones the village draws just as well. */
export const drawMlkInterior = (kind, variant) => (DRAW[kind] ? DRAW[kind](variant) : null)
