import { useRef } from 'react'
import type { Board } from '../types'
import type { RuleId } from '../../patterns/definitions'
import { evaluateBoard } from '../../patterns/detection'

type Props = { board: Board; called: number[]; rules: RuleId[]; onEdit: () => void; onDuplicate: () => void; onDelete: () => void }

export function BoardView({ board, called, rules, onEdit, onDuplicate, onDelete }: Props) {
  const menu = useRef<HTMLDetailsElement>(null)
  function select(action: () => void) {
    if (menu.current) menu.current.open = false
    action()
  }
  const results = evaluateBoard(board, called, rules)
  const winning = new Set(results.flatMap(result => result.winningCells))
  return <article className="board">
    <div className="board-heading"><h3>{board.name}</h3><details ref={menu} className="board-menu"><summary aria-label={`Opciones de ${board.name}`}>•••</summary><div><button onClick={() => select(onEdit)}>Editar</button><button onClick={() => select(onDuplicate)}>Duplicar</button><button onClick={() => select(onDelete)}>Eliminar</button></div></details></div>
    <table className="board-table">
      <caption className="visually-hidden">Números de {board.name}</caption>
      <thead><tr>{[...'BINGO'].map((letter, index) => <th scope="col" className="grid-letter" key={index}>{letter}</th>)}</tr></thead>
      <tbody>{Array.from({ length: 5 }, (_, row) => <tr key={row}>{board.numbers.slice(row * 5, row * 5 + 5).map((number, column) => {
        const index = row * 5 + column
        const marked = number === null || called.includes(number)
        const won = winning.has(index)
        return <td key={index} className={`board-cell${marked ? ' marked' : ''}${won ? ' winning' : ''}`}>
          <div className="cell-content">{number === null ? <small>LIBRE</small> : number}{marked && <span className="cell-check" aria-hidden="true">✓</span>}
          <span className="visually-hidden">{won ? ', ganador' : marked ? ', marcado' : ''}</span></div>
        </td>
      })}</tr>)}</tbody>
    </table>
    <div className="progress-list">{results.length ? results.map(result => <div key={result.ruleId} className={result.remaining === 0 ? 'completed' : ''}><span>{result.label}</span><strong>{result.remaining === 0 ? '¡BINGO!' : `Faltan ${result.remaining}`}</strong></div>) : <p>Selecciona una regla en Ajustes.</p>}</div>
  </article>
}
