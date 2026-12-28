import { peaks } from './peaks.js'

export const storageKey = 'adk46er.journal.v1'
export const rank = (id) => String(id).padStart(2, '0')
export const num = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 2 })
export const dateLabel = (date) =>
  new Date(date + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
export const peakNames = (hike) => hike.peaks.map((id) => peaks[id - 1].name).join(', ')
export const today = () => {
  const date = new Date()
  return [date.getFullYear(), rank(date.getMonth() + 1), rank(date.getDate())].join('-')
}

export function matches(peak, search) {
  const query = search.toLowerCase().trim().replace(/\s/g, '')
  return (
    peak.name.toLowerCase().replace(/\s/g, '').includes(query) ||
    [String(peak.id), rank(peak.id)].includes(query.replace(/^#/, ''))
  )
}

export function summary(hikes) {
  return {
    summited: new Set(hikes.flatMap((h) => h.peaks)),
    distance: hikes.reduce((total, h) => total + (h.distance ?? 0), 0),
    gain: hikes.reduce((total, h) => total + (h.gain ?? 0), 0),
  }
}

export function parseJournal(json) {
  const data = JSON.parse(json)
  const validNumber = (n, max) => n === null || (Number.isFinite(n) && n >= 0 && n <= max)
  const ids = new Set()
  if (!Array.isArray(data)) throw Error('Expected a journal')
  return data.map((h) => {
    const { id, date, peaks: summits, distance, gain, notes } = h
    if (
      typeof id !== 'string' ||
      !id ||
      ids.has(id) ||
      typeof date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      date > today() ||
      date < '1800-01-01' ||
      new Date(date).toISOString().slice(0, 10) !== date ||
      !Array.isArray(summits) ||
      !summits.length ||
      summits.length !== new Set(summits).size ||
      !summits.every((i) => Number.isInteger(i) && i > 0 && i <= peaks.length) ||
      !validNumber(distance, 9999) ||
      !validNumber(gain, 999999) ||
      typeof notes !== 'string' ||
      notes.length > 5000
    )
      throw Error('Invalid hike')
    ids.add(id)
    return { id, date, peaks: summits, distance, gain, notes }
  })
}

export function exportJournal(hikes) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(hikes, null, 2)], { type: 'application/json' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = '46er-' + today() + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
