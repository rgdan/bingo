import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'
import { loadState, saveState, type GameState } from '../../../storage/gameStorage'

export function useGame(): { state: GameState; setState: Dispatch<SetStateAction<GameState>>; storageError: string | null } {
  const [loaded] = useState(loadState)
  const [state, setState] = useState(loaded.state)
  const [storageError, setStorageError] = useState(loaded.error)

  useEffect(() => {
    if (loaded.canSave) setStorageError(saveState(state))
  }, [loaded.canSave, state])

  return { state, setState, storageError }
}
