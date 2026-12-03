import { describe, expect, it } from 'vitest'
import { nextBoardName, validateBoard } from './validation'

const valid = () => Array.from({ length: 25 }, (_, i) => i === 12 ? null : (i % 5) * 15 + Math.floor(i / 5) + 1)

describe('board validation', () => {
  it('accepts a complete traditional board', () => expect(validateBoard(valid())).toBeNull())
  it('rejects missing cells, wrong center, ranges, duplicates and fractions', () => {
    for (const [index, value] of [[0, null], [12, 33], [0, 16], [5, 1], [1, 16.5]] as const) {
      const numbers = valid()
      numbers[index] = value
      expect(validateBoard(numbers)).not.toBeNull()
    }
    expect(validateBoard(valid().slice(0, 24))).not.toBeNull()
  })
  it('uses the first available default name', () => {
    expect(nextBoardName([{ id: '1', name: 'Tablero 1', numbers: valid() }, { id: '3', name: 'Tablero 3', numbers: valid() }])).toBe('Tablero 2')
  })
})
