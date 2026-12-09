import { describe, expect, it } from 'vitest'
import type { Board } from '../boards/types'
import { evaluateBoard } from './detection'
import { getAlternatives, type RuleId } from './definitions'

const board: Board = { id: '1', name: 'Tablero 1', numbers: Array.from({ length: 25 }, (_, i) => i === 12 ? null : (i % 5) * 15 + Math.floor(i / 5) + 1) }
const calls = (indexes: number[]) => indexes.filter(i => i !== 12).map(i => board.numbers[i] as number)
const result = (rule: RuleId, indexes: number[]) => evaluateBoard(board, calls(indexes), [rule])[0]

const cases: [RuleId, number[]][] = [
  ['corners', [0, 4, 20, 24]],
  ['full', Array.from({ length: 25 }, (_, i) => i)],
  ['rows', [10, 11, 12, 13, 14]],
  ['columns', [2, 7, 12, 17, 22]],
  ['diagonals', [0, 6, 12, 18, 24]],
  ['double-diagonals', [0, 4, 6, 8, 12, 16, 18, 20, 24]],
]

describe('evaluateBoard', () => {
  const lines: [RuleId, number[]][] = [
    ...Array.from({ length: 5 }, (_, row): [RuleId, number[]] => ['rows', Array.from({ length: 5 }, (_, column) => row * 5 + column)]),
    ...Array.from({ length: 5 }, (_, column): [RuleId, number[]] => ['columns', Array.from({ length: 5 }, (_, row) => row * 5 + column)]),
    ['diagonals', [0, 6, 12, 18, 24]],
    ['diagonals', [4, 8, 12, 16, 20]],
  ]
  it.each(lines)('detects each %s alternative and reports its incomplete state', (rule, indexes) => {
    expect(result(rule, indexes)).toMatchObject({ remaining: 0, winningCells: indexes })
    expect(result(rule, indexes.slice(1))).toMatchObject({ remaining: 1, winningCells: [] })
  })
  it.each([
    ['rows', [0, 1, 2, 5], 2],
    ['columns', [0, 5, 10, 1], 2],
    ['diagonals', [0, 6, 18, 4], 1],
  ] as [RuleId, number[], number][])('reports the closest of partially completed %s', (rule, indexes, remaining) => {
    expect(result(rule, indexes)).toMatchObject({ remaining, winningCells: [] })
  })
  it.each(cases)('detects %s with the free center and recomputes after undo', (rule, indexes) => {
    expect(result(rule, indexes)).toMatchObject({ ruleId: rule, remaining: 0, winningCells: expect.arrayContaining(indexes) })
    const incomplete = result(rule, indexes.filter(i => i !== indexes[0]))
    expect(incomplete.remaining).toBe(1)
    expect(incomplete.winningCells).toEqual([])
  })
  it('does not evaluate disabled rules', () => {
    expect(evaluateBoard(board, calls(cases[0][1]), [])).toEqual([])
    expect(evaluateBoard(board, calls(cases[0][1]), ['rows'])[0].remaining).toBeGreaterThan(0)
  })
  it('combines cells from multiple completed alternatives', () => {
    const rows = [0, 1, 2, 3, 4, 10, 11, 12, 13, 14]
    expect(result('rows', rows).winningCells).toEqual(rows)
    const diagonals = cases[5][1]
    expect(result('diagonals', diagonals).winningCells).toHaveLength(9)
  })
  it('detects simultaneous wins on separate boards', () => {
    const other = { ...board, id: '2' }
    expect([board, other].map(item => evaluateBoard(item, calls(cases[0][1]), ['corners'])[0].remaining)).toEqual([0, 0])
  })
})

describe('variable grid detection', () => {
  it.each([3, 4, 5, 6, 7, 8, 9, 10])('evaluates every rule on a %i by %i grid', size => {
    const free = size % 2 ? Math.floor(size * size / 2) : null
    const numbers = Array.from({ length: size * size }, (_, i) => i === free ? null : 1000 + i)
    const sizedBoard = { id: String(size), name: String(size), numbers }
    const enabled: RuleId[] = ['corners', 'full', 'rows', 'columns', 'diagonals', 'double-diagonals']
    const allCalls = numbers.filter((number): number is number => number !== null)
    const results = evaluateBoard(sizedBoard, allCalls, enabled)
    expect(results).toHaveLength(6)
    expect(results.every(item => item.remaining === 0)).toBe(true)
    expect(results.find(item => item.ruleId === 'double-diagonals')?.winningCells).toHaveLength(size * 2 - (free === null ? 0 : 1))
    const alternatives = getAlternatives(size)
    for (const rule of enabled) {
      const cells = alternatives[rule][0]
      const callsForRule = cells.filter(index => index !== free).map(index => numbers[index] as number)
      expect(evaluateBoard(sizedBoard, callsForRule, [rule])[0].remaining).toBe(0)
      const undone = evaluateBoard(sizedBoard, callsForRule.slice(1), [rule])[0]
      expect(undone.remaining).toBe(1)
      expect(undone.winningCells).toEqual([])
    }
    const incomplete = evaluateBoard(sizedBoard, allCalls.slice(1), ['full'])[0]
    expect(incomplete.remaining).toBe(1)
    expect(incomplete.winningCells).toEqual([])
    expect(evaluateBoard(sizedBoard, allCalls, [])).toEqual([])
  })
  it('detects wins across mixed board sizes independently', () => {
    const small: Board = { id: '3', name: '3', numbers: [1, 2, 3, 4, null, 5, 6, 7, 8] }
    const even: Board = { id: '4', name: '4', numbers: Array.from({ length: 16 }, (_, i) => i + 1) }
    expect([small, even].map(item => evaluateBoard(item, [1, 2, 3, 4], ['rows'])[0].remaining)).toEqual([0, 0])
    expect([small, even].map(item => evaluateBoard(item, [1, 2], ['rows'])[0].remaining)).toEqual([1, 2])
  })
})

describe('custom rules', () => {
  it.each([3, 4, 5, 6, 7, 8, 9, 10])('tracks custom cells and undo for size %i', size => {
    const free = size % 2 ? Math.floor(size * size / 2) : null
    const numbers = Array.from({ length: size * size }, (_, i) => i === free ? null : i + 1)
    const custom = { id: 'custom:test', name: 'Mi regla', size, cells: [0, size * size - 1], enabled: true }
    const sized = { id: 'sized', name: 'Sized', numbers }
    expect(evaluateBoard(sized, [1], [], [custom])[0]).toMatchObject({ label: 'Mi regla', remaining: 1, winningCells: [] })
    expect(evaluateBoard(sized, [1, size * size], [], [custom])[0]).toMatchObject({ remaining: 0, winningCells: custom.cells })
    expect(evaluateBoard(sized, [], [], [{ ...custom, enabled: false }])).toEqual([])
    expect(evaluateBoard(sized, [], [], [{ ...custom, size: size === 10 ? 3 : 10 }])).toEqual([])
  })
  it('counts the free center in custom rules without requiring a call', () => {
    expect(evaluateBoard(board, [board.numbers[0] as number], [], [{ id: 'custom:free', name: 'Centro', size: 5, cells: [0, 12], enabled: true }])[0]).toMatchObject({ remaining: 0, winningCells: [0, 12] })
  })
})
