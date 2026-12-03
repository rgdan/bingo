export function getGridSize(numbers: readonly unknown[]): number {
  return Math.sqrt(numbers.length)
}

export function getFreeIndex(size: number): number | null {
  return size % 2 === 1 ? Math.floor(size * size / 2) : null
}

export function getColumnLabels(size: number): string[] {
  return size === 5 ? ['B', 'I', 'N', 'G', 'O'] : Array.from({ length: size }, (_, index) => String(index + 1))
}

export function resizeBoard(numbers: string[], targetSize: number): string[] {
  const oldSize = getGridSize(numbers)
  const oldFree = getFreeIndex(oldSize)
  const newFree = getFreeIndex(targetSize)
  return Array.from({ length: targetSize * targetSize }, (_, index) => {
    const row = Math.floor(index / targetSize)
    const column = index % targetSize
    const oldIndex = row * oldSize + column
    return index === newFree || row >= oldSize || column >= oldSize || oldIndex === oldFree ? '' : numbers[oldIndex]
  })
}
