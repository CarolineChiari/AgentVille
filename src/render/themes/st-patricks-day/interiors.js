// Inside a St Patrick's Day village's buildings: the parade committee's room, a cottage kitchen with
// a turf fire, a céilí hall and a front parlour (the rooms are in src/sim/interiors.js). A room
// still says what it always says about the work — the board, the files, the commits — so what is
// drawn here is what the room is made of and the few things in it that give the day away: bunting
// at the window, turf by the hearth, a fiddle and a bodhrán, shamrock in a pot.
import { PALETTE as P, shade } from '../../sprites/palette.js'
import { PixelCanvas } from '../../sprites/pixel.js'
import { INTERIOR_SIZE, drawRoomFloor, drawRoomWall } from '../../sprites/interiors.js'

/**
 * What each wall material (dims.wall: whitewash, stone, painted, brick, render) is like inside.
 * @type {import('../../sprites/interiors.js').RoomMaterial[]}
 */
const MATERIALS = [
  // whitewash: flagstones under whitewashed walls
  { floor: [P.fieldstoneLight, P.fieldstoneDark], wall: [P.patrickWhitewash, P.patrickWhitewashDark], floorPattern: 'flag', wallPattern: 'speck' },
  // stone: worn flags under bare limestone
  { floor: [P.fieldstone, P.fieldstoneDark], wall: [P.fieldstoneLight, P.fieldstone], floorPattern: 'flag', wallPattern: 'brick' },
  // painted: scrubbed boards under green-painted panelling
  { floor: [P.barnTimberLight, P.barnTimber], wall: [P.patrickPaint[1], P.patrickPaint[0]], floorPattern: 'plank', wallPattern: 'board' },
  // brick: dark boards under brick
  { floor: [P.barnTimber, P.barnTimberDark], wall: [P.brick, P.brickDark], floorPattern: 'plank', wallPattern: 'brick' },
  // render: boards under a pastel wall
  { floor: [P.barnTimberLight, P.patrickTurfLight], wall: [P.patrickRender[0], P.patrickRenderDark[0]], floorPattern: 'plank', wallPattern: 'speck' },
]

/** A window: four panes in a cream frame, tricolour bunting across it by day, a pot of shamrock on the sill. */
function window(variant) {
  const [w, h] = INTERIOR_SIZE.window
  const pc = new PixelCanvas(w, h)
  const night = variant === 1
  pc.rect(1, 1, w - 2, h - 6, P.patrickPaint[3])
  pc.rect(3, 3, w - 6, h - 10, night ? P.window : P.glass)
  if (night) pc.px(4, 4, P.windowShine)
  else {
    pc.hline(3, w - 4, 4, P.barnTimberDark)
    for (let x = 3; x < w - 3; x += 2) pc.px(x, 5, P.patrickTricolour[((x - 3) / 2) % 3])
  }
  pc.vline(w / 2, 3, h - 8, P.patrickPaint[3])
  pc.hline(3, w - 4, (h - 6) / 2, P.patrickPaint[3])
  pc.rect(0, h - 5, w, 2, P.barnTimberDark) // the sill
  // The pot of shamrock.
  pc.rect(9, h - 8, 5, 3, P.patrickFiddle)
  for (const [x, y] of [[10, h - 10], [12, h - 10], [11, h - 11]]) {
    pc.px(x, y, P.shamrock)
    pc.px(x, y + 1, P.shamrockDark)
  }
  return pc.outline(P.outline)
}

/** What stands about the room: a creel of turf, a fiddle case, a box of bunting for the parade. */
function crate(variant) {
  const [w, h] = INTERIOR_SIZE.crate
  const pc = new PixelCanvas(w, h)
  const kind = variant % 3
  if (kind === 0) {
    // A wicker creel heaped with sods of turf for the fire.
    pc.rect(0, 10, w, h - 10, P.thatch)
    for (const y of [13, 17]) pc.hline(0, w - 1, y, P.thatchDark)
    for (let x = 0; x < w; x += 3) pc.vline(x, 10, h - 1, P.thatchDark)
    for (let x = 2; x < w - 3; x += 5) {
      pc.rect(x, 4 + (x % 2), 4, 6, P.patrickTurf)
      pc.hline(x, x + 3, 4 + (x % 2), P.patrickTurfLight)
      pc.vline(x + 3, 5, 9, P.patrickTurfDark)
    }
    return pc.outline(P.outline)
  }
  if (kind === 1) {
    // A fiddle case, stood against the wall, its lid open on the fiddle.
    pc.ellipse(w / 2, h - 7, 9, 6.5, P.patrickFiddleDark)
    pc.rect(w / 2 - 4, 2, 8, h - 10, P.patrickFiddleDark)
    pc.ellipse(w / 2, h - 7, 6, 4.5, P.patrickPaint[0])
    pc.ellipse(w / 2, h - 7, 3.5, 3.5, P.patrickFiddle)
    pc.vline(w / 2, 3, h - 6, P.patrickFiddleDark)
    pc.hline(w / 2 - 2, w / 2 + 1, h - 7, P.patrickSkin)
    return pc.outline(P.outline)
  }
  // A box of bunting and flags for the parade, the flags rolled on their sticks.
  pc.rect(0, 8, w, h - 8, P.barnTimber)
  pc.hline(0, w - 1, 8, P.barnTimberLight)
  pc.hline(0, w - 1, h - 1, P.barnTimberDark)
  for (let x = 1; x < w - 1; x++) pc.vline(x, 3 + (x % 3), 7, P.patrickTricolour[Math.floor(x / 3) % 3])
  pc.vline(w - 4, 0, 7, P.barnTimberLight)
  pc.vline(w - 7, 1, 7, P.barnTimberLight)
  return pc.outline(P.outline)
}

/**
 * The hearth, or the range: an open turf fire under a stone chimney breast with a crane and a pot,
 * and the cast-iron range with a kettle on it. Lit, the fire glows.
 */
function stove(variant) {
  const [w, h] = INTERIOR_SIZE.stove
  const pc = new PixelCanvas(w, h)
  const lit = variant % 2 === 1
  if (variant >> 1 === 1) {
    // The open hearth: a stone breast, the fire low on the flags, a pot on its crane.
    pc.rect(0, 0, w, h - 2, P.fieldstone)
    for (let y = 3; y < h - 2; y += 4) pc.hline(0, w - 1, y, P.fieldstoneDark)
    pc.rect(4, 14, w - 8, h - 16, P.interior)
    pc.rect(5, h - 7, w - 10, 3, P.patrickTurfDark)
    if (lit) {
      pc.rect(7, h - 10, w - 14, 3, P.flame)
      pc.rect(9, h - 11, w - 18, 2, P.flameTip)
    } else pc.rect(7, h - 8, w - 14, 1, P.ash)
    pc.hline(6, w - 6, 17, P.farmIron)
    pc.vline(w / 2, 17, 21, P.farmIron)
    pc.ellipse(w / 2, 24, 4, 3, P.farmIron)
    pc.rect(0, h - 2, w, 2, P.fieldstoneDark)
    pc.hline(0, w - 1, 12, P.fieldstoneLight)
    return pc.outline(P.outline)
  }
  pc.rect(6, 0, 5, 12, P.farmIron) // the flue
  pc.rect(7, 0, 2, 12, P.farmIronLight)
  pc.rect(1, 12, w - 2, h - 15, P.patrickPaint[0])
  pc.rect(1, 12, w - 2, 3, shade(P.patrickPaint[0], 0.2))
  pc.rect(3, 20, w - 6, 10, P.farmIron)
  if (lit) {
    pc.rect(5, 22, w - 10, 6, P.ember)
    pc.rect(8, 24, w - 16, 3, P.flame)
  }
  // A kettle on the range.
  pc.ellipse(16, 9, 3.5, 2.5, P.laborSteel)
  pc.px(19, 8, P.laborSteelDark)
  pc.hline(14, 18, 6, P.laborSteelDark)
  pc.rect(1, h - 3, w - 2, 3, P.farmIron)
  return pc.outline(P.outline)
}

/** A lamp: an oil lamp on its stand, or one hung from a bracket. */
function lamp(variant) {
  const [w, h] = INTERIOR_SIZE.lamp
  const pc = new PixelCanvas(w, h)
  const lit = variant % 2 === 1
  const hung = variant >> 1 === 1
  const top = hung ? 6 : h - 18
  pc.ellipse(7, h - 3, 6, 3, P.barnTimberDark)
  if (hung) {
    pc.rect(2, 3, 2, h - 5, P.barnTimber)
    pc.hline(2, 8, 3, P.farmIron)
    pc.vline(8, 3, top, P.farmIron)
  } else pc.rect(6, top + 12, 3, h - top - 14, P.patrickGoldDark)
  pc.ellipse(7.5, top + 7, 4, 5, lit ? P.windowLit : P.glass)
  if (lit) pc.ellipse(7.5, top + 7, 2, 3, P.windowLitCore)
  pc.rect(4, top + 11, 8, 2, P.patrickGold)
  pc.rect(5, top, 6, 2, P.patrickGold)
  pc.px(7, top - 1, P.patrickGoldDark)
  return pc.outline(P.outline)
}

/** The room's table: a cloth of green, a soda bread on a board and a jug of shamrock. */
function table() {
  const [w, h] = INTERIOR_SIZE.table
  const pc = new PixelCanvas(w, h)
  pc.rect(0, 6, w, 4, P.patrickPaint[0])
  pc.rect(0, 10, w, 3, shade(P.patrickPaint[0], -0.25))
  for (let x = 1; x < w; x += 3) pc.px(x, 13, shade(P.patrickPaint[0], -0.25))
  pc.rect(2, 13, 2, h - 13, P.barnTimberDark)
  pc.rect(w - 4, 13, 2, h - 13, P.barnTimberDark)
  // The soda bread: round, a cross cut in its top, on a board.
  pc.hline(4, 13, 5, P.barnTimberLight)
  pc.ellipse(8.5, 3, 3.5, 2.5, P.crust)
  pc.hline(7, 10, 2, P.crustDark)
  pc.vline(8, 1, 4, P.crustDark)
  // The jug, with a sprig in it.
  pc.rect(21, 1, 4, 5, P.patrickWhitewash)
  pc.vline(25, 2, 4, P.patrickWhitewashDark)
  pc.px(22, 0, P.shamrock)
  pc.px(23, 0, P.shamrockLight)
  return pc.outline(P.outline)
}

/** A plant: shamrock in a pot, a jar of daffodils, a bodhrán stood on its rim against the wall. */
function plant(variant) {
  const [w, h] = INTERIOR_SIZE.plant
  const pc = new PixelCanvas(w, h)
  const kind = variant % 3
  if (kind === 2) {
    // A bodhrán and its beater, leaning on the wall.
    pc.ellipse(11, h - 11, 10, 10, P.patrickFiddleDark)
    pc.ellipse(11, h - 11, 8, 8, P.patrickSkin)
    for (const [x, y] of [[11, h - 13], [10, h - 12], [12, h - 12]]) pc.px(x, y, P.shamrock)
    pc.px(11, h - 11, P.shamrockDark)
    pc.line(2, 2, 9, 12, P.barnTimberDark)
    return pc.outline(P.outline)
  }
  pc.rect(6, h - 10, 10, 10, kind ? P.patrickWhitewash : P.patrickFiddle)
  pc.hline(5, 16, h - 10, shade(kind ? P.patrickWhitewash : P.patrickFiddle, 0.15))
  if (kind === 0) {
    // A pot of shamrock, thick and low.
    for (let i = 0; i < 7; i++) {
      const x = 6 + (i * 5) % 10
      const y = h - 13 - (i % 3) * 3
      pc.px(x, y - 1, P.shamrockLight)
      pc.px(x - 1, y, P.shamrock)
      pc.px(x + 1, y, P.shamrock)
      pc.px(x, y, P.shamrockDark)
      pc.vline(x, y + 1, h - 11, P.shamrockDark)
    }
  } else {
    // A jar of daffodils.
    for (const dx of [-4, -1, 2, 5]) {
      pc.line(11, h - 10, 11 + dx, 6, P.shamrockDark)
      pc.rect(10 + dx, 3, 3, 3, P.patrickGold)
      pc.px(11 + dx, 4, P.patrickTricolour[2])
    }
  }
  return pc.outline(P.outline)
}

const DRAW = { floor: (v) => drawRoomFloor(MATERIALS, v), wall: (v) => drawRoomWall(MATERIALS, v), window, crate, stove, lamp, table, plant }

/** One piece of a room, or null for the ones the village draws just as well. */
export const drawPatrickInterior = (kind, variant) => (DRAW[kind] ? DRAW[kind](variant) : null)
