import { useRef, useState } from 'react'

type Props = { called: number[]; onAdd: (number: number) => void; onUndo: () => void }
export function CallEntry({ called, onAdd, onUndo }: Props) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  function submit(event: React.FormEvent) {
    event.preventDefault()
    const number = Number(value)
    if (!/^\d+$/.test(value) || number < 1 || number > 75) { setError('Ingresa un número del 1 al 75.'); return }
    if (called.includes(number)) { setError(`El ${number} ya fue cantado.`); return }
    onAdd(number); setValue(''); setError(''); input.current?.focus()
  }
  return <div className="call-bar"><form className="call-form" onSubmit={submit} noValidate>
    <label htmlFor="call-number">Número cantado</label><div className="call-controls"><input ref={input} id="call-number" inputMode="numeric" pattern="[0-9]*" autoComplete="off" placeholder="1–75" value={value} onChange={event => { setValue(event.target.value); setError('') }} aria-describedby={error ? 'call-error' : undefined} aria-invalid={!!error} /><button className="primary" type="submit">Agregar</button><button type="button" onClick={onUndo} disabled={!called.length}>Deshacer</button></div>
    {error && <p id="call-error" className="error" role="alert">{error}</p>}
  </form></div>
}
