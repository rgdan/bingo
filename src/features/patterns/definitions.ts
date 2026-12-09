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

export type CustomRule = {
  id: string
  name: string
  size: number
  cells: number[]
  enabled: boolean
}

export function isCustomRule(value: unknown): value is CustomRule {
  if (!value || typeof value !== 'object') return false
  const rule = value as CustomRule
  return typeof rule.id === 'string' && rule.id.startsWith('custom:') && rule.id.length > 7
    && typeof rule.name === 'string' && rule.name.trim().length > 0 && rule.name.length <= 80
    && Number.isInteger(rule.size) && rule.size >= 3 && rule.size <= 10
    && typeof rule.enabled === 'boolean' && Array.isArray(rule.cells) && rule.cells.length > 0
    && rule.cells.every(cell => Number.isInteger(cell) && cell >= 0 && cell < rule.size * rule.size)
    && new Set(rule.cells).size === rule.cells.length
}
