import { describe, expect, it } from 'vitest'
import type { Board } from '../boards/types'
import { evaluateBoard } from './detection'
import type { RuleId } from './definitions'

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
