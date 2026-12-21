import { describe, it, expect } from 'vitest'
import { roundMoney } from './rounding'

describe('roundMoney', () => {
  it('zaokrągla do groszy', () => {
    expect(roundMoney(10.004)).toBe(10)
  })
})
