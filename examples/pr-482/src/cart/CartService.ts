import { roundMoney } from '../money/rounding'
import { applyDiscount, type DiscountResult } from './discounts/DiscountEngine'

export interface CartItem { name: string; price: number; qty: number }

export function subtotal(items: CartItem[]): number {
  return roundMoney(items.reduce((sum, i) => sum + i.price * i.qty, 0))
}

export function checkoutTotal(items: CartItem[], code?: string): DiscountResult {
  const sum = subtotal(items)
  if (!code) return { total: sum, discount: 0 }
  return applyDiscount(sum, code)
}
