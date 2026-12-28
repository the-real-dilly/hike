import React, { useRef, useEffect } from 'react'
import { X, Search, Plus, Mountain, Route, TrendingUp } from 'lucide-react'
import { num } from './data'

export function PeakArt({ id }) {
  const [sheet, start, cols, rows] =
    id < 5 ? [1, 1, 2, 2] : id < 17 ? [2, 5, 3, 4] : id < 32 ? [3, 17, 3, 5] : [4, 32, 3, 5]
  const col = (id - start) % cols
  const row = Math.floor((id - start) / cols)
  return (
    <span className="art" aria-hidden="true">
      <span
        style={{
          backgroundImage: `url(${import.meta.env.BASE_URL}images/peaks${sheet}.webp)`,
          backgroundSize: cols * 100 + '% ' + rows * 100 + '%',
          backgroundPosition: (col / (cols - 1)) * 100 + '% ' + (row / (rows - 1)) * 100 + '%',
        }}
      />
    </span>
  )
}

export function SearchField({ value, setValue, placeholder = 'Search peaks', focus = false }) {
  const input = useRef()
  return (
    <div className="search field">
      <Search size={17} />
      <input
        ref={input}
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        autoFocus={focus}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && value) {
            e.preventDefault()
            setValue('')
          }
        }}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setValue('')
            input.current.focus()
          }}
        >
          <X size={15} />
        </button>
      )}
    </div>
  )
}

export function Modal({ children, close, label }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modal-body">
        <button type="button" className="round close" aria-label="Close" onClick={close}>
          <X size={18} />
        </button>
        {children}
      </div>
    </dialog>
  )
}

export function HikeStats({ hike }) {
  return (
    <div className="hike-stats">
      <span>
        <Mountain />
        {hike.peaks.length} {hike.peaks.length === 1 ? 'peak' : 'peaks'}
      </span>
      {hike.distance != null && (
        <span>
          <Route />
          {num(hike.distance)} mi
        </span>
      )}
      {hike.gain != null && (
        <span>
          <TrendingUp />
          {num(hike.gain)} ft
        </span>
      )}
    </div>
  )
}

export function LogButton({ click }) {
  return (
    <button type="button" className="primary" onClick={click}>
      <Plus size={18} strokeWidth={2.2} />
      Log Hike
    </button>
  )
}
