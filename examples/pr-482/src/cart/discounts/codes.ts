export type DiscountCode =
  | { code: 'WINTER10'; kind: 'percent'; value: 10 }
  | { code: 'MINUS20'; kind: 'amount'; value: 20; minOrder: 100 }

export const CODES: Record<string, DiscountCode> = {
  WINTER10: { code: 'WINTER10', kind: 'percent', value: 10 },
  MINUS20: { code: 'MINUS20', kind: 'amount', value: 20, minOrder: 100 },
}

export function findCode(input: string): DiscountCode | null {
  const key = input.trim().toUpperCase()
  return CODES[key] ?? null
}
