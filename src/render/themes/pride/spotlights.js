// Pride's markers for a spotlight (named in src/sim/themes.js). See
// src/render/sprites/spotlights.js for what every theme's markers share.
import { PALETTE as P } from '../../sprites/palette.js'
import { INK, drawMarker } from '../../sprites/spotlights.js'

/** The rainbow's six, by letter, shared by every marker that wears it. */
const RAINBOW = { r: P.prideRed, o: P.prideOrange, y: P.prideYellow, g: P.prideGreen, b: P.prideBlue, v: P.prideViolet }

const MARKERS = {
  flag: [[
    '.XX........',
    '.XsX.......',
    '.XXXXXXXXX.',
    '.XrrrrrrrX.',
    '.XoooooooX.',
    '.XyyyyyyyX.',
    '.XgggggggX.',
    '.XbbbbbbbX.',
    '.XvvvvvvvX.',
    '.XXXXXXXXX.',
    '.XpX.......',
    '.XXX.......',
  ], { X: INK, s: P.starGold, p: P.porchWhiteDark, ...RAINBOW }],
  heart: [[
    '...........',
    '.XXX...XXX.',
    'XrrrX.XrrrX',
    'XoooooooooX',
    'XyyyyyyyyyX',
    'XgggggggggX',
    '.XbbbbbbbX.',
    '..XvvvvvX..',
    '...XvvvX...',
    '....XvX....',
    '.....X.....',
    '...........',
  ], { X: INK, ...RAINBOW }],
  rainbow: [[
    '...........',
    '...XXXXX...',
    '..XrrrrrX..',
    '.XroooooX..',
    'XroyyyyyoX.',
    'XoygggggyoX',
    'XygbbbbbgyX',
    'XgbvXXXvbgX',
    'XbvX...XvbX',
    'XvX.....XvX',
    'XcX.....XcX',
    'XXX.....XXX',
  ], { X: INK, c: P.prideTrim, ...RAINBOW }],
  balloons: [[
    '.XXX..XXX..',
    'XrrrXXbbbX.',
    'XrhrXXbhbX.',
    'XrrrXXbbbX.',
    '.XrXXyyXX..',
    '..XXyhyyX..',
    '...XyyyyX..',
    '...XXyyX...',
    '....X.X....',
    '....X.X....',
    '.....X.....',
    '.....X.....',
  ], { X: INK, h: P.prideWhite, ...RAINBOW }],
  megaphone: [[
    '...........',
    '.......XXX.',
    '.....XXyyX.',
    '...XXyyyyX.',
    'XXXrryyyyX.',
    'XwXrryyyyX.',
    'XwXrryyyyX.',
    'XXXrryyyyX.',
    '...XXXyyyX.',
    '...XkX.XXX.',
    '...XkX.....',
    '...XXX.....',
  ], { X: INK, w: P.prideWhite, k: P.nbBlack, ...RAINBOW }],
}

export const drawPrideSpotlight = (id) => drawMarker(MARKERS, id)
