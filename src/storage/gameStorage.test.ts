import { afterEach, describe, expect, it, vi } from 'vitest'
import { initialState, loadState, saveState, STORAGE_KEY } from './gameStorage'

const validBoard = { id: '1', name: 'Tablero 1', numbers: Array.from({ length: 25 }, (_, i) => i === 12 ? null : (i % 5) * 15 + Math.floor(i / 5) + 1) }
const storage = () => {
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => data.set(key, value) })
  return data
}
afterEach(() => vi.unstubAllGlobals())

describe('game storage', () => {
  it('starts with defaults when no state has been saved', () => {
    const data = storage()
    expect(loadState()).toEqual({ state: initialState(), error: null, canSave: true })
    expect(data.size).toBe(0)
  })
  it('round trips a valid state', () => {
    storage()
    const state = { ...initialState(), boards: [validBoard], called: [1, 75] }
    expect(saveState(state)).toBeNull()
    expect(loadState()).toEqual({ state, error: null, canSave: true })
  })
  it('restores existing version 1 games with unrestricted numbers unchanged', () => {
    const data = storage()
    const numbers = [...validBoard.numbers]
    numbers[0] = 999
    numbers[1] = 0
    numbers[2] = -42
    const state = { boards: [{ id: 'saved-id', name: 'Mi tablero', numbers }], called: [999, 0, -42], rules: ['full', 'diagonals'], theme: 'dark', sound: true }
    const saved = JSON.stringify({ version: 1, state })
    data.set(STORAGE_KEY, saved)
    expect(loadState()).toEqual({ state: { ...state, customRules: [] }, error: null, canSave: true })
    expect(data.get(STORAGE_KEY)).toBe(saved)
  })
  it('loads mixed board sizes and ignores a retired size preference', () => {
    const data = storage()
    const state = { ...initialState(), boards: [validBoard, { id: '2', name: 'Cuatro', numbers: Array.from({ length: 16 }, (_, i) => i + 1) }] }
    data.set(STORAGE_KEY, JSON.stringify({ version: 1, state: { ...state, boardSize: 'invalid' } }))
    expect(loadState()).toEqual({ state, error: null, canSave: true })
  })
  it('rejects corrupt data without changing it', () => {
    const data = storage()
    for (const saved of ['{', JSON.stringify({ version: 2, state: initialState() }), JSON.stringify({ version: 1, state: { ...initialState(), called: [1, 1] } }), JSON.stringify({ version: 1, state: { ...initialState(), boards: [validBoard, validBoard] } }), JSON.stringify({ version: 1, state: { ...initialState(), rules: ['invalid'] } }), JSON.stringify({ version: 1, state: { ...initialState(), theme: 'blue' } }), JSON.stringify({ version: 1, state: { ...initialState(), sound: 1 } }), JSON.stringify({ version: 1, state: { ...initialState(), boards: [{ ...validBoard, numbers: [] }] } })]) {
      data.set(STORAGE_KEY, saved)
      expect(loadState()).toMatchObject({ canSave: false, error: expect.any(String) })
      expect(data.get(STORAGE_KEY)).toBe(saved)
    }
  })
  it.each([
    { ...initialState(), called: [1.5] },
    { ...initialState(), called: [Number.MAX_SAFE_INTEGER + 1] },
    { ...initialState(), called: [Infinity] },
    { ...initialState(), called: ['999'] },
    { ...initialState(), boards: [{ ...validBoard, numbers: [1.5, ...validBoard.numbers.slice(1)] }] },
    { ...initialState(), boards: [{ ...validBoard, numbers: [Number.MAX_SAFE_INTEGER + 1, ...validBoard.numbers.slice(1)] }] },
  ])('rejects invalid numbers in persisted state', state => {
    const data = storage()
    const saved = JSON.stringify({ version: 1, state })
    data.set(STORAGE_KEY, saved)
    expect(loadState()).toMatchObject({ canSave: false, error: expect.any(String) })
    expect(data.get(STORAGE_KEY)).toBe(saved)
  })
  it('reports inaccessible storage on read and write', () => {
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error() }, setItem: () => { throw new Error() } })
    expect(loadState()).toMatchObject({ canSave: false, error: expect.any(String) })
    expect(saveState(initialState())).toEqual(expect.any(String))
  })
})

describe('custom rule storage', () => {
  const rule = { id: 'custom:one', name: 'Letra L', size: 3, cells: [0, 3, 6, 7, 8], enabled: true }
  it('persists named custom rules and their enabled state', () => {
    storage()
    const state = { ...initialState(), customRules: [rule, { ...rule, id: 'custom:two', enabled: false }] }
    expect(saveState(state)).toBeNull()
    expect(loadState()).toEqual({ state, error: null, canSave: true })
  })
  it.each([
    null, {}, { ...rule, id: 'rows' }, { ...rule, name: ' ' }, { ...rule, name: 'a'.repeat(81) },
    { ...rule, size: 2 }, { ...rule, size: 11 }, { ...rule, size: 3.5 },
    { ...rule, cells: [] }, { ...rule, cells: [0, 0] }, { ...rule, cells: [-1] },
    { ...rule, cells: [9] }, { ...rule, cells: [0.5] }, { ...rule, enabled: 'yes' },
  ])('rejects an invalid custom rule without overwriting saved data', invalid => {
    const data = storage()
    const saved = JSON.stringify({ version: 1, state: { ...initialState(), customRules: [invalid] } })
    data.set(STORAGE_KEY, saved)
    expect(loadState()).toMatchObject({ canSave: false, error: expect.any(String) })
    expect(data.get(STORAGE_KEY)).toBe(saved)
  })
  it('rejects duplicate rule ids', () => {
    const data = storage()
    data.set(STORAGE_KEY, JSON.stringify({ version: 1, state: { ...initialState(), customRules: [rule, rule] } }))
    expect(loadState().canSave).toBe(false)
  })
})
