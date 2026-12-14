// MLK Day's markers for a spotlight (named in src/sim/themes.js). See
// src/render/sprites/spotlights.js for what every theme's markers share.
import { PALETTE as P } from '../../sprites/palette.js'
import { INK, drawMarker } from '../../sprites/spotlights.js'

const MARKERS = {
  // A dove in flight, wings up, a sprig of green in its beak.
  dove: [[
    '.XX.....XX.',
    'XwwX...XwwX',
    'XwwwX.XwwwX',
    '.XwwwXwwwX.',
    '..XwwwwwXX.',
    '.XwwwwwwwgX',
    'XswwwwwwXX.',
    '.XsswwwX...',
    '..XXswwX...',
    '....XssX...',
    '.....XsX...',
    '......X....',
  ], { X: INK, w: P.white, s: P.mlkDoveShade, g: P.crop }],
  // A vigil candle in a jar, its flame lit.
  vigil: [[
    '.....X.....',
    '....XfX....',
    '...XfFfX...',
    '...XfFfX...',
    '.XXXXwXXXX.',
    '.XgXcccXgX.',
    '.XgbbbbbgX.',
    '.XgXcccXgX.',
    '.XgXcccXgX.',
    '.XgXcccXgX.',
    '.XgggggggX.',
    '.XXXXXXXXX.',
  ], { X: INK, f: P.flameTip, F: P.flameCore, w: P.barnTimberDark, c: P.mlkPaint[7], b: P.mlkPaint[6], g: P.glassLight }],
  // A knitted mitten, its cuff ribbed in cream.
  mitten: [[
    '...XXXXX...',
    '..XmmmmmX..',
    '.XmMmmmmX..',
    '.XmmmmmmXX.',
    '.XmmmmmmXmX',
    '.XmmmmmmXmX',
    '.XmmmmmmmmX',
    '.XmmmmmmmX.',
    '.XmmmmmmmX.',
    '.XcccccccX.',
    '.XCCCCCCCX.',
    '.XXXXXXXXX.',
  ], { X: INK, m: P.mlkPaint[1], M: P.mlkPaint[3], c: P.mlkPaint[7], C: P.mlkClapDark }],
  // An open library book, its pages fanned, a bookmark down the middle.
  book: [[
    '...........',
    '...........',
    '.XXX...XXX.',
    'XpppXXXpppX',
    'XplpppplppX',
    'XpppppppppX',
    'XplpprpplpX',
    'XpppprppppX',
    'XbbbbrbbbbX',
    '.XXbbXbbXX.',
    '...XXrXX...',
    '.....X.....',
  ], { X: INK, p: P.paper, l: P.mlkLaneDark, r: P.mlkPaint[6], b: P.mlkPaint[2] }],
  // A paintbrush, bristles up and loaded with gold, its handle in sky blue.
  brush: [[
    '.....X.....',
    '....XyX....',
    '...XyyyX...',
    '...XyYyX...',
    '...XbbbX...',
    '...XsssX...',
    '...XSSSX...',
    '....XhX....',
    '....XhX....',
    '....XhX....',
    '....XHX....',
    '.....X.....',
  ], { X: INK, y: P.mlkPaint[3], Y: P.mlkPaint[1], b: P.hayLight, s: P.mlkTin, S: P.mlkTinDark, h: P.mlkPaint[2], H: P.mlkPaint[5] }],
}

export const drawMlkSpotlight = (id) => drawMarker(MARKERS, id)
