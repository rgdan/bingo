import { describe, expect, it } from 'vitest'
import { getColumnLabels, getFreeIndex, getGridSize, resizeBoard } from './grid'
import { validateBoard } from './validation'

describe('grid sizes', () => {
  it.each([3, 4, 5, 6, 7, 8, 9, 10])('validates a %i by %i board and its free cell', size => {
    const free = getFreeIndex(size)
    const numbers = Array.from({ length: size * size }, (_, i) => i === free ? null : i)
    expect(getGridSize(numbers)).toBe(size)
    expect(validateBoard(numbers)).toBeNull()
    const invalid = [...numbers]
    invalid[free ?? 0] = free === null ? null : 999
    expect(validateBoard(invalid)).not.toBeNull()
  })
  it('uses BINGO only for five columns', () => {
    expect(getColumnLabels(5)).toEqual(['B', 'I', 'N', 'G', 'O'])
    expect(getColumnLabels(3)).toEqual(['1', '2', '3'])
  })
  it('preserves coordinates and clears old and new free spaces while resizing', () => {
    const old = ['1', '2', '3', '4', '', '6', '7', '8', '9']
    expect(resizeBoard(old, 4)).toEqual(['1', '2', '3', '', '4', '', '6', '', '7', '8', '9', '', '', '', '', ''])
    expect(resizeBoard(Array.from({ length: 16 }, (_, i) => String(i + 1)), 3)).toEqual(['1', '2', '3', '5', '', '7', '9', '10', '11'])
  })
  it('rejects non-square and out-of-bounds dimensions', () => {
    for (const length of [4, 10, 121]) expect(validateBoard(Array(length).fill(1))).not.toBeNull()
  })
})
