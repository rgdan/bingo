import type { Board } from '../boards/types'
import { getFreeIndex, getGridSize } from '../boards/utils/grid'
import { getAlternatives, PATTERNS, type RuleId } from './definitions'

export type PatternResult = {
  ruleId: RuleId
  label: string
  remaining: number
  winningCells: number[]
}

export function evaluateBoard(board: Board, called: number[], rules: RuleId[]): PatternResult[] {
  const marked = new Set(called)
  const size = getGridSize(board.numbers)
  const freeIndex = getFreeIndex(size)
  const patterns = getAlternatives(size)
  return PATTERNS.filter(pattern => rules.includes(pattern.id)).map(pattern => {
    const alternatives = patterns[pattern.id]
    const missing = alternatives.map(cells => cells.filter(index => index !== freeIndex && !marked.has(board.numbers[index] as number)).length)
    return {
      ruleId: pattern.id,
      label: pattern.label,
      remaining: Math.min(...missing),
      winningCells: [...new Set(alternatives.flatMap((cells, index) => missing[index] === 0 ? cells : []))],
    }
  })
}
