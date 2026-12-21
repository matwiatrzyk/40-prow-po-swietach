#!/usr/bin/env node
// Check opisu PR-a: wszystkie sekcje szablonu są i nie są puste, jest linijka „Zakres:”.
// Użycie: node scripts/check-pr-description.mjs [plik]   (bez pliku: PR_BODY albo stdin)
// Sprawdza formę, nie prawdę: nie wie, czy w „Odstępstwach” jest cała prawda.
import { readFileSync } from 'node:fs'
import { checkDescription } from './lib/pr-body.mjs'

const file = process.argv[2]
const body = file ? readFileSync(file, 'utf8') : (process.env.PR_BODY ?? readFileSync(0, 'utf8'))

const errors = checkDescription(body)
if (errors.length) {
  console.error('Opis PR-a nie spełnia szablonu:')
  for (const e of errors) console.error(`- ${e}`)
  process.exit(1)
}
console.log('Opis PR-a ma wszystkie sekcje szablonu.')
