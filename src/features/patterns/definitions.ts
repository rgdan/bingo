export type RuleId = 'corners' | 'full' | 'rows' | 'columns' | 'diagonals' | 'double-diagonals'

export function getAlternatives(size: number): Record<RuleId, number[][]> {
  const rows = Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, column) => row * size + column))
  const columns = Array.from({ length: size }, (_, column) => Array.from({ length: size }, (_, row) => row * size + column))
  const diagonals = [Array.from({ length: size }, (_, i) => i * size + i), Array.from({ length: size }, (_, i) => i * size + size - 1 - i)]
  return {
    corners: [[0, size - 1, size * (size - 1), size * size - 1]],
    full: [rows.flat()], rows, columns, diagonals,
    'double-diagonals': [[...new Set(diagonals.flat())]],
  }
}

const preview = getAlternatives(5)
export const PATTERNS: { id: RuleId; label: string; preview: number[] }[] = [
  { id: 'corners', label: 'Cuatro esquinas', preview: preview.corners[0] },
  { id: 'full', label: 'Tablero lleno', preview: preview.full[0] },
  { id: 'rows', label: 'Hileras', preview: preview.rows[2] },
  { id: 'columns', label: 'Columnas', preview: preview.columns[2] },
  { id: 'diagonals', label: 'Diagonales', preview: preview.diagonals[0] },
  { id: 'double-diagonals', label: 'Dos diagonales', preview: preview['double-diagonals'][0] },
]
