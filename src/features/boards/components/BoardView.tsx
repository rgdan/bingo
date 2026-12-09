import { useRef } from 'react'
import type { Board } from '../types'
import type { RuleId, CustomRule } from '../../patterns/definitions'
import { evaluateBoard } from '../../patterns/detection'
import { getColumnLabels, getGridSize } from '../utils/grid'
import type { CSSProperties } from 'react'

type Props = { board: Board; called: number[]; rules: RuleId[]; customRules?: CustomRule[]; onEdit: () => void; onDuplicate: () => void; onDelete: () => void }

export function BoardView({ board, called, rules, customRules, onEdit, onDuplicate, onDelete }: Props) {
  const menu = useRef<HTMLDetailsElement>(null)
  function select(action: () => void) {
    if (menu.current) menu.current.open = false
    action()
  }
  const size = getGridSize(board.numbers)
  const results = evaluateBoard(board, called, rules, customRules)
  const winning = new Set(results.flatMap(result => result.winningCells))
  return <article className="board">
    <div className="board-heading"><h3>{board.name} <small>({size} × {size})</small></h3><details ref={menu} className="board-menu"><summary aria-label={`Opciones de ${board.name}`}>•••</summary><div><button onClick={() => select(onEdit)}>Editar</button><button onClick={() => select(onDuplicate)}>Duplicar</button><button onClick={() => select(onDelete)}>Eliminar</button></div></details></div>
    <div className="table-scroll" role="region" aria-label={`Cuadrícula de ${board.name}`} tabIndex={0}><table className="board-table" style={{ '--grid-size': size } as CSSProperties}>
      <caption className="visually-hidden">Números de {board.name}</caption>
      <thead><tr>{getColumnLabels(size).map((letter, index) => <th scope="col" className="grid-letter" key={index}>{letter}</th>)}</tr></thead>
      <tbody>{Array.from({ length: size }, (_, row) => <tr key={row}>{board.numbers.slice(row * size, row * size + size).map((number, column) => {
        const index = row * size + column
        const marked = number === null || called.includes(number)
        const won = winning.has(index)
        return <td key={index} className={`board-cell${marked ? ' marked' : ''}${won ? ' winning' : ''}`}>
          <div className="cell-content" tabIndex={number !== null && String(number).length > 6 ? 0 : undefined}>{number === null ? <small>LIBRE</small> : number}{marked && <span className="cell-check" aria-hidden="true">✓</span>}
          <span className="visually-hidden">{won ? ', ganador' : marked ? ', marcado' : ''}</span></div>
        </td>
      })}</tr>)}</tbody>
    </table></div>
    <div className="progress-list">{results.length ? results.map(result => <div key={result.ruleId} className={result.remaining === 0 ? 'completed' : ''}><span>{result.label}</span><strong>{result.remaining === 0 ? '¡BINGO!' : `Faltan ${result.remaining}`}</strong></div>) : <p>Selecciona una regla en Ajustes.</p>}</div>
  </article>
}
