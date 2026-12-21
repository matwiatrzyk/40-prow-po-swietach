#!/usr/bin/env node
// Hook PreToolUse dla Claude Code: zanim agent wykona `gh pr create`, sprawdza opis według szablonu.
// Kod wyjścia 2 blokuje komendę, a treść błędu trafia do agenta, który poprawia opis.
// Działa tylko dla `gh pr create` w terminalu. PR założony inną drogą (np. przez MCP) złapie dopiero check w CI.
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()
const { checkDescription } = await import(pathToFileURL(resolve(root, 'scripts/lib/pr-body.mjs')).href)
const { extractPrBody } = await import(pathToFileURL(resolve(root, 'scripts/lib/gh-command.mjs')).href)

let input
try { input = JSON.parse(readFileSync(0, 'utf8')) } catch { process.exit(0) }
if (input.tool_name !== 'Bash') process.exit(0)

const command = input.tool_input?.command ?? ''
if (!/\bgh\s+pr\s+create\b/.test(command)) process.exit(0)

const found = extractPrBody(command)
if (found.kind === 'unknown') process.exit(0) // np. opis w zmiennej: nie zgadujemy, sprawdzi CI
if (found.kind === 'none') {
  console.error('Blokuję `gh pr create`: brak opisu PR-a. Podaj opis według .github/pull_request_template.md w --body albo --body-file.')
  process.exit(2)
}

let body = found.body
if (found.kind === 'file') {
  const p = resolve(input.cwd ?? root, found.path)
  if (!existsSync(p)) process.exit(0)
  body = readFileSync(p, 'utf8')
}

const errors = checkDescription(body)
if (errors.length) {
  console.error('Blokuję `gh pr create`: opis nie spełnia szablonu z .github/pull_request_template.md.')
  for (const e of errors) console.error(`- ${e}`)
  console.error('Popraw opis i spróbuj jeszcze raz.')
  process.exit(2)
}
process.exit(0)
