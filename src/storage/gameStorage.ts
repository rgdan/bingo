import type { Board } from '../features/boards/types'
import { validateBoard } from '../features/boards/utils/validation'
import { PATTERNS, type RuleId, type CustomRule, isCustomRule } from '../features/patterns/definitions'

export type GameState = {
  boards: Board[]
  called: number[]
  rules: RuleId[]
  customRules: CustomRule[]
  theme: 'light' | 'dark'
  sound: boolean
}

export const STORAGE_KEY = 'bingo-helper-v1'

export function initialState(): GameState {
  return {
    boards: [], called: [], rules: ['corners', 'rows'], customRules: [],
    theme: typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    sound: false,
  }
}

function validState(value: unknown): value is GameState {
  if (!value || typeof value !== 'object') return false
  const state = value as GameState
  if (!Array.isArray(state.boards) || !Array.isArray(state.called) || !Array.isArray(state.rules)) return false
  if (state.theme !== 'light' && state.theme !== 'dark' || typeof state.sound !== 'boolean') return false
  if (!state.boards.every(board => board && typeof board.id === 'string' && board.id.length > 0 && typeof board.name === 'string' && board.name.trim().length > 0 && Array.isArray(board.numbers) && validateBoard(board.numbers) === null)) return false
  if (new Set(state.boards.map(board => board.id)).size !== state.boards.length) return false
  if (!state.called.every(Number.isSafeInteger) || new Set(state.called).size !== state.called.length) return false
  if (state.customRules !== undefined && (!Array.isArray(state.customRules) || !state.customRules.every(isCustomRule) || new Set(state.customRules.map(rule => rule.id)).size !== state.customRules.length)) return false
  const ids = PATTERNS.map(pattern => pattern.id)
  return state.rules.every(rule => ids.includes(rule)) && new Set(state.rules).size === state.rules.length
}

export function loadState(): { state: GameState; error: string | null; canSave: boolean } {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === null) return { state: initialState(), error: null, canSave: true }
    const data: unknown = JSON.parse(saved)
    if (!data || typeof data !== 'object' || !('version' in data) || data.version !== 1 || !('state' in data) || !validState(data.state)) throw new Error('Invalid state')
    const { boards, called, rules, customRules = [], theme, sound } = data.state
    return { state: { boards, called, rules, customRules, theme, sound }, error: null, canSave: true }
  } catch {
    return { state: initialState(), error: 'No se pudieron leer los datos guardados. Los cambios no se guardarán.', canSave: false }
  }
}

export function saveState(state: GameState): string | null {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, state }))
    return null
  } catch {
    return 'No se pudieron guardar los cambios en este dispositivo.'
  }
}
