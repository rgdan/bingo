import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Board } from '../types'
import { validateBoard } from '../utils/validation'
import { getColumnLabels, getFreeIndex, resizeBoard } from '../utils/grid'

type Props = { board: Board; onSave: (board: Board) => void; onCancel: () => void }

export function BoardEditor({ board, onSave, onCancel }: Props) {
  const [name, setName] = useState(board.name)
  const [values, setValues] = useState(board.numbers.map(value => value === null ? '' : String(value)))
  const [error, setError] = useState('')
  const size = Math.sqrt(values.length)
  const free = getFreeIndex(size)
  const labels = getColumnLabels(size)
  const inputs = useRef<(HTMLInputElement | null)[]>([])
  const form = useRef<HTMLFormElement>(null)
  useEffect(() => { form.current?.scrollIntoView({ block: 'start' }); form.current?.querySelector('input')?.focus({ preventScroll: true }) }, [])

  function change(index: number, value: string) {
    if (!/^-?\d*$/.test(value)) return
    setValues(current => current.map((item, i) => i === index ? value : item))
    setError('')
  }

  function resize(target: number) {
    const nextFree = getFreeIndex(target)
    const discarded = values.some((value, index) => {
      if (!value || index === free) return false
      const row = Math.floor(index / size)
      const column = index % size
      return row >= target || column >= target || row * target + column === nextFree
    })
    if (discarded && !window.confirm('Al cambiar el tamaño se perderán algunos números. ¿Continuar?')) return
    setValues(resizeBoard(values, target))
    setError('')
  }

  function save(event: React.FormEvent) {
    event.preventDefault()
    const numbers = values.map((value, index) => index === free ? null : value === '' ? null : Number(value))
    const message = validateBoard(numbers)
    if (message) {
      setError(message)
      const seen = new Set<number>()
      const invalid = numbers.findIndex((number, index) => {
        if (index === free) return false
        if (number === null || !Number.isSafeInteger(number) || seen.has(number)) return true
        seen.add(number)
        return false
      })
      inputs.current[invalid]?.focus()
      return
    }
    onSave({ ...board, name: name.trim() || board.name, numbers })
  }

  return <form ref={form} className="board-editor" onSubmit={save}>
    <div className="editor-heading"><h2>{board.numbers.some(number => number !== null) ? 'Editar tablero' : 'Nuevo tablero'}</h2><button type="button" className="text-button" onClick={onCancel}>Cancelar</button></div>
    <label className="name-label" htmlFor="board-name">Nombre del tablero<input id="board-name" value={name} onChange={event => setName(event.target.value)} maxLength={60} /></label>
    <div className="size-label"><label htmlFor="grid-size">Tamaño de cuadrícula</label><select id="grid-size" value={size} onChange={event => resize(Number(event.target.value))}>{Array.from({ length: 8 }, (_, index) => index + 3).map(option => <option key={option} value={option}>{option} × {option}</option>)}</select></div>
    <p className="hint">Ingresa los números de cada columna.</p>
    <div className="grid-scroll" role="region" aria-label="Cuadrícula del tablero" tabIndex={0}><div className="bingo-grid editor-grid" style={{ '--grid-size': size } as CSSProperties}>
      {labels.map((letter, index) => <span className="grid-letter" key={index}>{letter}</span>)}
      {values.map((value, index) => index === free ? <span className="free-cell" key={index}>LIBRE</span> : <input key={index} ref={element => { inputs.current[index] = element }} value={value} onChange={event => change(index, event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); let next = index + 1; if (next === free) next++; if (inputs.current[next]) inputs.current[next]?.focus(); else form.current?.querySelector<HTMLButtonElement>('button[type=submit]')?.focus() } }} inputMode="numeric" aria-invalid={!!error} aria-describedby={error ? "board-error" : undefined} aria-label={`Columna ${labels[index % size]}, fila ${Math.floor(index / size) + 1}`} />)}
    </div></div>
    {error && <p id="board-error" className="error" role="alert">{error}</p>}
    <button className="primary" type="submit">Guardar tablero</button>
  </form>
}
