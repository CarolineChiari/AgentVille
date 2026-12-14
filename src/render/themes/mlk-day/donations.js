// Finished work on MLK Day: a donation laid on the table, where the village grows a flower. Each
// kind of work is a different gift (mittens for a bug fix, a seedling for a feature, folded blankets
// for a refactor, a book for docs, a can of soup for tests, a pot of paint for design, a toolbox for
// infrastructure, a crate of apples for data, a flask of cocoa for performance, a scarf for a
// review, a candle in a jar for research, a card for anything else). They keep everything a flower
// says: what it is says what kind of work it was, the colour of its wool, cover or label is the
// pull request's, a white one is an unlabeled PR, and an open PR's is not given yet: the same thing
// dull and grey with a touch of its colour.
//
// Its size and how tall it stands come from the flower kind's own `size` and `stem`, so the kinds
// within a work type differ from each other as the village's daisies do.
import { PALETTE as P, shade } from '../../sprites/palette.js'
import { PixelCanvas } from '../../sprites/pixel.js'
import { FLOWER_H, FLOWER_W } from '../../sprites/flowers.js'
import { FLOWER_KINDS } from '../../../sim/flowers.js'

/** The spot the renderer puts on the ground, and the column everything stands on. */
const CX = 4
const BASE = 11
/** How far above the table the middle stands, by the flower kind's stem. */
const LIFT = { tall: 6, mid: 5, short: 4 }
/** How big it is, by the flower kind's size. */
const R = { s: 2, m: 2, l: 3 }
const CREAM = P.mlkPaint[7]

/**
 * Each kind of work has its own gift. `c` is its colour (the pull request's, or held back to grey
 * while it is open), `cy` the middle and `r` the half-width; every one is drawn between (CX - 4)
 * and (CX + 4), so none leans off the 9 px canvas. `given` is false while it is still an open PR.
 */
const GIFTS = {
  // A bug fix is a pair of mittens, side by side, cuffs ribbed in cream.
  fix(pc, c, cy, r) {
    for (const x of [CX - 4, CX + 1]) {
      pc.rect(x, cy - r + 1, 3, BASE - cy + r - 3, c)
      pc.px(x, cy - r + 1, shade(c, 0.25))
      pc.hline(x, x + 2, BASE - 2, CREAM)
      pc.hline(x, x + 2, BASE - 1, shade(CREAM, -0.15))
    }
    pc.px(CX - 1, cy, c)
    pc.px(CX + 4, cy, c)
  },
  // A new feature is a seedling in a pot: the pot the PR's colour, two leaves up out of the soil.
  feature(pc, c, cy, r) {
    pc.rect(CX - 2, BASE - 4, 5, 4, c)
    pc.hline(CX - 3, CX + 3, BASE - 4, shade(c, 0.3))
    pc.hline(CX - 2, CX + 2, BASE - 3, P.soil)
    pc.vline(CX, cy - r + 1, BASE - 4, P.vegLeafDark)
    pc.rect(CX - 3, cy - r, 3, 2, P.crop)
    pc.rect(CX + 1, cy - r + 1, 3, 2, P.crop)
    pc.px(CX - 3, cy - r, P.vegLeafDark)
  },
  // A refactor is a stack of folded blankets, the PR's colour and cream laid in turn.
  refactor(pc, c, cy, r) {
    const top = cy - r + 1
    for (let y = top, i = 0; y <= BASE - 1; y += 2, i++) {
      const col = i % 2 ? CREAM : c
      pc.hline(CX - 3, CX + 3, y, col)
      if (y + 1 <= BASE - 1) pc.hline(CX - 3, CX + 3, y + 1, shade(col, -0.2))
    }
  },
  // Docs are a book stood on its edge, the cover the PR's colour, the pages showing at the top.
  docs(pc, c, cy, r) {
    pc.rect(CX - 2, cy - r, 5, BASE - cy + r, c)
    pc.vline(CX - 2, cy - r, BASE - 1, shade(c, -0.3))
    pc.hline(CX - 1, CX + 2, cy - r, P.paper)
    pc.hline(CX, CX + 1, cy, CREAM)
  },
  // Tests are a can of soup, its label the PR's colour.
  test(pc, c, cy) {
    pc.rect(CX - 2, cy, 5, BASE - cy, P.mlkTin)
    pc.rect(CX - 2, cy + 1, 5, BASE - cy - 2, c)
    pc.hline(CX - 2, CX + 2, cy, P.mlkSnow)
    pc.vline(CX + 2, cy, BASE - 1, P.mlkTinDark)
    pc.px(CX - 1, cy + 2, shade(c, 0.35))
  },
  // Design work is a pot of paint, the paint the PR's colour, a brush across its rim.
  ui(pc, c, cy) {
    pc.rect(CX - 3, cy + 1, 7, BASE - cy - 1, P.mlkTin)
    pc.hline(CX - 3, CX + 3, cy + 1, c)
    pc.rect(CX - 3, cy + 2, 7, 2, c)
    pc.vline(CX + 3, cy + 1, BASE - 1, P.mlkTinDark)
    pc.line(CX - 1, cy + 1, CX + 2, cy - 3, P.barnTimberLight)
    pc.px(CX + 3, cy - 4, c)
  },
  // Infrastructure is a toolbox: the box the PR's colour, a steel handle on top.
  infra(pc, c, cy) {
    pc.rect(CX - 4, cy + 1, 9, BASE - cy - 1, c)
    pc.hline(CX - 4, CX + 4, cy + 1, shade(c, 0.3))
    pc.hline(CX - 4, CX + 4, cy + 3, shade(c, -0.3))
    pc.hline(CX - 1, CX + 1, cy - 1, P.mlkTinDark)
    pc.px(CX - 2, cy, P.mlkTinDark)
    pc.px(CX + 2, cy, P.mlkTinDark)
    pc.px(CX, cy + 3, P.mlkTin)
  },
  // Data is a crate of apples, a band of the PR's colour stencilled on it.
  data(pc, c, cy) {
    pc.rect(CX - 4, cy + 1, 9, BASE - cy - 1, P.barnTimber)
    pc.hline(CX - 4, CX + 4, cy + 3, c)
    pc.hline(CX - 4, CX + 4, BASE - 1, P.barnTimberDark)
    for (const x of [CX - 3, CX - 1, CX + 1, CX + 3]) {
      pc.px(x, cy, P.apple)
      pc.px(x, cy - 1, x === CX - 1 ? P.vegLeafDark : P.apple)
    }
  },
  // Performance is a flask of cocoa, the flask the PR's colour; steam rises from its cup once given.
  perf(pc, c, cy, r, given) {
    pc.rect(CX - 2, cy - 1, 4, BASE - cy + 1, c)
    pc.vline(CX + 1, cy - 1, BASE - 1, shade(c, -0.3))
    pc.rect(CX - 2, cy - 3, 4, 2, P.mlkTinDark)
    pc.rect(CX + 2, BASE - 3, 2, 3, CREAM)
    pc.px(CX + 2, BASE - 3, given ? P.mlkCocoa : CREAM)
    if (!given) return
    pc.px(CX + 3, BASE - 5, P.mlkSnow)
    pc.px(CX + 2, BASE - 6, P.mlkSnow)
  },
  // A review is a scarf, folded over a peg, striped in the PR's colour and cream, its ends fringed.
  review(pc, c, cy, r) {
    pc.vline(CX, cy - r, BASE - 1, P.barnTimber)
    for (let y = cy - r + 1; y <= BASE - 2; y++) {
      const col = (y >> 1) % 2 ? CREAM : c
      pc.px(CX - 2, y, col)
      pc.px(CX - 1, y, col)
      pc.px(CX + 1, y + 1 > BASE - 2 ? y : y + 1, col)
      pc.px(CX + 2, y + 1 > BASE - 2 ? y : y + 1, col)
    }
    pc.px(CX - 2, BASE - 1, c)
    pc.px(CX + 2, BASE - 1, c)
  },
  // Research is a candle in a jar, the jar's band the PR's colour; lit once it is given.
  research(pc, c, cy, r, given) {
    pc.rect(CX - 2, cy, 5, BASE - cy, P.glassLight)
    pc.rect(CX - 1, cy + 2, 3, BASE - cy - 2, CREAM)
    pc.hline(CX - 2, CX + 2, cy + 1, c)
    pc.vline(CX, cy, cy + 1, P.barnTimberDark)
    if (!given) return
    pc.px(CX, cy - 1, P.flameTip)
    pc.px(CX, cy - 2, P.flameCore)
  },
  // Anything else is a card with a heart on it, stood up, the card the PR's colour.
  misc(pc, c, cy) {
    pc.rect(CX - 3, cy - 1, 7, BASE - cy + 1, c)
    pc.vline(CX + 3, cy - 1, BASE - 1, shade(c, -0.3))
    pc.px(CX - 1, cy + 1, CREAM)
    pc.px(CX + 1, cy + 1, CREAM)
    pc.hline(CX - 1, CX + 1, cy + 2, CREAM)
    pc.px(CX, cy + 3, CREAM)
  },
}

/**
 * One finished thread's donation, for FLOWER_KINDS[kind], the size of a flower and on the flower's spot.
 * @param {number} kind  into FLOWER_KINDS
 * @param {number} stage 0 just planted · 1 not given yet (an open PR) · 2 given
 * @param {string} color its colour, the pull request's
 */
export function drawFinished(kind, stage, color) {
  const k = FLOWER_KINDS[kind] || FLOWER_KINDS[0]
  const pc = new PixelCanvas(FLOWER_W, FLOWER_H)
  // A cloth laid under it, always: it is what marks the spot the renderer picks it by.
  pc.hline(CX - 3, CX + 3, BASE, CREAM)
  pc.px(CX - 3, BASE, shade(CREAM, -0.2))
  pc.px(CX + 3, BASE, shade(CREAM, -0.2))
  if (stage <= 0) {
    // Just planted: a tag on the cloth saying something is coming.
    pc.rect(CX - 1, BASE - 2, 3, 2, P.paper)
    pc.px(CX, BASE - 3, P.mlkLaneDark)
    return pc.outline(P.outline)
  }
  const r = R[k.size] ?? R.m
  const cy = BASE - (LIFT[k.stem] ?? LIFT.mid) - (k.size === 'l' ? 1 : 0)
  // Not given yet, the same shape in dull grey with a touch of its colour coming through, so an
  // open PR reads as not done at a glance rather than merely as a darker gift.
  const unripe = stage < 2
  const c = unripe ? P.ash : color
  const draw = GIFTS[k.work] || GIFTS.misc
  draw(pc, c, cy, r, !unripe)
  if (unripe) pc.px(CX, cy + 1, color)
  return pc.outline(P.outline)
}
