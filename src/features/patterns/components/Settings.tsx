import { PATTERNS, type CustomRule, type RuleId } from '../definitions'
import { CustomRuleEditor } from './CustomRuleEditor'

const descriptions: Record<RuleId, string> = {
  corners: 'Marca las cuatro esquinas.',
  full: 'Marca todas las casillas.',
  rows: 'Completa cualquier fila horizontal.',
  columns: 'Completa cualquier columna vertical.',
  diagonals: 'Completa cualquiera de las dos diagonales.',
  'double-diagonals': 'Completa las dos diagonales a la vez.',
}

type Props = { rules: RuleId[]; customRules: CustomRule[]; theme: 'light' | 'dark'; sound: boolean; onRules: (rules: RuleId[]) => void; onCustomRules: (rules: CustomRule[]) => void; onTheme: () => void; onSound: () => void; onDeleteAll: () => void; hasBoards: boolean }
export function Settings({ rules, customRules, theme, sound, onRules, onCustomRules, onTheme, onSound, onDeleteAll, hasBoards }: Props) {
  const activeCount = rules.length + customRules.filter(rule => rule.enabled).length
  return <section className="settings" aria-label="Reglas y ajustes">
    <details open className="win-settings"><summary>Cómo ganar <span>{activeCount} {activeCount === 1 ? 'regla activa' : 'reglas activas'}</span></summary>
      <div className="settings-content">
        <p className="hint">Activa una o varias reglas. Basta con completar una para ganar. Los cambios se guardan automáticamente.</p>
        {!activeCount && <p className="error" role="status">Activa al menos una regla para detectar ganadores.</p>}
        <fieldset className="rule-fieldset"><legend>Reglas clásicas</legend>
          <div className="rules">{PATTERNS.map(pattern => <label className={`rule${rules.includes(pattern.id) ? ' selected' : ''}`} key={pattern.id}>
            <input type="checkbox" checked={rules.includes(pattern.id)} onChange={event => onRules(event.target.checked ? [...rules, pattern.id] : rules.filter(id => id !== pattern.id))} />
            <span className="rule-preview" aria-hidden="true">{Array.from({ length: 25 }, (_, index) => <i key={index} className={pattern.preview.includes(index) ? 'active' : ''} />)}</span>
            <span className="rule-copy"><strong>{pattern.label}</strong><small>{descriptions[pattern.id]}</small></span>
          </label>)}</div>
        </fieldset>
        <CustomRuleEditor rules={customRules} onChange={onCustomRules} />
      </div>
    </details>
    <details className="app-settings"><summary>Ajustes de la aplicación</summary><div className="settings-content">
      <fieldset className="preferences"><legend>Preferencias</legend><label><input type="checkbox" checked={theme === 'dark'} onChange={onTheme} /> Modo oscuro</label><label><input type="checkbox" checked={sound} onChange={onSound} /> Sonido al ganar</label></fieldset>
      <div className="delete-boards"><h3>Eliminar tableros</h3><p className="hint">Borra todos los tableros guardados en este dispositivo.</p><button className="danger" disabled={!hasBoards} onClick={onDeleteAll}>Eliminar todos los tableros</button></div>
    </div></details>
  </section>
}
