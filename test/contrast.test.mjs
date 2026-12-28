import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PALETTE as P } from '../src/render/sprites/palette.js'

const css = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'ui', 'styles.css'), 'utf8')
const AA = 4.5 // WCAG AA for text under 24px, or under 18.66px bold: every count and badge is

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const over = (top, alpha, under) => top.map((c, i) => c * alpha + under[i] * (1 - alpha))
const luminance = (c) => {
  const [r, g, b] = c.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** The value of `prop` in the rule whose selector is exactly `selector`. */
function rule(selector, prop) {
  const at = css.split('\n').find((l) => l.startsWith(`${selector} {`))
  assert.ok(at, `no rule for ${selector}`)
  const value = at.match(new RegExp(`[{;] *${prop}: ([^;]+);`))?.[1]
  assert.ok(value, `${selector} has no ${prop}`)
  return value
}
const variable = (name) => css.match(new RegExp(`${name}: ([^;]+);`))[1]
const colour = (value) => {
  const name = value.match(/^var\((--[\w-]+)\)$/)?.[1]
  const hex = name ? variable(name) : value
  return rgb(hex === '#fff' ? '#ffffff' : hex)
}

// The panel lets a little of the village through; white, a snowy field, is the worst it could be.
const [r, g, b, alpha] = variable('--panel').match(/[\d.]+/g).map(Number)
const panel = over([r, g, b], alpha, [255, 255, 255])

test('every count in the sidebar can be read on its tile', () => {
  for (const state of ['.counts button', '.counts button:hover']) {
    const fill = css.slice(css.indexOf(`\n${state} {`)).match(/background: rgba\(255, 255, 255, ([\d.]+)\)/)
    readableOn(over([255, 255, 255], Number(fill[1]), panel), state)
  }
})

function readableOn(tile, state) {
  for (const k of ['working', 'waiting', 'blocked', 'done', 'openPrs', 'openIssues']) {
    const c = contrast(colour(rule(`.counts .${k} .n`, 'color')), tile)
    assert.ok(c >= AA, `${state}, ${k}: ${c.toFixed(2)}`)
  }
  for (const v of ['--text', '--muted']) assert.ok(contrast(colour(`var(${v})`), tile) >= AA, `${state}, ${v}`)
}

test('every filled badge can be read', () => {
  const badges = ['working', 'waiting', 'blocked', 'done', 'open-pr', 'open-issue'].map((k) => `.repo .badges .${k}`)
  const group = ['working', 'waiting', 'blocked', 'done'].map((k) => `.group-head .badges .${k}`)
  for (const s of [...badges, ...group, 'button.btn.danger:hover']) {
    const c = contrast(colour(rule(s, 'color')), colour(rule(s, 'background')))
    assert.ok(c >= AA, `${s}: ${c.toFixed(2)}`)
  }
})

test('an issue number on a card is the palette’s light pin, readable on the panel', () => {
  assert.equal(variable('--pin-light'), P.pinLight)
  assert.ok(contrast(colour(rule('.card .issue .num', 'color')), panel) >= AA)
})
