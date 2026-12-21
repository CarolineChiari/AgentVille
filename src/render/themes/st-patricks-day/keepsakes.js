// Finished work on St Patrick's Day: a keepsake of the day laid in the shamrock bed, where the
// village grows a flower. Each kind of work is its own (a sprig of shamrock for a bug fix, a harp
// for a feature, a knotwork brooch for a refactor, an illuminated book for docs, a tin whistle for
// tests, a rosette for design, a standing stone for infrastructure, a bodhrán for data, a fiddle
// for performance, a parade baton for a review, a lantern for research and a posy of daffodils for
// the rest). They keep everything a flower says: what it is says what kind of work it was, the
// colour of its ribbon, cloth or paint is the pull request's, a white one is an unlabeled PR, and an
// open PR's is not finished yet: the same thing dull and grey with a touch of its colour.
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
/** How far above the bed the middle stands, by the flower kind's stem. */
const LIFT = { tall: 6, mid: 5, short: 4 }
/** How big it is, by the flower kind's size. */
const R = { s: 2, m: 2, l: 3 }

/**
 * Each kind of work has its own keepsake. `c` is its colour (the pull request's, or held back to
 * grey while it is open), `cy` the middle and `r` the half-width; every one is drawn between
 * (CX - 4) and (CX + 4), so none leans off the 9 px canvas.
 */
const KEEPSAKES = {
  // A bug fix is a sprig of shamrock: three leaves on a stalk, tied with a ribbon in the PR's colour.
  fix(pc, c, cy, r, done) {
    const leaf = done ? P.shamrock : P.ash
    pc.vline(CX, cy + 1, BASE - 1, done ? P.shamrockDark : shade(P.ash, -0.2))
    pc.rect(CX - 1, cy - r, 3, 2, leaf)
    pc.rect(CX - 3, cy, 3, 2, leaf)
    pc.rect(CX + 1, cy, 3, 2, leaf)
    pc.px(CX, cy, done ? P.shamrockLight : leaf)
    pc.hline(CX - 1, CX + 1, BASE - 3, c)
    pc.px(CX + 2, BASE - 2, c)
  },
  // A feature is a harp: the gold pillar and curved neck, strings across, the soundbox the PR's colour.
  feature(pc, c, cy, r) {
    pc.vline(CX - 3, cy - r, BASE - 1, P.patrickGold)
    pc.hline(CX - 3, CX + 1, cy - r, P.patrickGold)
    pc.px(CX + 2, cy - r + 1, P.patrickGold)
    pc.line(CX + 3, cy - r + 2, CX, BASE - 1, c)
    pc.line(CX + 2, cy - r + 2, CX - 1, BASE - 1, shade(c, -0.25))
    for (const dx of [-2, -1, 0]) pc.vline(CX + dx, cy - r + 1, BASE - 2 - (dx + 2), P.patrickGoldLight)
  },
  // A refactor is a knotwork brooch: a ring of interlace in silver round a stone in the PR's colour, its pin across.
  refactor(pc, c, cy, r) {
    pc.vline(CX, cy + 2, BASE - 1, P.laborSteelDark)
    pc.ellipse(CX + 0.5, cy, 3.4, 3.4, P.laborSteel)
    pc.ellipse(CX + 0.5, cy, 1.6, 1.6, c)
    for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) pc.px(CX + dx, cy + dy, P.laborSteelDark)
    pc.hline(CX - 4, CX + 4, cy - r - 1, P.laborSteelDark)
  },
  // Docs are an illuminated book stood open: vellum pages with a gold initial, the cover the PR's colour.
  docs(pc, c, cy, r) {
    pc.rect(CX - 4, cy - r + 1, 9, BASE - cy + r - 2, c)
    pc.rect(CX - 3, cy - r, 3, BASE - cy + r - 2, P.patrickSkin)
    pc.rect(CX + 1, cy - r, 3, BASE - cy + r - 2, P.patrickSkin)
    pc.vline(CX, cy - r, BASE - 2, shade(c, -0.3))
    pc.px(CX - 2, cy - r + 1, P.patrickGold)
    pc.px(CX - 2, cy - r + 2, P.shamrock)
    pc.hline(CX + 1, CX + 3, cy - r + 2, P.patrickTurfLight)
  },
  // Tests are a tin whistle, stood on its end: a steel tube with its holes, the mouthpiece the PR's colour.
  test(pc, c, cy, r) {
    pc.vline(CX, cy - r + 2, BASE - 1, P.laborSteel)
    pc.vline(CX + 1, cy - r + 2, BASE - 1, P.laborSteelDark)
    for (let y = cy - r + 4; y < BASE - 1; y += 2) pc.px(CX, y, P.outline)
    pc.rect(CX - 1, cy - r - 1, 3, 3, c)
    pc.px(CX - 1, cy - r - 1, shade(c, 0.3))
  },
  // Design work is a rosette: rings of ribbon in the PR's colour round a gold middle, two tails below.
  ui(pc, c, cy, r) {
    pc.line(CX - 1, cy + 2, CX - 2, BASE - 1, c)
    pc.line(CX + 1, cy + 2, CX + 2, BASE - 1, shade(c, -0.25))
    pc.ellipse(CX + 0.5, cy, r + 1.4, r + 1.4, c)
    pc.ellipse(CX + 0.5, cy, r, r, shade(c, 0.3))
    pc.rect(CX, cy - 1, 2, 2, P.patrickGold)
  },
  // Infrastructure is a standing stone: grey, lichened, a band of the PR's colour round its foot.
  infra(pc, c, cy, r) {
    pc.rect(CX - 2, cy - r, 5, BASE - cy + r, P.fieldstone)
    pc.vline(CX - 2, cy - r, BASE - 1, P.fieldstoneLight)
    pc.vline(CX + 2, cy - r + 1, BASE - 1, P.fieldstoneDark)
    pc.px(CX - 2, cy - r, P.outline)
    for (let y = cy - r + 2; y < BASE - 3; y += 2) pc.px(CX, y, P.fieldstoneDark)
    pc.hline(CX - 2, CX + 2, BASE - 2, c)
  },
  // Data is a bodhrán, the frame drum, stood on its rim: a pale skin in a rim of the PR's colour, its beater across.
  data(pc, c, cy, r) {
    pc.ellipse(CX + 0.5, BASE - 4.5, 4, 4, c)
    pc.ellipse(CX + 0.5, BASE - 4.5, 2.8, 2.8, P.patrickSkin)
    pc.px(CX, BASE - 5, P.shamrock)
    pc.line(CX - 3, cy - r - 1, CX + 2, BASE - 6, P.barnTimberDark)
  },
  // Performance is a fiddle: a varnished body, a bow across it, the strings' bridge in the PR's colour.
  perf(pc, c, cy, r) {
    pc.vline(CX, cy - r - 1, cy, P.patrickFiddleDark)
    pc.ellipse(CX + 0.5, BASE - 4, 2.8, 3.2, P.patrickFiddle)
    pc.hline(CX - 1, CX + 2, BASE - 4, P.patrickFiddleDark)
    pc.hline(CX - 1, CX + 2, BASE - 3, c)
    pc.line(CX - 4, cy - 1, CX + 4, BASE - 2, P.patrickSkin)
  },
  // A review is a parade baton: a long staff, a gold knob at the top, ribbon of the PR's colour wound round.
  review(pc, c, cy, r) {
    pc.vline(CX, cy - r + 1, BASE - 1, P.barnTimberDark)
    pc.rect(CX - 1, cy - r - 1, 3, 3, P.patrickGold)
    pc.px(CX - 1, cy - r - 1, P.patrickGoldLight)
    for (let y = cy - r + 3; y < BASE - 1; y += 2) {
      pc.px(CX - 1, y, c)
      pc.px(CX + 1, y + 1, c)
    }
  },
  // Research is a lantern: a dark frame, the glass glowing once it is done, a cap in the PR's colour.
  research(pc, c, cy, r, done) {
    pc.rect(CX - 2, cy - 1, 5, BASE - cy, P.farmIron)
    pc.rect(CX - 1, cy, 3, BASE - cy - 2, done ? P.windowLit : P.window)
    pc.hline(CX - 2, CX + 2, cy - 2, c)
    pc.px(CX, cy - 3, c)
    pc.px(CX, cy - 4, P.farmIron)
  },
  // Anything else is a posy of daffodils, tied with a ribbon in the PR's colour.
  misc(pc, c, cy, r, done) {
    const bloom = done ? P.patrickGold : P.ash
    for (const dx of [-2, 0, 2]) {
      pc.line(CX, BASE - 2, CX + dx, cy, P.shamrockDark)
      pc.rect(CX + dx - 1, cy - 2, 3, 2, bloom)
      pc.px(CX + dx, cy - 1, done ? P.patrickTricolour[2] : shade(P.ash, -0.2))
    }
    pc.hline(CX - 1, CX + 1, BASE - 3, c)
  },
}

/**
 * One finished thread's keepsake, for FLOWER_KINDS[kind], the size of a flower and on the flower's spot.
 * @param {number} kind  into FLOWER_KINDS
 * @param {number} stage 0 just planted · 1 not finished yet (an open PR) · 2 finished
 * @param {string} color its colour, the pull request's
 */
export function drawKeepsake(kind, stage, color) {
  const k = FLOWER_KINDS[kind] || FLOWER_KINDS[0]
  const pc = new PixelCanvas(FLOWER_W, FLOWER_H)
  // A tuft of shamrock at its foot, always: it is what marks the spot the renderer picks it by.
  pc.hline(CX - 2, CX + 2, BASE, P.shamrock)
  pc.px(CX - 2, BASE, P.shamrockDark)
  pc.px(CX + 2, BASE, P.shamrockLight)
  if (stage <= 0) {
    // Just planted: a single sprig of shamrock coming up, nothing laid there yet.
    pc.vline(CX, BASE - 2, BASE - 1, P.shamrockDark)
    pc.px(CX - 1, BASE - 3, P.shamrockLight)
    pc.px(CX + 1, BASE - 3, P.shamrockLight)
    pc.px(CX, BASE - 4, P.shamrockLight)
    return pc.outline(P.outline)
  }
  const r = R[k.size] ?? R.m
  const cy = BASE - (LIFT[k.stem] ?? LIFT.mid) - (k.size === 'l' ? 1 : 0)
  // Not finished yet, the same shape in dull grey with a touch of its colour coming through, so an
  // open PR reads as not done at a glance rather than merely as a darker keepsake.
  const unripe = stage < 2
  const c = unripe ? P.ash : color
  const draw = KEEPSAKES[k.work] || KEEPSAKES.misc
  draw(pc, c, cy, r, !unripe)
  if (unripe) pc.px(CX, cy, color)
  return pc.outline(P.outline)
}
