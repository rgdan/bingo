import type { Board } from '../types'

export function validateBoard(numbers: (number | null)[]): string | null {
  if (numbers.length !== 25 || numbers[12] !== null) return 'El tablero debe tener 24 números y un centro libre.'
  const seen = new Set<number>()
  for (let i = 0; i < numbers.length; i++) {
    if (i === 12) continue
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
