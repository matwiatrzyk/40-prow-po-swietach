import { defineConfig } from 'vitest/config'

// TESTY=agenta uruchamia testy z pierwszej wersji PR-a (DiscountEngine.agent.test.ts),
// bez zmiennej: testy po dopisaniu asercji (DiscountEngine.test.ts).
const agenta = process.env.TESTY === 'agenta'

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    exclude: agenta ? ['src/**/DiscountEngine.test.ts'] : ['src/**/*.agent.test.ts'],
  },
})
