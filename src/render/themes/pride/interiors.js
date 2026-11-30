// Inside a Pride village's buildings: the community centre, the café, the dressing room behind the
// stage and the porch parlour (the rooms are in src/sim/interiors.js). A room still says what it
// always says about the work — the board, the files, the commits — so what is drawn here is what the
// room is made of and the few things in it that give the day away: bunting at the window, a box of
// hand flags waiting to be carried, the rainbow cake.
import { PALETTE as P, shade } from '../../sprites/palette.js'
import { PixelCanvas } from '../../sprites/pixel.js'
import { INTERIOR_SIZE, drawRoomFloor, drawRoomWall } from '../../sprites/interiors.js'
import { FLAGS, RAINBOW, drawFlag } from './banners.js'

/**
 * What each wall material (dims.wall: clapboard, brick, painted, stucco, fieldstone) is like
 * inside. @type {import('../../sprites/interiors.js').RoomMaterial[]}
 */
const MATERIALS = [
  // clapboard: scrubbed pine boards under white-painted ones
  { floor: [P.barnTimberLight, P.barnTimber], wall: [P.porchWhite, P.porchWhiteDark], floorPattern: 'plank', wallPattern: 'board' },
  // brick: quarry tiles under plastered brick
  { floor: [P.brick, P.brickDark], wall: [P.prideTrim, P.prideTrimDark], floorPattern: 'flag', wallPattern: 'brick' },
  // painted: dark boards under boards painted the colour of the rainbow's violet
  { floor: [P.barnTimber, P.barnTimberDark], wall: [P.pridePaint[2], P.pridePaint[1]], floorPattern: 'plank', wallPattern: 'board' },
  // stucco: tiles underfoot, the walls washed pale
  { floor: [P.stuccoDark, P.fieldstoneDark], wall: [P.stucco, P.stuccoDark], floorPattern: 'flag', wallPattern: 'speck' },
  // fieldstone: flags underfoot, fieldstone standing
  { floor: [P.fieldstoneLight, P.fieldstoneDark], wall: [P.fieldstone, P.fieldstoneDark], floorPattern: 'flag', wallPattern: 'speck' },
]

/** A window: four panes in a white frame, a small rainbow flag stood in a pot on the sill. */
function window(variant) {
  const [w, h] = INTERIOR_SIZE.window
  const pc = new PixelCanvas(w, h)
  const night = variant === 1
  pc.rect(1, 1, w - 2, h - 6, P.prideTrim)
  pc.rect(3, 3, w - 6, h - 10, night ? P.window : P.glass)
  if (night) pc.px(4, 4, P.windowShine)
  else {
    // Bunting seen through it by day: pennants strung across the sky in the rainbow's order.
    pc.hline(3, w - 4, h - 11, P.prideTrim)
    for (let x = 4, i = 0; x < w - 4; x += 2, i++) {
      const c = RAINBOW[i % RAINBOW.length]
      pc.px(x, h - 10, c)
      if (i % 2 === 0) pc.px(x, h - 9, c)
    }
  }
  pc.vline(w / 2, 3, h - 8, P.prideTrim)
  pc.hline(3, w - 4, (h - 6) / 2, P.prideTrim)
  pc.rect(0, h - 5, w, 2, P.barnTimberDark) // the sill
  // The flag on the sill, in its pot.
  pc.rect(10, h - 7, 3, 2, P.brick)
  pc.vline(11, h - 13, h - 8, P.porchWhiteDark)
  drawFlag(pc, 12, h - 13, 3, 3, 0)
  return pc.outline(P.outline)
}

/** What stands about the room: a box of hand flags, a bunch of balloons, a stack of placards. */
function crate(variant) {
  const [w, h] = INTERIOR_SIZE.crate
  const pc = new PixelCanvas(w, h)
  const kind = variant % 3
  if (kind === 0) {
    // A crate of hand flags waiting to be handed out, one of each flag standing in it.
    for (let i = 0; i < FLAGS.length; i++) {
      const x = 1 + Math.floor(i * 2.6)
      pc.vline(x, 4 + (i % 2) * 2, 13, P.porchWhiteDark)
      drawFlag(pc, x + 1, 2 + (i % 2) * 2, 3, 3, i)
    }
    pc.rect(0, 12, w, h - 12, P.barnTimber)
    for (const y of [12, 17]) pc.hline(0, w - 1, y, P.barnTimberLight)
    pc.vline(0, 12, h - 1, P.barnTimberDark)
    pc.vline(w - 1, 12, h - 1, P.barnTimberDark)
    return pc.outline(P.outline)
  }
  if (kind === 1) {
    // A bunch of balloons tied to a weight on the floor.
    const at = [[5, 5], [11, 3], [17, 6], [8, 10], [14, 9]]
    at.forEach(([x, y], i) => {
      pc.line(x, y + 3, w / 2, h - 4, P.porchWhiteDark)
      pc.ellipse(x + 0.5, y + 0.5, 3, 3.4, RAINBOW[i % RAINBOW.length])
      pc.px(x - 1, y - 1, P.prideWhite)
    })
    pc.rect(w / 2 - 3, h - 4, 6, 4, P.farmIron)
    pc.hline(w / 2 - 3, w / 2 + 2, h - 4, P.farmIronLight)
    return pc.outline(P.outline)
  }
  // Placards stacked against the wall for the march, a heart painted on the front one.
  pc.rect(2, 2, w - 6, h - 6, P.prideTrim)
  pc.rect(5, 4, w - 6, h - 8, P.porchWhite)
  pc.vline(w / 2, h - 4, h - 1, P.barnTimber)
  const cx = Math.floor(w / 2) + 1
  const cy = Math.floor(h / 2) - 1
  for (const [dx, dy] of [[-3, 0], [-2, -1], [-1, 0], [1, 0], [2, -1], [3, 0], [-3, 1], [3, 1], [-2, 2], [2, 2], [-1, 3], [1, 3], [0, 4], [0, 1], [-2, 1], [2, 1], [-1, 1], [1, 1], [-1, 2], [0, 2], [1, 2], [0, 3]]) {
    pc.px(cx + dx, cy + dy, RAINBOW[Math.min(RAINBOW.length - 1, dy + 1)])
  }
  return pc.outline(P.outline)
}

/**
 * A brick oven, or the range beside it. Lit, there is a glow at its mouth; the tall variant is a
 * cast-iron range with a pie on top.
 */
function stove(variant) {
  const [w, h] = INTERIOR_SIZE.stove
  const pc = new PixelCanvas(w, h)
  const lit = variant % 2 === 1
  if (variant >> 1 === 1) {
    // The brick oven: a domed mouth in a brick face, a peel leaning at its side.
    pc.rect(1, 6, w - 2, h - 9, P.brick)
    for (let y = 8; y < h - 4; y += 4) pc.hline(1, w - 2, y, P.brickDark)
    pc.rect(6, 14, w - 12, h - 20, lit ? P.flame : P.interior)
    pc.rect(8, 17, w - 16, h - 25, lit ? P.flameTip : P.ash)
    if (lit) pc.rect(10, 19, w - 20, 3, P.flameCore)
    pc.hline(5, w - 6, 13, P.brickDark)
    pc.rect(0, h - 3, w, 3, P.brickDark)
    pc.rect(9, 0, 6, 8, P.brick)
    pc.hline(8, 15, 0, P.brickDark)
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
  pieOnTop(pc, 12)
  pc.rect(1, h - 3, w - 2, 3, P.farmIron)
  return pc.outline(P.outline)
}

/** A pie cooling on top of the range. */
function pieOnTop(pc, y) {
  pc.rect(13, y - 3, 7, 3, P.crust)
  pc.hline(14, 18, y - 4, P.crustLight)
  pc.hline(13, 19, y - 1, P.crustDark)
}

/** A hurricane lantern: standing on its own foot, or hung off the crook of a post. */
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
  }
  pc.rect(4, top + 3, 8, 9, lit ? P.windowLit : P.glass)
  if (lit) pc.rect(6, top + 5, 4, 5, P.windowLitCore)
  pc.rect(3, top, 10, 3, P.pridePaint[1])
  pc.rect(3, top + 12, 10, 3, P.pridePaint[1])
  pc.vline(3, top + 3, top + 11, P.farmIron)
  pc.vline(12, top + 3, top + 11, P.farmIron)
  pc.px(8, top - 1, P.farmIron)
  return pc.outline(P.outline)
}

/** The room's table, laid with a cloth, a rainbow layer cake on it and a jug of punch at the end. */
function table(variant) {
  const [w, h] = INTERIOR_SIZE.table
  const pc = new PixelCanvas(w, h)
  pc.rect(0, 6, w, 4, P.linen)
  pc.rect(0, 10, w, 4, P.linenShade)
  for (let x = 0; x < w; x += 2) pc.px(x, 14, P.linenShade)
  pc.rect(2, 14, 2, h - 14, P.barnTimberDark)
  pc.rect(w - 4, 14, 2, h - 14, P.barnTimberDark)
  // The cake, cut: its layers showing in the rainbow's order where the slice came out.
  pc.rect(5, 0, 10, 6, P.prideTrim)
  RAINBOW.forEach((c, i) => pc.hline(11, 14, i, c))
  pc.hline(5, 14, 5, P.prideTrimDark)
  // The punch, pink in a glass jug.
  pc.rect(21, 1, 5, 5, P.glass)
  pc.rect(21, 3, 5, 3, P.transPink)
  pc.vline(26, 2, 4, P.glass)
  return pc.outline(P.outline)
}

/** A plant: rainbow flags in a pot, a jar of confetti, a pot of flowers in every colour. */
function plant(variant) {
  const [w, h] = INTERIOR_SIZE.plant
  const pc = new PixelCanvas(w, h)
  const kind = variant % 3
  pc.rect(6, h - 10, 10, 10, P.pridePaint[1])
  pc.hline(5, 16, h - 10, shade(P.pridePaint[1], 0.2))
  if (kind === 0) {
    for (const [dx, f] of [[-3, 1], [0, 0], [3, 2]]) {
      pc.line(11, h - 10, 11 + dx * 2, 4, P.porchWhiteDark)
      drawFlag(pc, 12 + dx * 2, 2, 3, 3, f)
    }
  } else if (kind === 1) {
    for (let i = 0; i < 9; i++) pc.px(6 + ((i * 5) % 10), 6 + ((i * 3) % 8), RAINBOW[i % RAINBOW.length])
  } else {
    pc.vline(11, 6, h - 10, P.vegLeafDark)
    for (const [i, [x, y]] of [[8, 7], [14, 6], [10, 3], [12, 9], [7, 11], [15, 12]].entries()) pc.ellipse(x + 0.5, y + 0.5, 2, 2, RAINBOW[i])
  }
  return pc.outline(P.outline)
}

const DRAW = { floor: (v) => drawRoomFloor(MATERIALS, v), wall: (v) => drawRoomWall(MATERIALS, v), window, crate, stove, lamp, table, plant }

/** One piece of a room, or null for the ones the village draws just as well. */
export const drawPrideInterior = (kind, variant) => (DRAW[kind] ? DRAW[kind](variant) : null)
