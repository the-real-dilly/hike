import React, { useState } from 'react'
import {
  BookOpen,
  Check,
  ChevronRight,
  Download,
  MapPin,
  Mountain,
  Pencil,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { peaks } from './peaks'
import { rank, num, dateLabel, today, matches, peakNames, exportJournal, parseJournal } from './data'
import { HikeStats, LogButton, PeakArt, SearchField } from './ui'

export function HikeForm({ hike, selected, summited, close, save, remove }) {
  const [ids, setIds] = useState(hike?.peaks ?? (selected ? [selected.id] : []))
  const [search, setSearch] = useState('')
  const [picking, setPicking] = useState(!ids.length)
  const [confirm, setConfirm] = useState(false)
  const choices = peaks.filter((p) => matches(p, search))
  function toggle(id) {
    setIds(ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id])
    setSearch('')
  }
  function submit(e) {
    e.preventDefault()
    if (!ids.length || confirm) return
    const fields = new FormData(e.currentTarget)
    const optional = (key) => (fields.get(key) === '' ? null : Number(fields.get(key)))
    save({
      id: hike?.id ?? crypto.getRandomValues(new Uint32Array(4)).join('-'),
      peaks: ids,
      date: fields.get('date'),
      distance: optional('distance'),
      gain: optional('gain'),
      notes: fields.get('notes').trim(),
    })
  }
  return (
    <form className="inset hike-form" onSubmit={submit}>
      <h2>{hike ? 'Edit hike' : 'Log a hike'}</h2>
      <div className="label">
        Peaks summited{' '}
        {ids.length > 0 && (
          <button type="button" className="link" onClick={() => setPicking(!picking)}>
            {picking ? 'Done' : '+ Add peaks'}
          </button>
        )}
      </div>
      {!!ids.length && (
        <div className="chips">
          {ids.map((id) => (
            <button
              type="button"
              key={id}
              aria-label={'Remove ' + peaks[id - 1].name}
              onClick={() => {
                toggle(id)
                if (ids.length === 1) setPicking(true)
              }}
            >
              {peaks[id - 1].name} <X size={14} />
            </button>
          ))}
        </div>
      )}
      {picking && (
        <div
          className="picker"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
              e.preventDefault()
              if (choices[0]) toggle(choices[0].id)
            }
          }}
        >
          <SearchField value={search} setValue={setSearch} placeholder="Find a peak" />
          <div className="choices">
            {choices.map((p) => (
              <button
                type="button"
                key={p.id}
                aria-pressed={ids.includes(p.id)}
                onClick={() => toggle(p.id)}
              >
                <span className="box">{ids.includes(p.id) && <Check size={13} />}</span>
                {p.name}
                {summited.has(p.id) && (
                  <Check size={13} className="accent" aria-label="Previously summited" />
                )}
                <span>{num(p.elevation)} ft</span>
              </button>
            ))}
            {!choices.length && <p>No peaks found.</p>}
          </div>
        </div>
      )}
      <label>
        Hike date
        <input
          name="date"
          type="date"
          required
          min="1800-01-01"
          max={today()}
          defaultValue={hike?.date ?? today()}
        />
      </label>
      <div className="split">
        <label>
          Distance (mi)
          <input
            name="distance"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            max="9999"
            defaultValue={hike?.distance}
            placeholder="Optional"
          />
        </label>
        <label>
          Elevation gain (ft)
          <input
            name="gain"
            type="number"
            inputMode="numeric"
            min="0"
            max="999999"
            defaultValue={hike?.gain}
            placeholder="Optional"
          />
        </label>
      </div>
      <label>
        Notes
        <textarea
          name="notes"
          maxLength={5000}
          placeholder="What do you want to remember?"
          defaultValue={hike?.notes}
        />
      </label>
      {confirm ? (
        <div className="confirm">
          <p>Delete this hike and update your progress? This cannot be undone.</p>
          <div className="buttons">
            <button type="button" className="secondary" onClick={() => setConfirm(false)}>
              Keep hike
            </button>
            <button type="button" className="primary danger" onClick={remove}>
              Delete hike
            </button>
          </div>
        </div>
      ) : (
        <div className="buttons">
          {hike && (
            <button
              type="button"
              className="delete"
              aria-label="Delete hike"
              onClick={() => setConfirm(true)}
            >
              <Trash2 size={18} />
            </button>
          )}
          <button type="button" onClick={close} className="secondary">
            Cancel
          </button>
          <button type="submit" disabled={!ids.length} className="primary">
            {hike ? 'Save changes' : 'Save hike'}
          </button>
        </div>
      )}
    </form>
  )
}

export function Journal({ hikes, log, edit }) {
  const [query, setQuery] = useState('')
  const visible = hikes.filter((h) =>
    (peakNames(h) + ' ' + h.notes + ' ' + h.date + ' ' + dateLabel(h.date))
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  )
  return (
    <section className="wrap subpage journal">
      <div className="page-head">
        <div>
          <div className="eyebrow">
            {hikes.length} {hikes.length === 1 ? 'hike' : 'hikes'} logged
          </div>
          <h1>
            Hike <em>Journal</em>
          </h1>
        </div>
        {!!hikes.length && (
          <SearchField value={query} setValue={setQuery} placeholder="Search journal" />
        )}
      </div>
      {!hikes.length ? (
        <div className="empty journal-empty">
          <BookOpen />
          <h2>Your first hike goes here</h2>
          <p>Log a hike to keep your summits, mileage and trail notes together.</p>
          <LogButton click={() => log()} />
        </div>
      ) : !visible.length ? (
        <div className="empty">
          <h2>No matching hikes</h2>
          <button className="secondary" onClick={() => setQuery('')}>
            Clear search
          </button>
        </div>
      ) : (
        visible.map((h) => (
          <article key={h.id} className="entry">
            <div className="entry-art">
              <PeakArt id={h.peaks[0]} />
            </div>
            <div className="entry-text">
              <time dateTime={h.date}>{dateLabel(h.date)}</time>
              <h2>{peakNames(h)}</h2>
              <HikeStats hike={h} />
              {h.notes && <p>{h.notes}</p>}
            </div>
            <button
              className="round"
              onClick={() => edit(h)}
              aria-label={'Edit hike ' + dateLabel(h.date)}
            >
              <Pencil size={17} />
            </button>
          </article>
        ))
      )}
    </section>
  )
}

export function Detail({ peak, hikes, log, edit, showMap }) {
  const history = hikes.filter((h) => h.peaks.includes(peak.id))
  return (
    <>
      <div className="detail-art">
        <PeakArt id={peak.id} />
        <span className="rank">#{rank(peak.id)}</span>
        <h2>{peak.name}</h2>
      </div>
      <div className="inset detail">
        <div className="facts">
          <span>
            <Mountain size={17} />
            {num(peak.elevation)} ft
          </span>
          <button className="link" onClick={showMap}>
            <MapPin size={15} />
            {peak.lat}° N, {Math.abs(peak.lon)}° W
          </button>
        </div>
        <div className="page-head">
          <h3>Summit history</h3>
          <LogButton click={() => log(peak)} />
        </div>
        {!history.length && <p>You haven’t logged a hike to this peak yet.</p>}
        {history.map((h) => (
          <button key={h.id} onClick={() => edit(h)} className="history">
            <div>
              {dateLabel(h.date)}
              <HikeStats hike={h} />
            </div>
            <ChevronRight size={18} />
          </button>
        ))}
      </div>
    </>
  )
}

export function SettingsPanel({ hikes, persist }) {
  const [pending, setPending] = useState(null)
  const [error, setError] = useState(false)
  async function checkFile(e) {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ''
    setError(false)
    try {
      const data = parseJournal(await file.text())
      if (!data.length) throw Error()
      setPending(data)
    } catch {
      setError(true)
    }
  }
  return (
    <div className="inset settings">
      <h2>Settings</h2>
      <h3>Journal backups</h3>
      <p>
        Your {hikes.length} {hikes.length === 1 ? 'hike is' : 'hikes are'} saved in this browser only.
        Export a backup before clearing site data or changing devices.
      </p>
      <div className="split">
        <button className="secondary" disabled={!hikes.length} onClick={() => exportJournal(hikes)}>
          <Download size={16} />
          Export
        </button>
        <label className="secondary file">
          <Upload size={16} />
          Import
          <input type="file" accept=".json,application/json" onChange={checkFile} />
        </label>
      </div>
      {error && <p role="alert">Choose a valid 46er JSON backup with at least one hike.</p>}
      {pending && (
        <div className="confirm">
          <p>
            Replace your journal with {pending.length} imported {pending.length === 1 ? 'hike' : 'hikes'}
            ? This overwrites all current entries.
          </p>
          <div className="buttons">
            <button className="secondary" onClick={() => setPending(null)}>
              Cancel
            </button>
            <button className="primary" onClick={() => persist(pending, 'Journal restored')}>
              Replace journal
            </button>
          </div>
        </div>
      )}
      <h3>About 46er</h3>
      <p>
        Each distinct peak counts once toward the 46. All hikes contribute to your distance and elevation
        gain, including repeat summits.
      </p>
      <p className="credits">
        Rank and elevation from the{' '}
        <a href="https://adk46er.org/peaks/" target="_blank" rel="noreferrer">
          Adirondack 46ers
        </a>
        . Coordinates from{' '}
        <a href="https://en.wikipedia.org/wiki/Adirondack_High_Peaks" target="_blank" rel="noreferrer">
          Wikipedia contributors
        </a>
        . Terrain from{' '}
        <a
          href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md"
          target="_blank"
          rel="noreferrer"
        >
          Mapzen
        </a>{' '}
        and USGS. Landscapes are AI illustrations. The map is for tracking progress only.
      </p>
    </div>
  )
}
