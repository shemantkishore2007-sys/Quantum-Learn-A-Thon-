import type { Basis } from './bb84'

export type PolarizationId = 'H' | 'V' | 'D' | 'A'

export const POLARIZATION_STATES = [
  {
    id: 'H' as const,
    symbol: '↔',
    name: 'Horizontal',
    basis: '+' as const,
    bit: 0,
    angle: '0°',
    radians: 0,
    ket: '|H⟩',
    description: 'Horizontal polarization'
  },
  {
    id: 'V' as const,
    symbol: '↕',
    name: 'Vertical',
    basis: '+' as const,
    bit: 1,
    angle: '90°',
    radians: Math.PI / 2,
    ket: '|V⟩',
    description: 'Vertical polarization'
  },
  {
    id: 'D' as const,
    symbol: '↗',
    name: 'Diagonal',
    basis: '×' as const,
    bit: 0,
    angle: '+45°',
    radians: Math.PI / 4,
    ket: '|D⟩',
    description: 'Diagonal polarization'
  },
  {
    id: 'A' as const,
    symbol: '↘',
    name: 'Anti-diagonal',
    basis: '×' as const,
    bit: 1,
    angle: '-45°',
    radians: -Math.PI / 4,
    ket: '|A⟩',
    description: 'Anti-diagonal polarization'
  }
] as const

export function photonSymbol(bit: number, basis: Basis): string {
  if (basis === '+') {
    return bit === 0 ? '↔' : '↕'
  }
  return bit === 0 ? '↗' : '↘'
}

export function polarizationId(bit: number, basis: Basis): PolarizationId {
  if (basis === '+') {
    return bit === 0 ? 'H' : 'V'
  }
  return bit === 0 ? 'D' : 'A'
}

export function polarizationRadians(bit: number, basis: Basis): number {
  const id = polarizationId(bit, basis)
  return POLARIZATION_STATES.find(state => state.id === id)!.radians
}

export function polarizationLabel(bit: number, basis: Basis): string {
  const id = polarizationId(bit, basis)
  const state = POLARIZATION_STATES.find(item => item.id === id)!
  return `${state.symbol} ${state.name}`
}
