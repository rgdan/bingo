import { useEffect, useRef, useState } from 'react'
import type { Board } from '../types'
import { validateBoard } from '../utils/validation'

const letters = 'BINGO'

type Props = { board: Board; onSave: (board: Board) => void; onCancel: () => void }

export function BoardEditor({ board, onSave, onCancel }: Props) {
  const [name, setName] = useState(board.name)
  const [values, setValues] = useState(board.numbers.map(value => value === null ? '' : String(value)))
  const [error, setError] = useState('')
  const inputs = useRef<(HTMLInputElement | null)[]>([])
  const form = useRef<HTMLFormElement>(null)
  useEffect(() => { form.current?.scrollIntoView({ block: 'start' }); form.current?.querySelector('input')?.focus({ preventScroll: true }) }, [])

  function change(index: number, value: string) {
    if (!/^\d{0,2}$/.test(value)) return
    setValues(current => current.map((item, i) => i === index ? value : item))
    setError('')
    if (value.length === 2) {
      let next = index + 1
      if (next === 12) next++
      inputs.current[next]?.focus()
    }
  }

  function save(event: React.FormEvent) {
    event.preventDefault()
    const numbers = values.map((value, index) => index === 12 ? null : value === '' ? null : Number(value))
    const message = validateBoard(numbers)
    if (message) {
      setError(message)
      const seen = new Set<number>()
      const invalid = numbers.findIndex((number, index) => {
        if (index === 12) return false
        const min = index % 5 * 15 + 1
        if (number === null || number < min || number > min + 14 || seen.has(number)) return true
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
    <p className="hint">Ingresa los números de cada columna.</p>
    <div className="bingo-grid editor-grid">
      {[...letters].map((letter, index) => <span className="grid-letter" key={index}>{letter}<small>{index * 15 + 1}–{index * 15 + 15}</small></span>)}
      {values.map((value, index) => index === 12 ? <span className="free-cell" key={index}>LIBRE</span> : <input key={index} ref={element => { inputs.current[index] = element }} value={value} onChange={event => change(index, event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); let next = index + 1; if (next === 12) next++; if (inputs.current[next]) inputs.current[next]?.focus(); else form.current?.querySelector<HTMLButtonElement>('button[type=submit]')?.focus() } }} inputMode="numeric" pattern="[0-9]*" aria-invalid={!!error} aria-describedby={error ? "board-error" : undefined} aria-label={`${letters[index % 5]}, fila ${Math.floor(index / 5) + 1}`} />)}
    </div>
    {error && <p id="board-error" className="error" role="alert">{error}</p>}
    <button className="primary" type="submit">Guardar tablero</button>
  </form>
}
