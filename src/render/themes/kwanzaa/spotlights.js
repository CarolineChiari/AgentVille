// Kwanzaa's markers for a spotlight (named in src/sim/themes.js). See
// src/render/sprites/spotlights.js for what every theme's markers share.
import { PALETTE as P } from '../../sprites/palette.js'
import { INK, drawMarker } from '../../sprites/spotlights.js'

const MARKERS = {
  // The kinara and its seven candles, all lit: three red on the left, the black one in the middle
  // and tallest, three green on the right.
  kinara: [[
    '.....y.....',
    '....yky....',
    '...yrkgy...',
    '..yrrkggy..',
    '.XrrrkgggX.',
    '.XrrrkgggX.',
    'XXXXXXXXXXX',
    'XlwwwwwwwdX',
    '.XdwwwwwdX.',
    '...XwwwX...',
    '..XlwwwdX..',
    '..XXXXXXX..',
  ], { X: INK, y: P.flameTip, r: P.kwanzaaPaint[0], k: P.kwanzaaPaint[1], g: P.kwanzaaPaint[2], w: P.kwanzaaWood, l: P.kwanzaaWoodLight, d: P.kwanzaaWoodDark }],
  // The unity cup, the kikombe cha umoja: carved wood, a band of the three colours round its bowl.
  'unity-cup': [[
    '...........',
    '.XXXXXXXXX.',
    'XlwwwwwwwdX',
    'XrrrkkkgggX',
    'XlwwwwwwwdX',
    '.XlwwwwwdX.',
    '..XXwwdXX..',
    '....XwX....',
    '....XwX....',
    '...XXwXX...',
    '.XXlwwwdXX.',
    '.XXXXXXXXX.',
  ], { X: INK, r: P.kwanzaaPaint[0], k: P.kwanzaaPaint[1], g: P.kwanzaaPaint[2], w: P.kwanzaaWood, l: P.kwanzaaWoodLight, d: P.kwanzaaWoodDark }],
  // An ear of corn, muhindi, in its husk.
  corn: [[
    '....XXX....',
    '...XyyyX...',
    '..XyYyryX..',
    '..XyyyYyX..',
    '..XYyryyX..',
    '..XyyYyyX..',
    '.XhyryyYhX.',
    '.XhhyYyhhX.',
    '.XhHhyhHhX.',
    '..XhHhHhX..',
    '...XhHhX...',
    '....XXX....',
  ], { X: INK, y: P.kernelGold, Y: P.squashDark, r: P.kernelRed, h: P.husk, H: P.huskDark }],
  // A goblet drum: a skin laced down to a carved body.
  drum: [[
    '.XXXXXXXXX.',
    'XsssssssssX',
    'XXXXXXXXXXX',
    'XwywywywywX',
    'XwwywywywwX',
    '.XlwwwwwdX.',
    '..XlwwwdX..',
    '...XlwdX...',
    '...XlwdX...',
    '..XlwwwdX..',
    '.XlwwwwwdX.',
    '.XXXXXXXXX.',
  ], { X: INK, s: P.kwanzaaHide, y: P.kwanzaaStrawLight, w: P.kwanzaaWood, l: P.kwanzaaWoodLight, d: P.kwanzaaWoodDark }],
  // A gift, zawadi: wrapped in straw-coloured paper and tied with a green cord.
  gift: [[
    '...XX.XX...',
    '..XgXXXgX..',
    '...XgggX...',
    '.XXXXgXXXX.',
    'XrrrrgrrrrX',
    'XXXXXgXXXXX',
    'XyyyygyyyyX',
    'XyYyygyyYyX',
    'XyyyygyyyyX',
    'XyyYygyYyyX',
    'XyyyygyyyyX',
    'XXXXXXXXXXX',
  ], { X: INK, g: P.kwanzaaPaint[2], r: P.kwanzaaPaint[0], y: P.kwanzaaStraw, Y: P.kwanzaaStrawDark }],
}

export const drawKwanzaaSpotlight = (id) => drawMarker(MARKERS, id)
