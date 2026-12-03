import type { Board } from '../types'
import { getFreeIndex, getGridSize } from './grid'

export function validateBoard(numbers: (number | null)[]): string | null {
  const size = getGridSize(numbers)
  if (!Number.isInteger(size) || size < 3 || size > 10) return 'El tablero debe tener entre 3 y 10 casillas por lado.'
  const freeIndex = getFreeIndex(size)
  if (freeIndex !== null && numbers[freeIndex] !== null) return 'El centro debe estar libre.'
  const seen = new Set<number>()
  for (let i = 0; i < numbers.length; i++) {
    if (i === freeIndex) continue
    const number = numbers[i]
    if (number === null || !Number.isSafeInteger(number)) {
      return 'Completa las casillas con números enteros.'
    }
    if (seen.has(number)) return 'No se permiten números repetidos.'
    seen.add(number)
  }
  return null
}

export function nextBoardName(boards: Board[]): string {
  const names = new Set(boards.map(board => board.name))
  let number = 1
  while (names.has(`Tablero ${number}`)) number++
  return `Tablero ${number}`
}
