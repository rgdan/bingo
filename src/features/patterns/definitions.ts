export type RuleId = 'corners' | 'full' | 'rows' | 'columns' | 'diagonals' | 'double-diagonals'

const rows = Array.from({ length: 5 }, (_, row) => Array.from({ length: 5 }, (_, column) => row * 5 + column))
const columns = Array.from({ length: 5 }, (_, column) => Array.from({ length: 5 }, (_, row) => row * 5 + column))
const diagonals = [[0, 6, 12, 18, 24], [4, 8, 12, 16, 20]]

export const PATTERNS: { id: RuleId; label: string; preview: number[] }[] = [
  { id: 'corners', label: 'Cuatro esquinas', preview: [0, 4, 20, 24] },
  { id: 'full', label: 'Tablero lleno', preview: rows.flat() },
  { id: 'rows', label: 'Hileras', preview: rows[2] },
  { id: 'columns', label: 'Columnas', preview: columns[2] },
  { id: 'diagonals', label: 'Diagonales', preview: diagonals[0] },
  { id: 'double-diagonals', label: 'Dos diagonales', preview: [...new Set(diagonals.flat())] },
]

export const ALTERNATIVES: Record<RuleId, number[][]> = {
  corners: [PATTERNS[0].preview],
  full: [PATTERNS[1].preview],
  rows,
  columns,
  diagonals,
  'double-diagonals': [PATTERNS[5].preview],
}
