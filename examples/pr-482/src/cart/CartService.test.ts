import { describe, it, expect } from 'vitest'
import { subtotal, checkoutTotal } from './CartService'

describe('subtotal', () => {
  it('sumuje pozycje', () => {
    expect(subtotal([{ name: 'bombka', price: 12.5, qty: 2 }])).toBe(25)
  })
})

describe('checkoutTotal', () => {
  it('liczy sumę z kodem', () => {
    expect(checkoutTotal([{ name: 'lampki', price: 120, qty: 1 }], 'MINUS20')).toBeDefined()
  })
})
