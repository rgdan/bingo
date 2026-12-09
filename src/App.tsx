import { useEffect, useRef, useState } from 'react'
import { BoardEditor } from './features/boards/components/BoardEditor'
import { BoardView } from './features/boards/components/BoardView'
import type { Board } from './features/boards/types'
import { nextBoardName } from './features/boards/utils/validation'
import { CallEntry } from './features/game/components/CallEntry'
import { useGame } from './features/game/hooks/useGame'
import { Settings } from './features/patterns/components/Settings'
import { evaluateBoard } from './features/patterns/detection'
import './styles/app.css'

function playWin() {
  try {
    const context = new AudioContext()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.frequency.value = 660
    gain.gain.setValueAtTime(0.12, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.3)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(); oscillator.stop(context.currentTime + 0.3)
    oscillator.onended = () => { void context.close() }
  } catch { /* Sound is optional. */ }
}

function App() {
  const { state, setState, storageError } = useGame()
  const [editing, setEditing] = useState<Board | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const previous = useRef<Set<string> | null>(null)
  const winners = state.boards.flatMap(board => evaluateBoard(board, state.called, state.rules, state.customRules)
    .filter(result => result.remaining === 0)
    .map(result => ({ key: `${board.id}:${result.ruleId}`, text: `${board.name}: ${result.label}` })))
  const winnerKey = winners.map(winner => winner.key).join('|')

  useEffect(() => {
    const keys = new Set(winners.map(winner => winner.key))
    if (previous.current) {
      const fresh = winners.filter(winner => !previous.current?.has(winner.key))
      if (fresh.length) {
        setAnnouncement(`¡BINGO! ${fresh.map(winner => winner.text).join('. ')}`)
        if (state.sound) playWin()
      } else setAnnouncement('')
    }
    previous.current = keys
  }, [winnerKey])

  function newBoard() {
    setEditing({ id: crypto.randomUUID(), name: nextBoardName(state.boards), numbers: Array(25).fill(null) })
  }
  function saveBoard(board: Board) {
    setState(current => ({ ...current, boards: current.boards.some(item => item.id === board.id) ? current.boards.map(item => item.id === board.id ? board : item) : [...current.boards, board] }))
    setEditing(null)
  }
  function deleteBoard(board: Board) {
    if (window.confirm(`¿Eliminar ${board.name}?`)) setState(current => ({ ...current, boards: current.boards.filter(item => item.id !== board.id) }))
  }

  return <div className="app" data-theme={state.theme}>
    <header className="header"><div><h1>Bingo<span> Helper</span></h1></div><span className="header-count">{state.boards.length} {state.boards.length === 1 ? 'tablero' : 'tableros'}</span></header>
    {storageError && <p className="storage-error" role="alert">{storageError}</p>}
    <CallEntry called={state.called} onAdd={number => setState(current => ({ ...current, called: current.called.includes(number) ? current.called : [...current.called, number] }))} onUndo={() => setState(current => ({ ...current, called: current.called.slice(0, -1) }))} />
    <main>
      <div className="live-announcement" role="status" aria-live="polite">{announcement}</div>
      {winners.length > 0 && <section className="winner-banner" aria-label="Tableros ganadores"><strong>¡BINGO!</strong><span>{winners.map(winner => winner.text).join(' · ')}</span></section>}
      <section className="called-section" aria-labelledby="called-title"><div className="section-heading"><h2 id="called-title">Números cantados <span>{state.called.length}</span></h2><button className="text-button" disabled={!state.called.length} onClick={() => setState(current => ({ ...current, called: [] }))}>Borrar números cantados</button></div>
        {state.called.length ? <div className="called-list">{[...state.called].sort((a, b) => a - b).map(number => <button key={number} onClick={() => setState(current => ({ ...current, called: current.called.filter(item => item !== number) }))} aria-label={`Quitar número ${number}`}>{number}<span aria-hidden="true">×</span></button>)}</div> : <p className="empty-called">Aún no hay números cantados.</p>}
      </section>
      <div className="section-heading boards-title"><div><h2>Mis tableros</h2></div><button className="primary" onClick={newBoard}>+ Agregar tablero</button></div>
      {editing && <BoardEditor key={editing.id} board={editing} onSave={saveBoard} onCancel={() => setEditing(null)} />}
      {state.boards.length ? <div className="boards-grid">{state.boards.map(board => <BoardView key={board.id} board={board} called={state.called} rules={state.rules} customRules={state.customRules} onEdit={() => setEditing(board)} onDuplicate={() => setState(current => ({ ...current, boards: [...current.boards, { ...board, id: crypto.randomUUID(), name: nextBoardName(current.boards), numbers: [...board.numbers] }] }))} onDelete={() => deleteBoard(board)} />)}</div> : !editing && <p className="empty-boards">Todavía no tienes tableros. Agrega uno para comenzar.</p>}
      <Settings customRules={state.customRules} onCustomRules={customRules => setState(current => ({ ...current, customRules }))} rules={state.rules} theme={state.theme} sound={state.sound} onRules={rules => setState(current => ({ ...current, rules }))} onTheme={() => setState(current => ({ ...current, theme: current.theme === 'light' ? 'dark' : 'light' }))} onSound={() => setState(current => ({ ...current, sound: !current.sound }))} hasBoards={!!state.boards.length} onDeleteAll={() => { if (window.confirm('¿Eliminar todos los tableros? Esta acción no se puede deshacer.')) setState(current => ({ ...current, boards: [] })) }} />
    </main>
  </div>
}
export default App
