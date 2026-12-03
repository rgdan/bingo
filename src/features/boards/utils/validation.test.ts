import { describe, expect, it } from 'vitest'
import { nextBoardName, validateBoard } from './validation'

const valid = () => Array.from({ length: 25 }, (_, i) => i === 12 ? null : (i % 5) * 15 + Math.floor(i / 5) + 1)

describe('board validation', () => {
  it('accepts a complete traditional board', () => expect(validateBoard(valid())).toBeNull())
  it('accepts unique whole numbers in any column', () => {
    const numbers = valid()
    numbers[0] = 999
    numbers[1] = 0
    numbers[2] = -42
    expect(validateBoard(numbers)).toBeNull()
  })
  it('rejects missing cells, wrong center, duplicates and invalid numbers', () => {
    for (const [index, value] of [[0, null], [12, 33], [5, 1], [1, 16.5], [0, Infinity], [0, Number.MAX_SAFE_INTEGER + 1]] as const) {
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
