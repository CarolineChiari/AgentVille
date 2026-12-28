import { test } from 'node:test'
import assert from 'node:assert/strict'
import { controlKey, keepFocus, letGo, submitKey } from '../src/ui/dom.js'

test('the submit shortcut is ⌘↵ on a Mac and Ctrl+Enter everywhere else', () => {
  assert.equal(submitKey('MacIntel'), '⌘↵')
  assert.equal(submitKey('Win32'), 'Ctrl+Enter')
  assert.equal(submitKey('Linux x86_64'), 'Ctrl+Enter')
  assert.equal(submitKey(''), 'Ctrl+Enter')
})

/** Just enough of a page: a panel of buttons, redrawn as new elements, and what has the focus. */
function page(t, { keyboard = true } = {}) {
  const was = globalThis.document
  t.after(() => { globalThis.document = was })
  const body = {}
  const doc = (globalThis.document = { body, activeElement: body })
  const control = (dataset, disabled = false) => ({
    dataset, disabled,
    matches: (s) => (s === ':focus-visible' ? keyboard : true),
    focus() { doc.activeElement = this },
    blur() { doc.activeElement = body },
    scrollIntoView() { this.shown = true },
  })
  const root = {
    controls: [],
    contains(el) { return this.controls.includes(el) },
    querySelectorAll() { return this.controls },
    // As a real div does: no tabindex, no focus.
    attrs: {},
    hasAttribute(k) { return k in this.attrs },
    setAttribute(k, v) { this.attrs[k] = v },
    list: { scrollTop: 0 },
    querySelector() { return this.list },
    focus() { if ('tabindex' in this.attrs) doc.activeElement = root },
    draw(...sets) {
      if (root.controls.includes(doc.activeElement)) doc.activeElement = body // removed from the page
      root.list = { scrollTop: 0 }
      root.controls = sets.map((d) => control(d))
    },
  }
  return { doc, root, body }
}

test('a control is known by its data attributes, in whatever order they were written', () => {
  assert.equal(controlKey({ dataset: { act: 'thread', id: 'a' } }), controlKey({ dataset: { id: 'a', act: 'thread' } }))
  assert.notEqual(controlKey({ dataset: { act: 'thread', id: 'a' } }), controlKey({ dataset: { act: 'thread', id: 'b' } }))
  assert.equal(controlKey({ dataset: {} }), '')
  assert.equal(controlKey(null), '')
})

test('a redraw keeps the keyboard on the control it was on, wherever that has moved to', (t) => {
  const { doc, root } = page(t)
  root.draw({ act: 'thread', id: 'a' }, { act: 'thread', id: 'b' })
  root.controls[1].focus()
  keepFocus(root, () => root.draw({ act: 'thread', id: 'b' }, { act: 'thread', id: 'a' }))
  assert.equal(doc.activeElement, root.controls[0])
  assert.equal(root.controls[0].shown, true)
})

test('a redraw leaves a scrolling list where the reader had it', (t) => {
  const { root } = page(t)
  root.draw({ act: 'thread', id: 'a' })
  root.list.scrollTop = 40
  keepFocus(root, () => root.draw({ act: 'thread', id: 'a' }), ['.threads'])
  assert.equal(root.list.scrollTop, 40)
})

test('a control that is gone leaves the focus on its panel, and one the mouse clicked lets go', (t) => {
  const { doc, root } = page(t)
  root.draw({ act: 'close' })
  root.controls[0].focus()
  keepFocus(root, () => root.draw({ act: 'other' }))
  assert.equal(doc.activeElement, root)

  const mouse = page(t, { keyboard: false })
  mouse.root.draw({ act: 'close' })
  mouse.root.controls[0].focus()
  keepFocus(mouse.root, () => mouse.root.draw({ act: 'close' }))
  assert.equal(mouse.doc.activeElement, mouse.body)
})

test('a redraw never takes the focus from whatever claimed it meanwhile', (t) => {
  const { doc, root } = page(t)
  const input = {}
  root.draw({ f: 'group' })
  root.controls[0].focus()
  letGo(root, root.controls[0], () => {
    root.draw({ f: 'group' })
    doc.activeElement = input // "New group…" opens a box to type in
  })
  assert.equal(doc.activeElement, input)
})
