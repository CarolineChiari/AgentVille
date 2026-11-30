// Finished work at Pride: small flags planted in rows along the plot's flag row, where the village
// grows a flower, the way the construction site plants survey flags. They keep everything a flower
// says: the flag's shape says what kind of work it was (a plain flag for a bug fix, a swallowtail
// for a feature, a heart flag for a review), its cloth is the pull request's colour, a white one is
// an unlabeled PR, and an open PR's is still furled round its pole: grey, with a touch of its colour.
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
/** How far above the soil the cloth's top stands, by the flower kind's stem. */
const LIFT = { tall: 8, mid: 7, short: 6 }
/** How deep the cloth is, by the flower kind's size. */
const R = { s: 2, m: 3, l: 4 }
const POLE = P.porchWhiteDark

/** A pole at column x from row `top` to the soil, a gold ball on it. */
function pole(pc, x, top) {
  pc.vline(x, top, BASE, POLE)
  pc.px(x, top - 1, P.starGold)
}

/**
 * Each kind of work has its own flag. `c` is its colour (the pull request's, or grey while it is
 * open), `top` the cloth's top row and `r` its depth; every one is drawn between (CX - 4) and
 * (CX + 4), so none leans off the 9 px canvas.
 */
const FLAGS = {
  // A bug fix is a plain flag on its pole.
  fix(pc, c, top, r) {
    pole(pc, CX - 2, top)
    pc.rect(CX - 1, top, 5, r, c)
    pc.hline(CX - 1, CX + 3, top, shade(c, 0.25))
  },
  // A new feature is a swallowtail: the fly cut into two tails.
  feature(pc, c, top, r) {
    pole(pc, CX - 2, top)
    pc.rect(CX - 1, top, 4, r + 1, c)
    pc.px(CX + 3, top, c)
    pc.px(CX + 3, top + r, c)
    pc.px(CX + 4, top, shade(c, -0.15))
    pc.px(CX + 4, top + r, shade(c, -0.15))
  },
  // A refactor is a pennant: a long triangle narrowing to a point.
  refactor(pc, c, top, r) {
    pole(pc, CX - 2, top)
    for (let i = 0; i <= 5; i++) {
      const h = Math.max(0, Math.round((r + 1) * (1 - i / 6)))
      const y0 = top + Math.floor((r + 1 - h) / 2)
      if (h) pc.vline(CX - 1 + i, y0, y0 + h - 1, i === 0 ? shade(c, 0.2) : c)
    }
  },
  // Docs are a banner hung from a crossbar, long and narrow, its hem notched.
  docs(pc, c, top, r) {
    pole(pc, CX, top)
    pc.hline(CX - 3, CX + 3, top, P.barnTimberDark)
    pc.rect(CX - 2, top + 1, 5, r + 2, c)
    pc.px(CX - 2, top + r + 3, c)
    pc.px(CX + 2, top + r + 3, c)
    pc.vline(CX, top + 1, top + r + 1, shade(c, 0.2))
  },
  // Tests are a trio of hand flags in a bunch, their sticks fanned.
  test(pc, c, top) {
    // Each flag flies to the right of its stick's tip, so the bunch never reads as an arrow.
    for (const [dx, dy] of [[-4, 2], [-1, 0], [2, 2]]) {
      pc.line(CX, BASE, CX + dx, top + dy, POLE)
      pc.rect(CX + dx + 1, top + dy, 2, 2, dx === -1 ? shade(c, 0.25) : c)
    }
  },
  // Design work is a string of bunting between two stakes, pennants of the PR's colour along it.
  ui(pc, c, top) {
    pc.vline(CX - 4, top, BASE, P.barnTimber)
    pc.vline(CX + 4, top, BASE, P.barnTimber)
    pc.line(CX - 4, top, CX, top + 2, POLE)
    pc.line(CX, top + 2, CX + 4, top, POLE)
    for (const [dx, dy] of [[-2, 2], [2, 2]]) {
      pc.hline(CX + dx - 1, CX + dx + 1, top + dy, c)
      pc.px(CX + dx, top + dy + 1, c)
    }
    pc.px(CX, top + 3, shade(c, -0.2))
  },
  // Infrastructure is a windsock: a cone of cloth on a ring, banded, blowing out from its mast.
  infra(pc, c, top) {
    pole(pc, CX - 3, top)
    pc.vline(CX - 2, top, top + 3, P.farmIron)
    for (let i = 0; i < 6; i++) {
      const h = 4 - Math.floor(i / 2)
      const y0 = top + Math.floor((4 - h) / 2)
      pc.vline(CX - 1 + i, y0, y0 + h - 1, i % 2 ? c : P.prideTrim)
    }
  },
  // Data is a square flag on a short pole, quartered by a cross of its own colour, darker.
  data(pc, c, top) {
    pole(pc, CX - 2, top)
    pc.rect(CX - 1, top, 5, 5, c)
    pc.hline(CX - 1, CX + 3, top + 2, shade(c, -0.3))
    pc.vline(CX + 1, top, top + 4, shade(c, -0.3))
  },
  // Performance is a streamer: a long ribbon off a stick, rippling as it is waved.
  perf(pc, c, top) {
    pole(pc, CX - 3, top)
    for (let x = CX - 2; x <= CX + 4; x++) {
      const y = top + [0, 1, 1, 0, 0, 1, 2][x - CX + 2]
      pc.px(x, y, c)
      pc.px(x, y + 1, shade(c, -0.2))
    }
  },
  // A review is a heart flag: a flag with a heart worked on it in its own colour, lighter.
  review(pc, c, top) {
    pole(pc, CX - 2, top)
    pc.rect(CX - 1, top, 5, 5, c)
    const h = shade(c, 0.45)
    pc.px(CX, top + 1, h)
    pc.px(CX + 2, top + 1, h)
    pc.hline(CX, CX + 2, top + 2, h)
    pc.px(CX + 1, top + 3, h)
  },
  // Research is a balloon on its string, tied off to a peg.
  research(pc, c, top) {
    pc.ellipse(CX + 0.5, top + 2.5, 2.6, 3, c)
    pc.px(CX - 1, top + 1, shade(c, 0.4))
    pc.px(CX, top + 6, shade(c, -0.25))
    pc.line(CX, top + 7, CX + 1, BASE, POLE)
  },
  // Odds and ends are a pinwheel: four vanes round a pin.
  misc(pc, c, top) {
    const cy = top + 3
    pc.vline(CX, cy + 1, BASE, P.barnTimber)
    pc.rect(CX - 3, cy - 3, 3, 3, c)
    pc.rect(CX + 1, cy - 3, 2, 2, shade(c, 0.25))
    pc.rect(CX + 1, cy + 1, 3, 2, c)
    pc.rect(CX - 3, cy, 2, 2, shade(c, -0.2))
    pc.px(CX, cy - 1, P.starGold)
  },
}

/** An open PR's flag, still furled: the cloth rolled round its pole, grey, its colour peeking out. */
function furled(pc, c, top, r) {
  pole(pc, CX - 2, top)
  pc.rect(CX - 1, top, 2, r + 2, P.ash)
  pc.px(CX, top + 1, shade(P.ash, -0.2))
  pc.px(CX - 1, top + r, c)
}

/**
 * One finished thread's flag, for FLOWER_KINDS[kind], the size of a flower and on the flower's spot.
 * @param {number} kind  into FLOWER_KINDS
 * @param {number} stage 0 just planted · 1 still furled (an open PR) · 2 flying
 * @param {string} color its colour, the pull request's
 */
export function drawFinished(kind, stage, color) {
  const k = FLOWER_KINDS[kind] || FLOWER_KINDS[0]
  const pc = new PixelCanvas(FLOWER_W, FLOWER_H)
  // A tuft of soil heeled in round its foot, always: it is what marks the spot the renderer picks it by.
  pc.hline(CX - 2, CX + 2, BASE, P.lawnSoilDark)
  if (stage <= 0) {
    // Just planted: a bare stick with a bit of ribbon tied on, nothing flying yet.
    pc.vline(CX, BASE - 3, BASE - 1, POLE)
    pc.px(CX + 1, BASE - 3, color)
    return pc.outline(P.outline)
  }
  const r = R[k.size] ?? R.m
  const top = BASE - (LIFT[k.stem] ?? LIFT.mid) - (k.size === 'l' ? 1 : 0)
  if (stage < 2) {
    // Each kind still furls the same way, so its pole's height and the cloth's depth tell kinds
    // apart, and the flying one never looks like it.
    furled(pc, color, top, r)
    return pc.outline(P.outline)
  }
  const draw = FLAGS[k.work] || FLAGS.misc
  draw(pc, color, top, r)
  return pc.outline(P.outline)
}
