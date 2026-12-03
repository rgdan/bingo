import { PATTERNS, type RuleId } from '../definitions'

type Props = { rules: RuleId[]; theme: 'light' | 'dark'; sound: boolean; onRules: (rules: RuleId[]) => void; onTheme: () => void; onSound: () => void; onDeleteAll: () => void; hasBoards: boolean }
export function Settings({ rules, theme, sound, onRules, onTheme, onSound, onDeleteAll, hasBoards }: Props) {
  return <details className="settings"><summary>Ajustes <span aria-hidden="true">⌄</span></summary><div className="settings-content">
    <h2>Reglas ganadoras</h2><p className="hint">Puedes cambiar las reglas durante la partida.</p>
    <div className="rules">{PATTERNS.map(pattern => <label className="rule" key={pattern.id}><input type="checkbox" checked={rules.includes(pattern.id)} onChange={event => onRules(event.target.checked ? [...rules, pattern.id] : rules.filter(id => id !== pattern.id))} /><span className="rule-preview" aria-hidden="true">{Array.from({ length: 25 }, (_, index) => <i key={index} className={pattern.preview.includes(index) ? 'active' : ''} />)}</span><span>{pattern.label}</span></label>)}</div>
    <div className="preferences"><label><input type="checkbox" checked={theme === 'dark'} onChange={onTheme} /> Modo oscuro</label><label><input type="checkbox" checked={sound} onChange={onSound} /> Sonido al ganar</label></div>
    <button className="danger" disabled={!hasBoards} onClick={onDeleteAll}>Eliminar todos los tableros</button>
  </div></details>
}
