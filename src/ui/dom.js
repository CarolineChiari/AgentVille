// Small DOM helpers. Everything that comes from a session file is escaped before it is HTML.
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c])

/** The submit shortcut as this keyboard writes it. Either modifier works; only the label differs. */
export const submitKey = (platform = globalThis.navigator?.platform || '') => (/Mac|iPhone|iPad/.test(platform) ? '⌘↵' : 'Ctrl+Enter')

export function el(html) {
  const t = document.createElement('template')
  t.innerHTML = html.trim()
  return t.content.firstElementChild
}

/**
 * Which control in its panel this is: its data attributes, since every control here is known by
 * them. '' for one that has none, which can't be told apart from its neighbours.
 */
export const controlKey = (el) => {
  const set = Object.entries(el?.dataset || {})
  return set.length ? JSON.stringify(set.sort(([a], [b]) => (a < b ? -1 : 1))) : ''
}

/** The control in `root` with the keyboard's focus, as a key; '' for none, or one the mouse left it on. */
export function focusedKey(root) {
  const el = document.activeElement
  if (!el || el === root || !root.contains(el)) return ''
  // A button clicked with the mouse lets go of the focus once its panel redraws, so Enter goes
  // back to meaning "open the thread" rather than pressing that button a second time.
  return el.matches('button, select') && !el.matches(':focus-visible') ? '' : controlKey(el)
}

/** Nothing has the focus, so it is free to take. */
const unfocused = () => !document.activeElement || document.activeElement === document.body

/** Focus the panel itself, for want of a control in it, so the next Tab goes on from here. */
export function focusPanel(root) {
  if (!unfocused()) return
  if (!root.hasAttribute('tabindex')) root.setAttribute('tabindex', '-1') // a plain div refuses the focus
  root.focus({ preventScroll: true })
}

/** Focus the control in `root` this key names, unless something else has taken the focus since. */
export function focusKey(root, key) {
  if (!key || !unfocused()) return
  const again = [...root.querySelectorAll('button, a[href], input, select, textarea')].find((el) => !el.disabled && controlKey(el) === key)
  if (!again) return focusPanel(root)
  again.focus({ preventScroll: true })
  // Rows are sorted by what they're up to, so it may have moved out of its list's view.
  again.scrollIntoView({ block: 'nearest' })
}

/**
 * Redraw a panel without losing the keyboard's place in it. Panels are drawn anew as HTML whenever
 * a scan changes something, which would drop the focus to the page every few seconds, and send the
 * panel's scrolling lists (`lists`, as selectors) back to their tops.
 */
export function keepFocus(root, draw, lists = []) {
  const key = focusedKey(root)
  const tops = lists.map((s) => root.querySelector(s)?.scrollTop || 0)
  draw()
  lists.forEach((s, i) => {
    const list = tops[i] && root.querySelector(s)
    if (list) list.scrollTop = tops[i]
  })
  focusKey(root, key)
}

/**
 * Act on a picker's choice with the picker let go of, since a panel won't redraw under a focused
 * one, then give the keyboard its place back: the arrow keys choose one option at a time.
 */
export function letGo(root, picker, act) {
  const key = focusedKey(root)
  picker.blur()
  act()
  focusKey(root, key)
}

export function ago(ms, now = Date.now()) {
  if (!ms) return 'never'
  const s = Math.max(0, Math.round((now - ms) / 1000))
  if (s < 60) return 'just now'
  const m = Math.round(s / 60)
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h ago`
  const d = Math.round(h / 24)
  return d === 1 ? 'yesterday' : `${d} days ago`
}

export function bytes(n) {
  if (!n) return '—'
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}

/** The Open button's words. A harness with one place to go names it; Claude follows the Open-in setting. */
export function openLabel(t, openIn) {
  if (t?.opensIn) return `Open in ${t.opensIn}`
  return openIn === 'vscode' ? 'Open in VS Code' : 'Open'
}

/** Who is talking in a transcript, short: 'Claude', 'Copilot', 'Cursor'. */
export const agentName = (t) => ({ 'Claude Code': 'Claude', 'GitHub Copilot': 'Copilot' })[t?.harnessName] || t?.harnessName || 'Claude'
