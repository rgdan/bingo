import { useId, useRef, useState, type CSSProperties } from 'react'
import { getFreeIndex } from '../../boards/utils/grid'
import type { CustomRule } from '../definitions'

type Props = { rules: CustomRule[]; onChange: (rules: CustomRule[]) => void }

export function CustomRuleEditor({ rules, onChange }: Props) {
  const id = useId()
  const editor = useRef<HTMLDetailsElement>(null)
  const nameInput = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [size, setSize] = useState(5)
  const [cells, setCells] = useState<number[]>([])
  const [editing, setEditing] = useState<string | null>(null)
  const [error, setError] = useState('')
  function clear() {
    setName(''); setCells([]); setEditing(null); setError('')
  }
  function save(event: React.FormEvent) {
    event.preventDefault()
    if (!name.trim() || !cells.length) {
      setError('Escribe un nombre y selecciona al menos una casilla.')
      nameInput.current?.focus()
      return
    }
    const rule: CustomRule = { id: editing ?? `custom:${crypto.randomUUID()}`, name: name.trim(), size, cells: [...cells].sort((a, b) => a - b), enabled: rules.find(rule => rule.id === editing)?.enabled ?? true }
    onChange(editing ? rules.map(item => item.id === editing ? rule : item) : [...rules, rule])
    clear()
    if (editor.current) editor.current.open = false
  }
  return <section className="custom-rules" aria-labelledby={`${id}-title`}>
    <h3 id={`${id}-title`}>Reglas personalizadas</h3>
    <p className="hint">Selecciona las casillas necesarias para ganar. Cada regla se aplica a tableros del mismo tamaño.</p>
    {rules.map(rule => <div className="custom-rule" key={rule.id}>
      <label><input type="checkbox" checked={rule.enabled} onChange={event => onChange(rules.map(item => item.id === rule.id ? { ...item, enabled: event.target.checked } : item))} /> {rule.name} ({rule.size} × {rule.size})</label>
      <button type="button" onClick={() => { setEditing(rule.id); setName(rule.name); setSize(rule.size); setCells([...rule.cells]); setError(''); if (editor.current) editor.current.open = true; requestAnimationFrame(() => nameInput.current?.focus()) }}>Editar<span className="visually-hidden"> {rule.name}</span></button>
      <button type="button" className="danger" onClick={() => { onChange(rules.filter(item => item.id !== rule.id)); if (editing === rule.id) clear() }}>Eliminar<span className="visually-hidden"> {rule.name}</span></button>
    </div>)}
    <details ref={editor} className="custom-rule-create"><summary>{editing ? 'Editar regla' : 'Crear regla personalizada'}</summary>
    <form className="custom-rule-editor" aria-label="Regla personalizada" onSubmit={save} noValidate>
      <label htmlFor={`${id}-name`}>Nombre de la regla (obligatorio)</label>
      <input ref={nameInput} required aria-invalid={!!error && !name.trim()} aria-describedby={error ? `${id}-error` : undefined} id={`${id}-name`} value={name} maxLength={80} onChange={event => { setName(event.target.value); setError('') }} />
      <label htmlFor={`${id}-size`}>Tamaño</label>
      <select id={`${id}-size`} value={size} onChange={event => { setSize(Number(event.target.value)); setCells([]) }}>
        {Array.from({ length: 8 }, (_, index) => index + 3).map(value => <option key={value} value={value}>{value} × {value}</option>)}
      </select>
      <div className="custom-rule-grid" style={{ '--grid-size': size } as CSSProperties} role="group" aria-label="Casillas de la regla">
        {Array.from({ length: size }, (_, row) => <div className="custom-rule-row" key={row}>{Array.from({ length: size }, (_, column) => {
          const cell = row * size + column
          return <button type="button" key={cell} aria-label={`Fila ${row + 1}, columna ${column + 1}${cell === getFreeIndex(size) ? ', libre' : ''}`} aria-pressed={cells.includes(cell)} className={cells.includes(cell) ? 'active' : ''} onClick={() => setCells(current => current.includes(cell) ? current.filter(index => index !== cell) : [...current, cell])}>{cells.includes(cell) ? '✓' : '·'}</button>
        })}</div>)}
      </div>
      <p className="hint">La casilla libre cuenta como marcada. Selecciona todas las casillas necesarias para ganar.</p>
      <p className="hint">{cells.length} casillas seleccionadas</p>
      {error && <p className="error" id={`${id}-error`} role="alert">{error}</p>}
      <button type="submit" className="primary">{editing ? 'Guardar cambios' : 'Guardar regla'}</button>
      {editing && <button type="button" onClick={clear}>Cancelar</button>}
    </form></details>
  </section>
}
