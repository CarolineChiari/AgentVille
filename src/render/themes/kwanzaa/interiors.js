// Inside a Kwanzaa village's buildings: the gathering room, the karamu room, the storeroom and the
// weaving room (the rooms are in src/sim/interiors.js). A room still says what it always says
// about the work — the board, the files, the commits — so what is drawn here is what the room is
// made of and the few things in it that give the week away: the kinara on the sill, the mkeka
// laid on the table with the unity cup on it, baskets of crops and a drum by the wall.
import { PALETTE as P, shade } from '../../sprites/palette.js'
import { PixelCanvas } from '../../sprites/pixel.js'
import { INTERIOR_SIZE, drawRoomFloor, drawRoomWall } from '../../sprites/interiors.js'

const [RED, BLACK, GREEN] = P.kwanzaaPaint
const CLOTH = [RED, BLACK, GREEN]

/**
 * What each wall material (dims.wall: brick, plaster, clapboard, timber, clay) is like inside.
 * @type {import('../../sprites/interiors.js').RoomMaterial[]}
 */
const MATERIALS = [
  // brick: quarry tiles under cream-painted brick
  { floor: [P.brick, P.brickDark], wall: [P.kwanzaaCream, P.kwanzaaCreamDark], floorPattern: 'flag', wallPattern: 'brick' },
  // plaster: flagstones under ochre plaster
  { floor: [P.fieldstoneLight, P.fieldstoneDark], wall: [P.kwanzaaOchre, P.kwanzaaOchreDark], floorPattern: 'flag', wallPattern: 'speck' },
  // clapboard: scrubbed pine under cream boards
  { floor: [P.barnTimberLight, P.barnTimber], wall: [P.kwanzaaCream, P.kwanzaaCreamDark], floorPattern: 'plank', wallPattern: 'board' },
  // timber: bare boards, walls and floor
  { floor: [P.barnTimber, P.barnTimberDark], wall: [P.barnTimberLight, P.barnTimber], floorPattern: 'plank', wallPattern: 'board' },
  // clay: a beaten earth floor under smoothed clay
  { floor: [P.clay, P.clayDark], wall: [P.clayLight, P.clay], floorPattern: 'flag', wallPattern: 'speck' },
]

/** A kinara seven candles wide about cx on row y, as on the buildings; `lit` gives each its flame. */
function kinara(pc, cx, y, lit) {
  pc.hline(cx - 6, cx + 6, y, P.kwanzaaWoodDark)
  pc.hline(cx - 6, cx + 6, y - 1, P.kwanzaaWood)
  for (let i = -3; i <= 3; i++) {
    const top = y - (i ? 4 : 5)
    pc.vline(cx + i * 2, top, y - 2, i < 0 ? RED : i > 0 ? GREEN : BLACK)
    if (lit) pc.px(cx + i * 2, top - 1, P.flameTip)
  }
}

/**
 * A window: four panes in a cream frame, and the kinara on its sill. Its candles burn in the lit
 * window after dark, which is the only one that means somebody is in.
 */
function window(variant) {
  const [w, h] = INTERIOR_SIZE.window
  const pc = new PixelCanvas(w, h)
  const night = variant === 1
  pc.rect(1, 1, w - 2, h - 6, P.kwanzaaPaint[4])
  pc.rect(3, 3, w - 6, h - 10, night ? P.window : P.glass)
  if (night) pc.px(4, 4, P.windowShine)
  pc.vline(w / 2, 3, h - 8, P.kwanzaaPaint[4])
  pc.hline(3, w - 4, (h - 6) / 2, P.kwanzaaPaint[4])
  pc.rect(0, h - 5, w, 2, P.barnTimberDark) // the sill
  kinara(pc, w / 2, h - 6, night)
  return pc.outline(P.outline)
}

/** What stands about the room: a basket of crops, a drum, a stack of gifts. */
function crate(variant) {
  const [w, h] = INTERIOR_SIZE.crate
  const pc = new PixelCanvas(w, h)
  const kind = variant % 3
  if (kind === 0) {
    // A basket of crops: woven straw, the harvest heaped over its rim.
    pc.rect(0, 8, w, h - 8, P.kwanzaaStraw)
    for (const y of [11, 15, 19]) pc.hline(0, w - 1, y, P.kwanzaaStrawDark)
    for (let x = 0; x < w; x += 4) pc.vline(x, 8, h - 1, P.kwanzaaStrawDark)
    pc.hline(0, w - 1, 8, P.kwanzaaStrawLight)
    for (let x = 2; x < w - 2; x += 4) {
      const c = [P.apple, P.squash, P.kwanzaaMango, P.vegLeaf, P.kwanzaaYam][(x >> 2) % 5]
      pc.ellipse(x + 1.5, 6, 2, 2, c)
      pc.px(x + 1, 5, shade(c, 0.3))
    }
    // Two ears of corn standing up at the back.
    for (const x of [w - 7, w - 4]) {
      pc.rect(x, 0, 2, 5, P.kernelGold)
      pc.px(x + 1, 2, P.kernelRed)
    }
    return pc.outline(P.outline)
  }
  if (kind === 1) {
    // A goblet drum standing on the floor: the skin laced down to a carved body.
    const cx = w / 2
    pc.rect(cx - 7, 1, 14, 2, P.kwanzaaHide)
    pc.rect(cx - 7, 3, 14, 7, P.kwanzaaWood)
    for (let x = cx - 6; x < cx + 7; x += 3) pc.line(x, 3, x + 1, 8, P.kwanzaaStrawLight)
    pc.vline(cx - 7, 3, 9, P.kwanzaaWoodLight)
    for (let y = 10; y < h - 4; y++) {
      const half = Math.max(3, 6 - (y - 10))
      pc.hline(cx - half, cx + half - 1, y, P.kwanzaaWood)
      pc.px(cx + half - 1, y, P.kwanzaaWoodDark)
    }
    pc.rect(cx - 5, h - 4, 10, 4, P.kwanzaaWood)
    pc.hline(cx - 5, cx + 4, h - 1, P.kwanzaaWoodDark)
    pc.hline(cx - 5, cx + 4, h - 4, P.kwanzaaPaint[3])
    return pc.outline(P.outline)
  }
  // Gifts made by hand, wrapped and stacked: straw paper, a cord of red or of green.
  pc.rect(1, 10, w - 2, h - 10, P.kwanzaaStraw)
  pc.hline(1, w - 2, 10, P.kwanzaaStrawLight)
  pc.vline(w / 2, 10, h - 1, GREEN)
  pc.hline(1, w - 2, 15, GREEN)
  pc.rect(5, 2, 13, 8, P.kwanzaaCream)
  pc.hline(5, 17, 2, P.kwanzaaCreamLight)
  pc.vline(11, 2, 9, RED)
  pc.hline(5, 17, 5, RED)
  pc.px(10, 1, RED)
  pc.px(12, 1, RED)
  return pc.outline(P.outline)
}

/**
 * A cast-iron range with a pot on it, or a clay oven. Lit, there is a glow at its mouth.
 */
function stove(variant) {
  const [w, h] = INTERIOR_SIZE.stove
  const pc = new PixelCanvas(w, h)
  const lit = variant % 2 === 1
  if (variant >> 1 === 1) {
    // The clay oven: a domed mouth in a smoothed clay face, its flue up the wall.
    pc.rect(1, 6, w - 2, h - 9, P.clay)
    pc.hline(1, w - 2, 6, P.clayLight)
    pc.rect(6, 14, w - 12, h - 20, lit ? P.flame : P.interior)
    pc.rect(8, 17, w - 16, h - 25, lit ? P.flameTip : P.ash)
    if (lit) pc.rect(10, 19, w - 20, 3, P.flameCore)
    pc.hline(5, w - 6, 13, P.clayDark)
    pc.rect(0, h - 3, w, 3, P.clayDark)
    pc.rect(9, 0, 6, 8, P.clay)
    pc.hline(8, 15, 0, P.clayDark)
    return pc.outline(P.outline)
  }
  pc.rect(6, 0, 5, 12, P.farmIron) // the flue
  pc.rect(7, 0, 2, 12, P.farmIronLight)
  pc.rect(1, 12, w - 2, h - 15, P.farmIron)
  pc.rect(1, 12, w - 2, 3, P.farmIronLight)
  pc.rect(3, 20, w - 6, 10, shade(P.farmIron, -0.3))
  if (lit) {
    pc.rect(5, 22, w - 10, 6, P.ember)
    pc.rect(8, 24, w - 16, 3, P.flame)
  }
  // The pot for the feast, on top of the range.
  pc.rect(13, 7, 8, 5, P.clayDark)
  pc.hline(12, 21, 7, P.clay)
  pc.px(12, 9, P.clayDark)
  pc.px(21, 9, P.clayDark)
  pc.rect(1, h - 3, w - 2, 3, P.farmIron)
  return pc.outline(P.outline)
}

/** A lantern: standing on its own foot, or hung off the crook of a post. */
function lamp(variant) {
  const [w, h] = INTERIOR_SIZE.lamp
  const pc = new PixelCanvas(w, h)
  const lit = variant % 2 === 1
  const hung = variant >> 1 === 1
  const top = hung ? 6 : h - 18
  pc.ellipse(7, h - 3, 6, 3, P.kwanzaaWoodDark)
  if (hung) {
    pc.rect(2, 3, 2, h - 5, P.kwanzaaWood)
    pc.hline(2, 8, 3, P.farmIron)
    pc.vline(8, 3, top, P.farmIron)
  }
  pc.rect(4, top + 3, 8, 9, lit ? P.windowLit : P.glass)
  if (lit) pc.rect(6, top + 5, 4, 5, P.windowLitCore)
  pc.rect(3, top, 10, 3, P.kwanzaaWood)
  pc.rect(3, top + 12, 10, 3, P.kwanzaaWood)
  pc.vline(3, top + 3, top + 11, P.farmIron)
  pc.vline(12, top + 3, top + 11, P.farmIron)
  pc.px(8, top - 1, P.farmIron)
  return pc.outline(P.outline)
}

/** The room's table: the mkeka laid on it, the unity cup at one end and a bowl of crops at the other. */
function table() {
  const [w, h] = INTERIOR_SIZE.table
  const pc = new PixelCanvas(w, h)
  pc.rect(0, 6, w, 4, P.kwanzaaStrawLight)
  pc.rect(0, 10, w, 4, P.kwanzaaStraw)
  for (let x = 0; x < w; x++) pc.px(x, 7 + (x % 2), P.kwanzaaStrawDark)
  for (let x = 0; x < w; x++) pc.px(x, 12, CLOTH[Math.floor(x / 3) % 3])
  for (let x = 1; x < w; x += 2) pc.px(x, 14, P.kwanzaaStrawDark)
  pc.rect(2, 14, 2, h - 14, P.barnTimberDark)
  pc.rect(w - 4, 14, 2, h - 14, P.barnTimberDark)
  // The cup.
  pc.rect(5, 1, 5, 2, P.kwanzaaWood)
  pc.hline(5, 9, 1, P.kwanzaaWoodLight)
  pc.vline(7, 3, 4, P.kwanzaaWoodDark)
  pc.hline(6, 8, 5, P.kwanzaaWood)
  // The bowl of crops.
  pc.hline(20, 28, 4, P.kwanzaaWood)
  pc.hline(21, 27, 5, P.kwanzaaWoodDark)
  for (const [x, c] of [[21, P.apple], [22, P.apple], [23, P.kwanzaaMango], [24, P.kwanzaaMango], [25, P.vegLeaf], [26, P.squash], [27, P.squash]]) pc.px(x, 3, c)
  for (const [x, c] of [[22, P.squash], [23, P.apple], [24, P.apple], [25, P.kwanzaaMango], [26, P.kwanzaaMango]]) pc.px(x, 2, c)
  return pc.outline(P.outline)
}

/** A plant: a broad-leaved one in a clay pot, a jar of ears of corn, a bundle of straw for weaving. */
function plant(variant) {
  const [w, h] = INTERIOR_SIZE.plant
  const pc = new PixelCanvas(w, h)
  const kind = variant % 3
  pc.rect(6, h - 10, 10, 10, P.clay)
  pc.hline(5, 16, h - 10, P.clayLight)
  pc.hline(6, 15, h - 6, P.clayDark)
  if (kind === 0) {
    // Broad leaves on long stalks, a pale rib down each.
    for (const [dx, top] of [[-4, 6], [0, 1], [4, 5]]) {
      pc.line(11, h - 10, 11 + dx, top + 4, P.vegLeafDark)
      pc.ellipse(11 + dx, top + 3, 3, 3.5, P.vegLeaf)
      pc.vline(11 + dx, top + 1, top + 5, P.vegLeafLight)
    }
  } else if (kind === 1) {
    // Ears of corn stood in the jar, one for each child of the house.
    for (const [dx, top] of [[-4, 5], [0, 2], [4, 6]]) {
      pc.rect(10 + dx, top, 3, h - 10 - top, P.kernelGold)
      for (let y = top + 1; y < h - 11; y += 2) pc.px(10 + dx + ((y + dx) % 3 + 3) % 3, y, P.kernelRed)
      pc.px(10 + dx, h - 11, P.husk)
      pc.px(12 + dx, h - 11, P.huskDark)
    }
  } else {
    // A bundle of straw bound with a red cord, waiting to be woven.
    for (const dx of [-4, -2, 0, 2, 4]) {
      pc.line(11, h - 10, 11 + dx, 3, P.kwanzaaStrawDark)
      pc.rect(10 + dx, 1, 2, 3, P.kwanzaaStrawLight)
    }
    pc.hline(8, 14, h - 14, RED)
  }
  return pc.outline(P.outline)
}

const DRAW = { floor: (v) => drawRoomFloor(MATERIALS, v), wall: (v) => drawRoomWall(MATERIALS, v), window, crate, stove, lamp, table, plant }

/** One piece of a room, or null for the ones the village draws just as well. */
export const drawKwanzaaInterior = (kind, variant) => (DRAW[kind] ? DRAW[kind](variant) : null)
