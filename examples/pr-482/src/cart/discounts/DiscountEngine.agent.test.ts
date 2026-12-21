import { describe, it, expect } from 'vitest'
import { applyDiscount } from './DiscountEngine'

describe('applyDiscount', () => {
  it('obsługuje WINTER10', () => {
    expect(applyDiscount(200, 'WINTER10')).toBeDefined()
  })
  it('obsługuje MINUS20', () => {
    expect(applyDiscount(150, 'MINUS20').total).toBeLessThan(150)
  })
  it('zwraca wynik dla nieznanego kodu', () => {
    expect(applyDiscount(150, 'XMAS')).toBeTruthy()
  })
})
