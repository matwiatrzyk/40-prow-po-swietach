import { roundMoney } from '../../money/rounding'
import { findCode } from './codes'

export interface DiscountResult { total: number; discount: number; error?: 'UNKNOWN_CODE' | 'MIN_ORDER' }

export function applyDiscount(total: number, input: string): DiscountResult {
  const code = findCode(input)
  if (!code) return { total, discount: 0, error: 'UNKNOWN_CODE' }

  if (code.kind === 'percent') {
    const discount = roundMoney(total * code.value / 100)
    return { total: roundMoney(total - discount), discount }
  }

  if (total < code.minOrder) return { total, discount: 0, error: 'MIN_ORDER' }
  return { total: roundMoney(total - code.value), discount: code.value }
}
