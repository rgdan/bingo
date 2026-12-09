import type { Board } from '../boards/types'
import { getFreeIndex, getGridSize } from '../boards/utils/grid'
import { getAlternatives, PATTERNS, type RuleId, type CustomRule } from './definitions'

export type PatternResult = {
  ruleId: string
  label: string
  remaining: number
  winningCells: number[]
}

export function evaluateBoard(board: Board, called: number[], rules: RuleId[], customRules: CustomRule[] = []): PatternResult[] {
  const marked = new Set(called)
  const size = getGridSize(board.numbers)
  const freeIndex = getFreeIndex(size)
  const patterns = getAlternatives(size)
  const enabled = [
    ...PATTERNS.filter(pattern => rules.includes(pattern.id)).map(pattern => ({ id: pattern.id, label: pattern.label, alternatives: patterns[pattern.id] })),
    ...customRules.filter(rule => rule.enabled && rule.size === size).map(rule => ({ id: rule.id, label: rule.name, alternatives: [rule.cells] })),
  ]
  return enabled.map(pattern => {
    const alternatives = pattern.alternatives
    const missing = alternatives.map(cells => cells.filter(index => index !== freeIndex && !marked.has(board.numbers[index] as number)).length)
    return {
      ruleId: pattern.id,
      label: pattern.label,
      remaining: Math.min(...missing),
      winningCells: [...new Set(alternatives.flatMap((cells, index) => missing[index] === 0 ? cells : []))],
    }
  })
}
