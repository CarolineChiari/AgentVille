import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HOLIDAYS, activeHoliday, dayOf, isHoliday, nextHoliday, nthWeekday, themeOnDay, ticked, todayOf, ymd } from '../src/sim/calendar.js'
import { THEMES, THEME_ID } from '../src/sim/themes.js'

test('every holiday has a saveable id, and a theme that exists', () => {
  const ids = HOLIDAYS.map((h) => h.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const h of HOLIDAYS) {
    assert.match(h.id, THEME_ID)
    assert.ok(Object.hasOwn(THEMES, h.theme), `${h.id} wears a theme that is not there`)
    assert.ok(h.label && h.lead >= 0 && h.tail >= 0)
    assert.ok(isHoliday(h.id))
  }
  assert.equal(isHoliday('nope'), false)
  assert.equal(isHoliday(7), false)
})

test('day numbers round-trip and do not skip across daylight saving', () => {
  assert.equal(dayOf(2026, 3, 9) - dayOf(2026, 3, 8), 1)
  assert.equal(dayOf(2026, 11, 2) - dayOf(2026, 11, 1), 1)
  assert.deepEqual(ymd(dayOf(2028, 2, 29)), { year: 2028, month: 2, day: 29 })
  assert.equal(todayOf(new Date(2026, 9, 31, 23, 59)), dayOf(2026, 10, 31))
})

test('the nth weekday of a month: Thanksgiving is the fourth Thursday of November', () => {
  const known = { 2025: 27, 2026: 26, 2027: 25, 2028: 23, 2029: 22, 2030: 28 }
  for (const [y, d] of Object.entries(known)) assert.equal(nthWeekday(+y, 11, 4, 4), dayOf(+y, 11, d), String(y))
})

test('Halloween dresses the village from the 24th of October to the 1st of November', () => {
  const on = (m, d) => activeHoliday(dayOf(2026, m, d))?.holiday.id
  assert.equal(on(10, 23), undefined)
  assert.equal(on(10, 24), 'halloween')
  assert.equal(on(10, 31), 'halloween')
  assert.equal(on(11, 1), 'halloween')
  assert.equal(on(11, 2), undefined)
})

test("New Year's Eve reaches across the new year", () => {
  // The holidays ticked until somebody chooses: Kwanzaa, on the same days, is not one of them.
  const list = ticked()
  assert.equal(activeHoliday(dayOf(2026, 12, 25), list).holiday.id, 'christmas')
  assert.equal(activeHoliday(dayOf(2026, 12, 26), list).holiday.id, 'new-years-eve')
  assert.equal(activeHoliday(dayOf(2027, 1, 1), list).holiday.id, 'new-years-eve')
  assert.equal(activeHoliday(dayOf(2027, 1, 2), list), null)
})

test('Kwanzaa is the seven days from 26 December, only once it is ticked, and then it is what the village wears', () => {
  const kwanzaa = HOLIDAYS.find((h) => h.id === 'kwanzaa')
  assert.equal(kwanzaa.def, false)
  assert.equal(kwanzaa.on(2026), dayOf(2026, 12, 26))
  assert.equal(kwanzaa.on(2026) + kwanzaa.tail, dayOf(2027, 1, 1))
  assert.ok(!ticked().includes(kwanzaa))
  const on = (m, d, y = 2026) => themeOnDay(dayOf(y, m, d), 'village', { kwanzaa: true })
  assert.equal(on(12, 25), 'christmas')
  // New Year's Eve is still ticked, and opens the same day: the one somebody asked for wins.
  assert.equal(on(12, 26), 'kwanzaa')
  assert.equal(on(12, 31), 'kwanzaa')
  assert.equal(on(1, 1, 2027), 'kwanzaa')
  assert.equal(on(1, 2, 2027), 'village')
  assert.equal(themeOnDay(dayOf(2026, 12, 28), 'village'), 'new-years-eve')
  assert.equal(themeOnDay(dayOf(2026, 12, 28), 'village', { kwanzaa: true, 'new-years-eve': false }), 'kwanzaa')
})

test('the right theme for every day of ten years, and the base theme otherwise', () => {
  for (let y = 2026; y <= 2035; y++) {
    for (const h of ticked()) {
      const on = h.on(y)
      assert.equal(themeOnDay(on, 'village'), h.theme, `${h.id} ${y}`)
      assert.equal(themeOnDay(on - h.lead, 'village'), h.theme, `${h.id} ${y} first day`)
      assert.equal(themeOnDay(on + h.tail, 'village'), h.theme, `${h.id} ${y} last day`)
    }
    assert.equal(themeOnDay(dayOf(y, 8, 15), 'construction'), 'construction')
  }
})

test('a window that opens later wins an overlap', () => {
  const a = { id: 'a', label: 'A', theme: 'halloween', on: () => dayOf(2026, 5, 10), lead: 5, tail: 0, def: true }
  const b = { id: 'b', label: 'B', theme: 'farm', on: () => dayOf(2026, 5, 12), lead: 2, tail: 0, def: true }
  assert.equal(activeHoliday(dayOf(2026, 5, 9), [a, b]).holiday.id, 'a')
  assert.equal(activeHoliday(dayOf(2026, 5, 10), [a, b]).holiday.id, 'b')
})

test('unticked holidays are skipped, and defaults hold for what was never chosen', () => {
  const defaults = HOLIDAYS.filter((h) => h.def)
  assert.deepEqual(ticked(undefined), defaults)
  assert.deepEqual(ticked('junk'), defaults)
  assert.equal(ticked({ kwanzaa: true }).length, defaults.length + 1)
  const none = Object.fromEntries(HOLIDAYS.map((h) => [h.id, false]))
  assert.equal(ticked(none).length, 0)
  assert.equal(themeOnDay(dayOf(2026, 10, 31), 'village', none), 'village')
  assert.equal(themeOnDay(dayOf(2026, 10, 31), 'village', { halloween: 'yes' }), 'halloween')
  assert.equal(themeOnDay(dayOf(2026, 10, 31), 'village', { halloween: false }), 'village')
})

test('nextHoliday names the next window to open, even in the next year', () => {
  const n = nextHoliday(dayOf(2026, 12, 28))
  assert.equal(n.holiday.id, 'independence-day')
  assert.equal(n.start, dayOf(2027, 6, 28))
  assert.equal(nextHoliday(dayOf(2026, 8, 15)).holiday.id, 'labor-day')
  assert.equal(nextHoliday(dayOf(2026, 8, 15)).start, dayOf(2026, 9, 1))
  assert.equal(nextHoliday(dayOf(2026, 9, 9)).holiday.id, 'halloween')
  assert.equal(nextHoliday(dayOf(2026, 8, 15), []), null)
})

test('Labor Day is the first Monday of September, with the week before it', () => {
  assert.equal(dayOf(2026, 9, 7), HOLIDAYS.find((h) => h.id === 'labor-day').on(2026))
  assert.equal(dayOf(2027, 9, 6), HOLIDAYS.find((h) => h.id === 'labor-day').on(2027))
  assert.equal(activeHoliday(dayOf(2026, 8, 31)), null)
  assert.equal(activeHoliday(dayOf(2026, 9, 1)).holiday.id, 'labor-day')
  assert.equal(activeHoliday(dayOf(2026, 9, 8)).holiday.id, 'labor-day')
  assert.equal(activeHoliday(dayOf(2026, 9, 9)), null)
})
