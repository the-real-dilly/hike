import React, { useState, useRef, useLayoutEffect } from 'react'
import { Check, ChevronRight, Focus, Minus, Plus } from 'lucide-react'
import { peaks } from './peaks'
import { rank, num, matches } from './data'
import { SearchField } from './ui'

// Web Mercator terrain tile mosaic. NW tile (600,740) at zoom 11.
function project(p) {
  return {
    x: (((p.lon + 180) / 360) * 2048 - 600) * 256,
    y: ((1 - Math.asinh(Math.tan((p.lat * Math.PI) / 180)) / Math.PI) * 1024 - 740) * 256,
  }
}
const points = peaks.map(project)
const center = project({ lat: 44.219, lon: -73.96 })
const clamp = (n, min, max) => Math.max(min, Math.min(max, n))

export default function PeakMap({ initial, summited, detail, select }) {
  const frame = useRef(null)
  const dragging = useRef(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [query, setQuery] = useState('')
  const [zoom, setZoom] = useState(initial ? 3 : 1)
  const [origin, move] = useState(initial ? project(initial) : center)
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([e]) => setSize(e.contentRect))
    observer.observe(frame.current)
    return () => observer.disconnect()
  }, [])
  const scale = Math.min(size.width / 870, size.height / 800) * zoom
  const visible = peaks.filter((p) => matches(p, query))
  function offset(viewport, extent, target) {
    if (viewport >= extent * scale) return (viewport - extent * scale) / 2
    return clamp(viewport / 2 - target * scale, viewport - extent * scale, 0)
  }
  const left = offset(size.width, 1792, origin.x)
  const top = offset(size.height, 1536, origin.y)
  function focus(p) {
    select(p)
    move(p ? project(p) : center)
    setZoom(p ? Math.max(3, zoom) : 1)
  }
  function start(e) {
    if (e.target.closest('button')) return
    dragging.current = { x: e.clientX, y: e.clientY, origin }
    frame.current.setPointerCapture(e.pointerId)
  }
  function pan(e) {
    const drag = dragging.current
    if (!drag) return
    move({
      x: clamp(drag.origin.x + (drag.x - e.clientX) / scale, 460, 1220),
      y: clamp(drag.origin.y + (drag.y - e.clientY) / scale, 340, 1160),
    })
  }
  return (
    <section className="wrap subpage map-page">
      <div className="page-head">
        <div>
          <div className="eyebrow">{summited.size} of 46 summited</div>
          <h1>
            Peak <em>Map</em>
          </h1>
        </div>
        <SearchField
          value={query}
          setValue={(value) => {
            setQuery(value)
            focus(null)
          }}
        />
      </div>
      <div className="map-layout">
        <div
          className="map"
          ref={frame}
          onPointerDown={start}
          onPointerMove={pan}
          onLostPointerCapture={() => (dragging.current = null)}
        >
          <img
            className="terrain"
            alt=""
            draggable="false"
            src={import.meta.env.BASE_URL + 'images/relief.webp'}
            style={{ left, top, width: 1792 * scale, height: 1536 * scale }}
          />
          {visible.map((p) => {
            const pt = points[p.id - 1],
              selected = initial === p
            const x = left + pt.x * scale,
              y = top + pt.y * scale
            const done = summited.has(p.id)
            if (x < 0 || x > size.width || y < 0 || y > size.height) return null
            return (
              <button
                key={p.id}
                className={'pin' + (done ? ' done' : '') + (selected ? ' selected' : '')}
                style={{ left: x, top: y, width: clamp(scale * 17, 11, 29) }}
                title={p.name}
                aria-label={p.name + (done ? ', summited' : '')}
                onClick={() => (selected ? detail(p) : focus(p))}
              >
                {selected || scale > 1.35 ? p.id : ''}
              </button>
            )
          })}
          <div className="map-tools">
            <button
              aria-label="Zoom in"
              onClick={() => setZoom(Math.min(zoom * 1.5, 10))}
              disabled={zoom >= 10}
            >
              <Plus />
            </button>
            <button
              aria-label="Zoom out"
              onClick={() => setZoom(Math.max(zoom / 1.5, 1))}
              disabled={zoom <= 1}
            >
              <Minus />
            </button>
            <button aria-label="Fit all peaks" onClick={() => focus(null)}>
              <Focus />
            </button>
          </div>
          {initial && visible.includes(initial) && (
            <button className="map-label" onClick={() => detail(initial)}>
              {initial.name} · {num(initial.elevation)} ft <ChevronRight size={16} />
            </button>
          )}
        </div>
        <div className="map-list">
          {visible.map((p) => (
            <button
              className={initial === p ? 'selected' : ''}
              key={p.id}
              onClick={() => (initial === p ? detail(p) : focus(p))}
            >
              <span>{summited.has(p.id) ? <Check size={16} className="accent" /> : rank(p.id)}</span>
              {p.name}
              <ChevronRight size={16} />
            </button>
          ))}
          {!visible.length && <p>No matching peaks.</p>}
        </div>
      </div>
      <p className="legend">
        <span>Remaining</span>
        <span>Summited</span>
        <small>Terrain © Mapzen, USGS · For progress tracking only</small>
      </p>
    </section>
  )
}
