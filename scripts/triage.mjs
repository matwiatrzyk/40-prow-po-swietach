#!/usr/bin/env node
// Reguła triage'u: kategorię nadaje zmiana (ścieżki plików), nie autor ani agent.
// Użycie: node scripts/triage.mjs <plik-z-listą-zmienionych-plików> [reguły.json]
//   env: PR_AUTHOR (np. dependabot[bot]), UPDATE_TYPE (z dependabot/fetch-metadata), GITHUB_OUTPUT (opcjonalnie)
// Wypisuje kategorię PR-a i uzasadnienie dla każdego pliku.
import { readFileSync, appendFileSync } from 'node:fs'
import { triage } from './lib/triage.mjs'

const [filesFile, rulesFile = '.github/triage-rules.json'] = process.argv.slice(2)
const files = readFileSync(filesFile ?? 0, 'utf8').split('\n').map(s => s.trim()).filter(Boolean)
const config = JSON.parse(readFileSync(rulesFile, 'utf8'))

const result = triage(files, config, { author: process.env.PR_AUTHOR ?? '', updateType: process.env.UPDATE_TYPE ?? '' })
console.log(`Kategoria PR-a: ${result.category.label}`)
for (const f of result.files) console.log(`  ${f.category.padEnd(18)} ${f.file}`)

if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `category=${result.category.id}\nlabel=${result.category.label}\nauto_merge=${result.category.autoMerge ? 'true' : 'false'}\n`)
}
