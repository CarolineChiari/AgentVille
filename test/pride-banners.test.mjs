import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PixelCanvas } from '../src/render/sprites/pixel.js'
import { PALETTE as P } from '../src/render/sprites/palette.js'
import { FLAGS, drawFlag, rowsOf } from '../src/render/themes/pride/banners.js'

const hex = (pc, x, y) => {
  const i = (y * pc.w + x) * 4
  return `#${[0, 1, 2].map((k) => pc.data[i + k].toString(16).padStart(2, '0')).join('')}`
}

test('every stripe of every flag shows, however small it is asked to be', () => {
  FLAGS.forEach((flag, i) => {
    for (let h = 2; h <= 9; h++) {
      const pc = new PixelCanvas(12, 20)
      const rows = drawFlag(pc, 0, 0, 12, h, i)
      assert.equal(rows, rowsOf(i, h))
      // The fly's end (the last column) is clear of the chevron and the ring: only stripes.
      const seen = new Set()
      for (let r = 0; r < rows; r++) seen.add(hex(pc, 11, r))
      for (const [c] of flag.stripes) assert.ok(seen.has(c.toLowerCase()), `flag ${i} at ${h} rows loses ${c}`)
    }
  })
})

test('the bisexual flag keeps its 2:1:2 stripes', () => {
  for (const h of [3, 5, 7, 10]) {
    const pc = new PixelCanvas(4, 20)
    const rows = drawFlag(pc, 0, 0, 4, h, 2)
    const count = (c) => [...Array(rows).keys()].filter((r) => hex(pc, 3, r) === c.toLowerCase()).length
    assert.equal(count(P.biMagenta), count(P.biBlue))
    assert.equal(count(P.biMagenta), 2 * count(P.biLavender))
  }
})

test('a flag flying left from its pole is mirrored, its chevron still at the hoist', () => {
  const a = new PixelCanvas(8, 6)
  const b = new PixelCanvas(8, 6)
  drawFlag(a, 0, 0, 8, 6, 0)
  drawFlag(b, 0, 0, 8, 6, 0, true)
  for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) assert.equal(hex(b, 7 - c, r), hex(a, c, r))
  assert.equal(hex(b, 7, 2), P.prideWhite.toLowerCase())
})
