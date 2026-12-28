import { test } from 'node:test'
import assert from 'node:assert/strict'
import { matches, parseJournal, summary } from '../src/data.js'
import { peaks } from '../src/peaks.js'

const hike = { id: '1', date: '2024-02-29', peaks: [1, 3], distance: 18.25, gain: 6214, notes: '' }

test('all 46 peaks are distinct and ordered by elevation', () => {
  assert.equal(peaks.length, 46)
  assert.equal(new Set(peaks.map(p => p.name)).size, 46)
  assert.ok(peaks.every((p, i) => !i || peaks[i-1].elevation >= p.elevation))
  assert.ok(matches(peaks[0], '#01') && matches(peaks[0], 'Marcy'))
})

test('totals include repeats but count each peak once', () => {
  const second = { ...hike, id: '2', peaks: [1], distance: 12, gain: null }
  assert.deepEqual(summary([hike, second]), {
    summited: new Set([1, 3]),
    distance: 30.25,
    gain: 6214,
  })
  assert.equal(summary([second]).summited.size, 1)
  assert.equal(summary([]).summited.size, 0)
})

test('backups preserve valid records and reject inconsistent data', () => {
  const read = data => parseJournal(JSON.stringify(data))
  assert.deepEqual(read([hike]), [hike])
  assert.throws(() => read([hike, hike]))
  for (const change of [{ peaks: [47] }, { peaks: [1, 1] }, { gain: -1 }, { date: '2025-02-29' }]) {
    assert.throws(() => read([{ ...hike, ...change }]))
  }
})
