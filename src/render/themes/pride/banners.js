// The flags a Pride village flies, one per sub-theme, in their real colours and stripe order, and
// how to draw any of them small. A plot's buildings fly their sub-theme's flag (its `roofs`, which
// each sub-theme sets to its own index here); fences and bunting, which are not told the plot's
// sub-theme, fly the rainbow, which belongs to everybody.
import { PALETTE as P } from '../../sprites/palette.js'

/**
 * Each flag as stripes, top to bottom, `[colour, weight]`: a weight-2 stripe is twice as deep. The
 * progress flag adds its chevron at the hoist, and the intersex flag is a ring on a field.
 */
export const FLAGS = [
  // Progress pride: the six-stripe rainbow, the chevron drawn over its hoist.
  { stripes: [[P.prideRed, 1], [P.prideOrange, 1], [P.prideYellow, 1], [P.prideGreen, 1], [P.prideBlue, 1], [P.prideViolet, 1]], chevron: true },
  // Transgender.
  { stripes: [[P.transBlue, 1], [P.transPink, 1], [P.prideWhite, 1], [P.transPink, 1], [P.transBlue, 1]] },
  // Bisexual: two parts magenta, one lavender, two blue.
  { stripes: [[P.biMagenta, 2], [P.biLavender, 1], [P.biBlue, 2]] },
  // Lesbian, the five-stripe community flag.
  { stripes: [[P.lesbianOrange, 1], [P.lesbianTangerine, 1], [P.prideWhite, 1], [P.lesbianPink, 1], [P.lesbianRaspberry, 1]] },
  // Nonbinary.
  { stripes: [[P.nbYellow, 1], [P.prideWhite, 1], [P.nbPurple, 1], [P.nbBlack, 1]] },
  // Pansexual.
  { stripes: [[P.panPink, 1], [P.panYellow, 1], [P.panBlue, 1]] },
  // Asexual.
  { stripes: [[P.prideBlack, 1], [P.aceGrey, 1], [P.prideWhite, 1], [P.acePurple, 1]] },
  // Intersex: a yellow field, the ring drawn on it.
  { stripes: [[P.intersexYellow, 1]], ring: P.intersexPurple },
]

/** The rainbow alone: what bunting, ribbons and the crosswalks are striped in. */
export const RAINBOW = FLAGS[0].stripes.map(([c]) => c)

/** The progress chevron's bands, from the hoist out: white, pink, light blue, brown, black. */
const CHEVRON = [P.prideWhite, P.transPink, P.transBlue, P.chevronBrown, P.prideBlack]
/** On a flag too small for all five, the three that still read as the chevron. */
const CHEVRON_SMALL = [P.transPink, P.transBlue, P.prideBlack]

export const flagOf = (i) => FLAGS[Math.abs(Math.floor(i || 0)) % FLAGS.length]

/** How many rows of stripes a flag's weights add up to: one row each for the thinnest. */
const weightOf = (flag) => flag.stripes.reduce((n, [, w]) => n + w, 0)

/**
 * How many rows flag `i` is drawn in when asked for `h`: a whole multiple of its stripes' weights,
 * so every stripe shows and keeps its proportion (the bisexual flag's 2:1:2). Too few rows and a
 * stripe would vanish (three rows of the transgender flag lose both pinks), so a small flag grows
 * down to one row per weight; a deeper one is cut to the multiple that fits.
 */
export function rowsOf(i, h) {
  const total = weightOf(flagOf(i))
  return total * Math.max(1, Math.floor(h / total))
}

/** The stripe colour of row `r` of `h` rows, honouring each stripe's weight. */
function stripeAt(flag, r, h) {
  let at = Math.floor((r * weightOf(flag)) / h)
  for (const [c, w] of flag.stripes) {
    if (at < w) return c
    at -= w
  }
  return flag.stripes[flag.stripes.length - 1][0]
}

/**
 * Flag `i` (into FLAGS) as a block `w` wide with its top-left at (x, y), the hoist on the left, or
 * on the right with `flip` (a flag flying left from its pole). It is `rowsOf(i, h)` rows deep,
 * which is `h` or close to it, and every pixel of the block is painted, so it reads as cloth at
 * any size. Returns the rows drawn.
 */
export function drawFlag(pc, x, y, w, h, i, flip = false) {
  const flag = flagOf(i)
  h = rowsOf(i, h)
  // Column c counted from the hoist, wherever the hoist is.
  const put = (c, r, col) => pc.px(flip ? x + w - 1 - c : x + c, y + r, col)
  for (let r = 0; r < h; r++) pc.hline(x, x + w - 1, y + r, stripeAt(flag, r, h))
  if (flag.chevron) {
    // The chevron points into the fly from the hoist's middle: a pixel's band is how far it is
    // from the hoist plus how far from the middle row.
    const bands = w >= 8 && h >= 6 ? CHEVRON : CHEVRON_SMALL
    const mid = (h - 1) / 2
    for (let r = 0; r < h; r++) {
      for (let c = 0; c < w; c++) {
        const band = c + Math.floor(Math.abs(r - mid))
        if (band < bands.length) put(c, r, bands[band])
      }
    }
  }
  if (flag.ring) {
    // The ring, centred: a hollow square with its corners cut, the field showing through it.
    const cx = x + Math.floor((w - 1) / 2)
    const cy = y + Math.floor((h - 1) / 2)
    const s = w >= 7 && h >= 6 ? 2 : 1
    for (let d = -s; d <= s; d++) {
      for (const [dx, dy] of [[d, -s], [d, s], [-s, d], [s, d]]) {
        if (Math.abs(dx) === s && Math.abs(dy) === s && s > 1) continue
        pc.px(cx + dx, cy + dy, flag.ring)
      }
    }
  }
  return h
}
