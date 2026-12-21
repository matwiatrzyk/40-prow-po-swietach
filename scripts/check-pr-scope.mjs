#!/usr/bin/env node
// Check zakresu: każdy zmieniony plik spoza „Zakres:” musi być wymieniony w sekcji „Odstępstwa i decyzje”
// (pełną ścieżką, katalogiem z ukośnikiem na końcu albo wzorcem).
// Użycie: node scripts/check-pr-scope.mjs <plik-z-opisem> <plik-z-listą-zmienionych-plików>
//   (opis może też przyjść w PR_BODY, lista plików w CHANGED_FILES, jeden plik w linii)
// Sprawdza, czy odstępstwo jest zgłoszone. Nie sprawdza, czy jest dobre.
import { readFileSync } from 'node:fs'
import { checkScope } from './lib/scope.mjs'

const [bodyFile, filesFile] = process.argv.slice(2)
const body = bodyFile ? readFileSync(bodyFile, 'utf8') : process.env.PR_BODY ?? ''
const files = (filesFile ? readFileSync(filesFile, 'utf8') : process.env.CHANGED_FILES ?? '')
  .split('\n').map(s => s.trim()).filter(Boolean)

const { errors, outside } = checkScope(body, files)
if (errors.length) {
  console.error('Pliki spoza zakresu bez wpisu w „Odstępstwach i decyzjach”:')
  for (const e of errors) console.error(`- ${e}`)
  console.error('\nDopisz je w sekcji „Odstępstwa i decyzje” z jednym zdaniem: co zmieniono i dlaczego. Albo rozszerz „Zakres:”, jeśli należą do zadania.')
  process.exit(1)
}
console.log(outside.length
  ? `Pliki spoza zakresu (${outside.length}) są wymienione w „Odstępstwach”: ${outside.join(', ')}`
  : 'Wszystkie zmienione pliki są w zakresie.')
