// Finished work at Kwanzaa: mazao, the crops, in a bowl on the harvest mat where the village grows
// a flower. The crops stand for what the work of everybody together brought in, which is what a
// finished thread is. Each kind of work is a different crop (a yam for a bug fix, an ear of corn
// for a feature, plantains for a refactor, a calabash for docs, okra for tests, a mango for
// design, a squash for infrastructure, black-eyed peas for data, peppers for performance, collard
// greens for a review, a coconut for research, oranges for the rest). They keep everything a
// flower says: what it is says what kind of work it was, the colour of its bowl is the pull
// request's, a white bowl is an unlabeled PR, and an open PR's is not ripe yet: the same crop, grey
// in a grey bowl, with a touch of its colour.
//
// How high it is heaped comes from the flower kind's own `size` and `stem`, so the kinds within a
// work type differ from each other as the village's daisies do.
import { PALETTE as P, shade } from '../../sprites/palette.js'
import { PixelCanvas } from '../../sprites/pixel.js'
import { FLOWER_H, FLOWER_W } from '../../sprites/flowers.js'
import { FLOWER_KINDS } from '../../../sim/flowers.js'

/** The spot the renderer puts on the ground, and the column everything stands on. */
const CX = 4
const BASE = 11
/** The row the crop rests on: the bowl takes the three below it. */
const BOT = BASE - 3
/** How many rows of crop there are above that one, by the flower kind's size, and one more on a tall stem. */
const HEAP = { s: 3, m: 4, l: 5 }

/**
 * Each kind of work has its own crop, drawn between rows `top` and BOT and between (CX - 3) and
 * (CX + 3), so none leans off the 9 px canvas. `ink(colour, dark)` is the colour to use: itself
 * when the crop is ripe, grey (darker where `dark`) while it is not.
 */
const CROPS = {
  // A bug fix is a yam: a rough brown tuber lying across the bowl, darker where the soil still clings.
  fix(pc, top, ink) {
    const y0 = Math.max(top, BOT - 3)
    pc.rect(CX - 2, y0 + 1, 5, BOT - y0, ink(P.kwanzaaYam))
    pc.hline(CX - 1, CX + 2, y0, ink(P.kwanzaaYam))
    pc.hline(CX - 3, CX + 3, BOT, ink(P.kwanzaaYam))
    pc.px(CX - 1, y0 + 1, ink(P.kwanzaaYamDark, true))
    pc.px(CX + 1, BOT - 1, ink(P.kwanzaaYamDark, true))
    pc.px(CX + 3, BOT, ink(P.kwanzaaYamDark, true))
    for (let y = top; y < y0; y++) pc.px(CX + 2, y, ink(P.kwanzaaYamDark, true))
  },
  // A new feature is an ear of corn, standing in its husk: gold kernels with a dark red one among them.
  feature(pc, top, ink) {
    pc.rect(CX - 1, top + 1, 3, BOT - top, ink(P.kernelGold))
    pc.px(CX, top, ink(P.kernelGold))
    for (let y = top + 1; y <= BOT; y += 2) pc.px(CX - 1 + ((y - top) % 3), y, ink(P.kernelRed, true))
    for (const dx of [-2, 2]) {
      pc.vline(CX + dx, BOT - 2, BOT, ink(P.husk))
      pc.px(CX + dx * 1.5, BOT - 3, ink(P.huskDark, true))
    }
  },
  // A refactor is a hand of plantains: three fingers hanging from one dark stalk.
  refactor(pc, top, ink) {
    pc.hline(CX - 2, CX + 2, top + 1, ink(P.vegLeafDark, true))
    pc.px(CX, top, ink(P.vegLeafDark, true))
    for (const dx of [-3, 0, 3]) {
      pc.vline(CX + dx, top + 2, BOT, ink(P.appleGreen))
      pc.vline(CX + dx + (dx > 0 ? -1 : 1), top + 2, BOT - 1, ink(P.kernelGold))
      pc.px(CX + dx, BOT, ink(P.vegLeafDark, true))
    }
  },
  // Docs are a calabash: a bottle gourd, a narrow neck over a round belly.
  docs(pc, top, ink) {
    const belly = BOT - 2
    pc.rect(CX - 2, belly, 5, 3, ink(P.squash))
    pc.hline(CX - 3, CX + 3, belly + 1, ink(P.squash))
    pc.vline(CX, top, belly - 1, ink(P.squash))
    pc.vline(CX + 1, top + 1, belly - 1, ink(P.squashDark, true))
    pc.px(CX, top, ink(P.kwanzaaWoodDark, true))
    pc.px(CX + 2, BOT, ink(P.squashDark, true))
    pc.px(CX - 1, belly, ink(P.hayLight))
  },
  // Tests are okra: slender green pods fanned out, ridged, each ending in a point.
  test(pc, top, ink) {
    for (const dx of [-3, -1, 1, 3]) {
      pc.line(CX + Math.sign(dx), BOT, CX + dx, top + 1, ink(P.kwanzaaOkra))
      pc.px(CX + dx, top, ink(P.vegLeafDark, true))
    }
    pc.hline(CX - 1, CX + 1, BOT, ink(P.vegLeafDark, true))
  },
  // Design work is a mango: round and gold, a red blush on its shoulder and a leaf still on the stalk.
  ui(pc, top, ink) {
    const cy = (top + 1 + BOT) / 2
    pc.ellipse(CX, cy, 3.2, (BOT - top) / 2, ink(P.kwanzaaMango))
    pc.px(CX - 1, Math.ceil(cy) - 1, ink(P.apple, true))
    pc.px(CX - 2, Math.ceil(cy), ink(P.apple, true))
    pc.px(CX + 1, BOT, ink(P.squashDark, true))
    pc.px(CX, top, ink(P.kwanzaaWoodDark, true))
    pc.px(CX + 1, top, ink(P.vegLeaf))
    pc.px(CX + 2, top, ink(P.vegLeaf))
  },
  // Infrastructure is a squash: squat and ribbed, as wide as the bowl, a stub of green stalk on top.
  infra(pc, top, ink) {
    const y0 = Math.max(top + 1, BOT - 3)
    pc.rect(CX - 3, y0 + 1, 7, BOT - y0, ink(P.pumpkin))
    pc.hline(CX - 2, CX + 2, y0, ink(P.pumpkin))
    for (const dx of [-2, 1]) pc.vline(CX + dx, y0 + 1, BOT, ink(P.squashDark, true))
    for (let y = top; y < y0; y++) pc.px(CX, y, ink(P.vegLeafDark, true))
    pc.px(CX + 1, y0 - 1 < top ? top : y0 - 1, ink(P.vegLeafDark, true))
  },
  // Data is black-eyed peas: a heap of pale beans, each with its dark eye.
  data(pc, top, ink) {
    for (let y = top; y <= BOT; y++) {
      const half = Math.min(3, 1 + Math.floor(((y - top) * 3) / Math.max(1, BOT - top)))
      for (let x = CX - half; x <= CX + half; x++) pc.px(x, y, (x + y * 2) % 3 === 0 ? ink(P.kwanzaaPaint[1], true) : ink(P.linen))
    }
  },
  // Performance is peppers: two red chillies crossed, their green stalks up.
  perf(pc, top, ink) {
    pc.line(CX - 3, BOT, CX + 2, top + 1, ink(P.kwanzaaPaint[0]))
    pc.line(CX + 3, BOT, CX - 2, top + 1, ink(P.kwanzaaRedLight))
    pc.px(CX - 2, BOT, ink(P.kwanzaaPaint[0]))
    pc.px(CX + 2, BOT, ink(P.kwanzaaRedLight))
    pc.px(CX + 2, top, ink(P.vegLeafDark, true))
    pc.px(CX - 2, top, ink(P.vegLeafDark, true))
  },
  // A review is collard greens: broad dark leaves in a bunch, a pale rib down each.
  review(pc, top, ink) {
    for (let y = top; y <= BOT; y++) {
      const half = y >= BOT - 1 ? 1 : y === top ? 2 : 3
      pc.hline(CX - half, CX + half, y, ink(P.vegLeafDark, true))
    }
    for (const dx of [-2, 0, 2]) pc.vline(CX + dx, top + 1, BOT - 2, ink(P.vegLeafLight))
    pc.vline(CX, BOT - 1, BOT, ink(P.vegLeafLight))
  },
  // Research is a coconut: a rough brown ball with its three eyes.
  research(pc, top, ink) {
    const cy = (Math.max(top, BOT - 4) + BOT) / 2
    pc.ellipse(CX, cy, 3.2, 2.6, ink(P.kwanzaaCoconut, true))
    pc.px(CX - 1, Math.floor(cy), ink(P.kwanzaaWoodLight))
    pc.px(CX + 1, Math.floor(cy), ink(P.kwanzaaWoodLight))
    pc.px(CX, Math.floor(cy) + 1, ink(P.kwanzaaWoodLight))
    for (let y = top; y < Math.max(top, BOT - 4); y++) pc.px(CX, y, ink(P.husk))
  },
  // Odds and ends are oranges, stacked: two side by side and one on top.
  misc(pc, top, ink) {
    const y0 = Math.max(top, BOT - 4)
    for (const [x, y] of [[CX - 3, BOT - 2], [CX + 1, BOT - 2], [CX - 1, y0]]) {
      pc.rect(x, y, 3, 3, ink(P.kwanzaaMango))
      pc.px(x, y, ink(P.hayLight))
      pc.px(x + 2, y + 2, ink(P.squashDark, true))
    }
    for (let y = top; y < y0; y++) pc.px(CX, y, ink(P.vegLeaf))
  },
}

/**
 * One finished thread's crop, for FLOWER_KINDS[kind], the size of a flower and on the flower's spot.
 * @param {number} kind  into FLOWER_KINDS
 * @param {number} stage 0 just planted · 1 not ripe yet (an open PR) · 2 brought in
 * @param {string} color its colour, the pull request's
 */
export function drawFinished(kind, stage, color) {
  const k = FLOWER_KINDS[kind] || FLOWER_KINDS[0]
  const pc = new PixelCanvas(FLOWER_W, FLOWER_H)
  if (stage <= 0) {
    // Just planted: a seedling in a ring of straw, nothing brought in yet. The ring is what marks
    // the spot the renderer picks it by.
    pc.hline(CX - 2, CX + 2, BASE, P.kwanzaaStrawLight)
    pc.px(CX - 2, BASE, P.kwanzaaStrawDark)
    pc.px(CX + 2, BASE, P.kwanzaaStrawDark)
    pc.vline(CX, BASE - 2, BASE - 1, P.vegLeafDark)
    pc.px(CX - 1, BASE - 3, P.vegLeaf)
    pc.px(CX + 1, BASE - 2, P.vegLeafLight)
    return pc.outline(P.outline)
  }
  // Not ripe yet, the same shape in dull grey with a touch of its colour coming through, so an
  // open PR reads as not done at a glance rather than merely as a darker crop.
  const ripe = stage >= 2
  const c = ripe ? color : P.ash
  const ink = ripe ? (colour) => colour : (colour, dark) => (dark ? shade(P.ash, -0.3) : P.ash)
  const top = BOT - (HEAP[k.size] ?? HEAP.m) - (k.stem === 'tall' ? 1 : 0)
  ;(CROPS[k.work] || CROPS.misc)(pc, top, ink)
  // The bowl: a pale rim, its belly, and a narrower foot on the mat.
  pc.hline(CX - 3, CX + 3, BASE - 2, shade(c, 0.35))
  pc.hline(CX - 3, CX + 3, BASE - 1, c)
  pc.hline(CX - 2, CX + 2, BASE, shade(c, -0.3))
  if (!ripe) pc.px(CX, BASE - 1, color)
  return pc.outline(P.outline)
}
