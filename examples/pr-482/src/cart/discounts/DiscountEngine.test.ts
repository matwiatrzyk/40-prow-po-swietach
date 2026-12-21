import { describe, it, expect } from 'vitest'
import { applyDiscount } from './DiscountEngine'

describe('applyDiscount', () => {
  it('WINTER10 odejmuje 10%', () => {
    expect(applyDiscount(200, 'WINTER10')).toEqual({ total: 180, discount: 20 })
  })
  it('MINUS20 odejmuje 20 zł od zamówień od 100 zł', () => {
    expect(applyDiscount(150, 'MINUS20')).toEqual({ total: 130, discount: 20 })
    expect(applyDiscount(100, 'MINUS20').total).toBe(80)
  })
  it('MINUS20 poniżej 100 zł nie działa', () => {
    expect(applyDiscount(99.99, 'MINUS20')).toEqual({ total: 99.99, discount: 0, error: 'MIN_ORDER' })
  })
  it('nieznany kod nie zmienia sumy', () => {
    expect(applyDiscount(150, 'XMAS')).toEqual({ total: 150, discount: 0, error: 'UNKNOWN_CODE' })
  })
})
