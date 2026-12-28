import React, { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  LayoutGrid,
  List,
  MapPin,
  Menu,
  Mountain,
  MountainSnow,
  Plus,
  Route,
  Settings,
  TrendingUp,
  X,
} from 'lucide-react'
import { peaks } from './peaks'
import { num, rank, summary, matches, storageKey, parseJournal } from './data'
import { SearchField, LogButton, PeakArt, Modal } from './ui'
import { HikeForm, Journal, Detail, SettingsPanel } from './Journal'
import PeakMap from './PeakMap'
import './style.css'

const routes = { overview: 'Overview', map: 'Peak Map', journal: 'Journal' }
const getPage = () =>
  Object.hasOwn(routes, location.hash.slice(1)) ? location.hash.slice(1) : 'overview'

function Header({ page, log, settings }) {
  const [menu, setMenu] = useState(false)
  const links = Object.entries(routes).map(([key, label]) => (
    <a
      key={key}
      href={'#' + key}
      aria-current={page === key ? 'page' : undefined}
      onClick={() => {
        setMenu(false)
        window.scrollTo(0, 0)
      }}
    >
      {label}
    </a>
  ))
  return (
    <header>
      <div className="wrap bar">
        <a href="#overview" className="brand" aria-label="46er overview" onClick={() => setMenu(false)}>
          <img src={import.meta.env.BASE_URL + 'mountains.svg'} alt="" />
          46er
        </a>
        <nav aria-label="Main">{links}</nav>
        <div className="actions">
          <LogButton
            click={() => {
              setMenu(false)
              log()
            }}
          />
          <button className="round desktop" aria-label="Settings" onClick={settings}>
            <Settings size={19} />
          </button>
          <button
            className="round mobile"
            aria-expanded={menu}
            aria-label="Navigation"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {menu && (
        <>
          <button className="veil" aria-label="Close menu" onClick={() => setMenu(false)} />
          <nav className="mobile-menu">
            {links}
            <button
              onClick={() => {
                setMenu(false)
                settings()
              }}
            >
              Settings
            </button>
          </nav>
        </>
      )}
    </header>
  )
}

function Overview({ stats }) {
  const count = stats.summited.size
  const pct = (count / peaks.length) * 100
  return (
    <section className="hero">
      <div className="landscape" />
      <div className="wrap hero-content">
        <div className="eyebrow">Adirondack High Peaks</div>
        <h1>
          My 46er <em>Journey</em>
        </h1>
        <div className="summary">
          <div className="progress-label">
            <strong>{count}</strong>
            <span className="slash">/</span>
            <b>46</b>
            <span>peaks summited</span>
            <span className="pct">{Math.round(pct)}%</span>
          </div>
          <div
            className="track"
            role="progressbar"
            aria-label="Peaks summited"
            aria-valuenow={count}
            aria-valuemin="0"
            aria-valuemax="46"
          >
            <div style={{ width: pct + '%' }} />
          </div>
          <div className="stats">
            <div>
              <MountainSnow />
              <span>
                <b>{46 - count}</b> remaining
              </span>
            </div>
            <div>
              <Route />
              <span>
                <b>{num(stats.distance)}</b> mi hiked
              </span>
            </div>
            <div>
              <TrendingUp />
              <span>
                <b>{num(stats.gain)}</b> ft gained
              </span>
            </div>
          </div>
        </div>
        <a className="location" href="#map" aria-label="View Adirondack Park on peak map">
          <MapPin size={15} /> Adirondack Park, NY
        </a>
      </div>
    </section>
  )
}

function PeakCard({ peak, done, log, detail }) {
  const label = done ? 'Summited' : 'Log hike'
  return (
    <article className={'peak' + (done ? ' done' : '')}>
      <button className="peak-main" onClick={() => detail(peak)}>
        <PeakArt id={peak.id} />
        <span className="rank">#{rank(peak.id)}</span>
        <span className="peak-info">
          <span className="peak-name">{peak.name}</span>
          <span className="elevation">
            <Mountain size={15} />
            {num(peak.elevation)} ft
          </span>
        </span>
      </button>
      <button
        className="round status"
        title={label}
        aria-label={label + ' — ' + peak.name}
        onClick={() => (done ? detail(peak) : log(peak))}
      >
        {done ? <Check size={17} strokeWidth={2.6} /> : <Plus size={18} />}
      </button>
    </article>
  )
}

const orders = {
  Elevation: (a, b) => a.id - b.id,
  'Lowest first': (a, b) => b.id - a.id,
  'Name A–Z': (a, b) => a.name.localeCompare(b.name),
  'Name Z–A': (a, b) => b.name.localeCompare(a.name),
}

function Collection({ summited, log, detail }) {
  const [filter, setFilter] = useState('All Peaks')
  const [query, setQuery] = useState('')
  const [order, setOrder] = useState('Elevation')
  const [view, setView] = useState('Grid')
  const visible = peaks
    .filter(
      (p) =>
        matches(p, query) && (filter === 'All Peaks' || summited.has(p.id) === (filter === 'Summited')),
    )
    .sort(orders[order])
  return (
    <section className="wrap collection" aria-label="High Peaks">
      <div className="toolbar">
        <div className="filters">
          {['All Peaks', 'Summited', 'Remaining'].map((f) => (
            <button key={f} aria-pressed={f === filter} onClick={() => setFilter(f)}>
              {f}
              <span>
                {f === 'All Peaks' ? 46 : f === 'Summited' ? summited.size : 46 - summited.size}
              </span>
            </button>
          ))}
        </div>
        <div className="tools">
          <SearchField value={query} setValue={setQuery} />
          <div className="field sort">
            <ArrowUpDown size={16} />
            <span>{order}</span>
            <ChevronDown size={14} />
            <select aria-label="Sort peaks" value={order} onChange={(e) => setOrder(e.target.value)}>
              {Object.keys(orders).map((k) => (
                <option key={k} value={k}>
                  {k === 'Elevation' ? 'Elevation (highest)' : k}
                </option>
              ))}
            </select>
          </div>
          <div className="view">
            {[
              ['Grid', LayoutGrid],
              ['List', List],
            ].map(([name, Icon]) => (
              <button
                key={name}
                aria-pressed={view === name}
                aria-label={name + ' view'}
                title={name + ' view'}
                onClick={() => setView(name)}
              >
                <Icon size={18} />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className={view.toLowerCase()}>
        {visible.map((p) => (
          <PeakCard key={p.id} peak={p} done={summited.has(p.id)} log={log} detail={detail} />
        ))}
      </div>
      {!visible.length && (
        <div className="empty">
          <MountainSnow />
          <h2>
            {query
              ? 'No matching peaks'
              : filter === 'Summited'
                ? 'No summits logged yet'
                : 'All 46 summited!'}
          </h2>
          {query ? (
            <button
              className="secondary"
              onClick={() => {
                setFilter('All Peaks')
                setQuery('')
              }}
            >
              Show all peaks
            </button>
          ) : filter === 'Summited' ? (
            <LogButton click={() => log()} />
          ) : (
            <a className="secondary" href="#journal">
              View journal
            </a>
          )}
        </div>
      )}
    </section>
  )
}

function readHikes() {
  try {
    return parseJournal(localStorage.getItem(storageKey) ?? '[]')
  } catch {
    return null
  }
}

function App() {
  const [page, setPage] = useState(getPage)
  const [modal, open] = useState(null)
  const [records, setRecords] = useState(readHikes)
  const [toast, notify] = useState('')
  const [error, setError] = useState('')
  const [mapPeak, setMapPeak] = useState(null)
  const hikes = [...(records || [])].sort((a, b) => b.date.localeCompare(a.date))
  const stats = summary(hikes)
  const close = () => {
    open(null)
    setError('')
  }
  const log = (peak) => open({ type: 'Log hike', peak })
  const edit = (hike) => open({ type: 'Edit hike', hike })
  const detail = (peak) => open({ type: 'Peak details', peak })
  const settings = () => open({ type: 'Settings' })

  useEffect(() => {
    const change = () => {
      close()
      setPage(getPage())
      window.scrollTo(0, 0)
    }
    const sync = (e) => {
      if (e.key === storageKey || e.key === null) setRecords(readHikes())
    }
    window.addEventListener('hashchange', change)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('storage', sync)
    }
  }, [])
  useEffect(() => {
    if (!toast) return
    const timeout = setTimeout(() => notify(''), 3200)
    return () => clearTimeout(timeout)
  }, [toast])

  function persist(next, message) {
    try {
      if (records === null && modal.type !== 'Settings') throw Error()
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      setError('Unable to save. Check your browser storage and try again.')
      return
    }
    setRecords(next)
    close()
    notify(
      stats.summited.size < 46 && summary(next).summited.size === 46
        ? 'All 46 peaks summited. Congratulations!'
        : message,
    )
  }

  return (
    <>
      <Header page={page} log={log} settings={settings} />
      <main>
        {records === null && (
          <p className="warning" role="alert">
            Your local hike data could not be read. Check storage or restore a backup in Settings.
          </p>
        )}
        {page === 'overview' && (
          <>
            <Overview stats={stats} />
            <Collection summited={stats.summited} log={log} detail={detail} />
          </>
        )}
        {page === 'journal' && <Journal hikes={hikes} edit={edit} log={log} />}
        {page === 'map' && (
          <PeakMap initial={mapPeak} summited={stats.summited} detail={detail} select={setMapPeak} />
        )}
      </main>
      <footer className="wrap">
        <span>46er &nbsp; / &nbsp; Adirondack High Peaks</span>
        <button onClick={settings}>Settings &amp; backups</button>
      </footer>
      {modal && (
        <Modal key={modal.type} close={close} label={modal.type}>
          {modal.type === 'Settings' ? (
            <SettingsPanel hikes={hikes} persist={persist} />
          ) : modal.type === 'Peak details' ? (
            <Detail
              peak={modal.peak}
              hikes={hikes}
              log={log}
              edit={edit}
              showMap={() => {
                setMapPeak(modal.peak)
                close()
                location.hash = 'map'
              }}
            />
          ) : (
            <HikeForm
              hike={modal.hike}
              selected={modal.peak}
              summited={stats.summited}
              close={close}
              save={(h) =>
                persist(
                  modal.hike ? hikes.map((old) => (h.id === old.id ? h : old)) : [h, ...hikes],
                  modal.hike ? 'Hike updated' : 'Hike logged',
                )
              }
              remove={() =>
                persist(
                  hikes.filter((h) => h.id !== modal.hike.id),
                  'Hike deleted',
                )
              }
            />
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={17} />
          {toast}
        </div>
      )}
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
