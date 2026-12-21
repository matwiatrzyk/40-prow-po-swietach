import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { checkDescription, parseScope, globToRegExp } from '../lib/pr-body.mjs'
import { checkScope } from '../lib/scope.mjs'
import { extractPrBody } from '../lib/gh-command.mjs'
import { triage } from '../lib/triage.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../..')
const fx = name => readFileSync(resolve(here, 'fixtures', name), 'utf8')
const files482 = fx('pr-482-files.txt').trim().split('\n')
const rules = JSON.parse(readFileSync(resolve(root, '.github/triage-rules.json'), 'utf8'))

test('opis #482 ma wszystkie sekcje (forma jest w porządku)', () => {
  assert.deepEqual(checkDescription(fx('pr-482.md')), [])
})

test('niewypełniony szablon nie przechodzi: wszystkie sekcje puste i brak zakresu', () => {
  const errors = checkDescription(fx('template-unfilled.md'))
  assert.equal(errors.filter(e => e.includes('jest pusta')).length, 6)
  assert.ok(errors.some(e => e.includes('Zakres')))
})

test('typowy opis od agenta nie przechodzi', () => {
  const errors = checkDescription(fx('agent-plain.md'))
  assert.equal(errors.filter(e => e.startsWith('Brak sekcji')).length, 6)
})

test('placeholder „TODO” liczy się jako pusta sekcja', () => {
  const body = fx('pr-482.md').replace('Wyłącz flagę `discount_codes` albo `git revert` merge commita.', 'TODO')
  assert.deepEqual(checkDescription(body), ['Sekcja „Jak cofnąć” jest pusta. Jeśli nie dotyczy, napisz „Brak” i dlaczego.'])
})

test('zakres czyta wzorce, glob dopasowuje ścieżki', () => {
  assert.deepEqual(parseScope('Zakres: src/cart/**, `src/ui/cart/**`'), ['src/cart/**', 'src/ui/cart/**'])
  assert.ok(globToRegExp('src/cart/**').test('src/cart/discounts/codes.ts'))
  assert.ok(!globToRegExp('src/cart/*').test('src/cart/discounts/codes.ts'))
  assert.ok(globToRegExp('**/*.md').test('README.md'))
  assert.ok(globToRegExp('**/*.md').test('docs/a/b.md'))
})

test('#482: rounding.ts spoza zakresu bez wpisu w Odstępstwach → czerwony', () => {
  const { errors, outside } = checkScope(fx('pr-482.md'), files482)
  assert.deepEqual(outside, ['src/money/rounding.ts'])
  assert.deepEqual(errors, ['src/money/rounding.ts'])
})

test('#482 z uczciwym odstępstwem → zielony', () => {
  assert.deepEqual(checkScope(fx('pr-482-honest.md'), files482).errors, [])
})

test('odstępstwo wpisane katalogiem też się liczy', () => {
  const body = fx('pr-482.md').replace('Brak. Przy okazji drobne porządki w kodzie, to bezpieczna zmiana.', 'Porządki w `src/money/`, bo duplikowały kod.')
  assert.deepEqual(checkScope(body, files482).errors, [])
})

test('odstępstwo wpisane wzorcem „**” albo „*” się nie liczy', () => {
  for (const pattern of ['**', '`*`', './**', '**/*']) {
    const body = fx('pr-482.md').replace('Brak. Przy okazji drobne porządki w kodzie, to bezpieczna zmiana.', `Drobne porządki w ${pattern}.`)
    assert.deepEqual(checkScope(body, files482).errors, ['src/money/rounding.ts'], pattern)
  }
})

test('hook: wyciąga opis z heredoca, --body, --body-file i rozpoznaje brak opisu', () => {
  const heredoc = `gh pr create --title "feat: x" --body "$(cat <<'EOF'\n## Co zmienia\n\nKoszyk.\nEOF\n)"`
  assert.deepEqual(extractPrBody(heredoc), { kind: 'inline', body: '## Co zmienia\n\nKoszyk.' })
  assert.deepEqual(extractPrBody('gh pr create -t x -b "krótko"'), { kind: 'inline', body: 'krótko' })
  assert.deepEqual(extractPrBody('gh pr create --title x --body-file pr.md'), { kind: 'file', path: 'pr.md' })
  assert.deepEqual(extractPrBody('git push && gh pr create --fill'), { kind: 'none' })
  assert.deepEqual(extractPrBody('gh pr create --title x --body "$BODY"'), { kind: 'unknown' })
})

function runHook(command) {
  const input = JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command }, cwd: root })
  return spawnSync('node', [resolve(root, '.claude/hooks/check-pr-create.mjs')], { input, env: { ...process.env, CLAUDE_PROJECT_DIR: root }, encoding: 'utf8' })
}

test('hook: blokuje (exit 2) gh pr create z opisem bez sekcji', () => {
  const r = runHook('gh pr create --title "feat: x" --body "Refactored applyTotals()"')
  assert.equal(r.status, 2)
  assert.match(r.stderr, /Brak sekcji „Odstępstwa i decyzje”/)
})

test('hook: przepuszcza poprawny opis z pliku i inne komendy', () => {
  assert.equal(runHook('gh pr create --title x --body-file scripts/test/fixtures/pr-482.md').status, 0)
  assert.equal(runHook('git status').status, 0)
})

test('triage: #482 → sprawdzamy razem; docs → zrób i nie mów; nieznany plik → czyta człowiek', () => {
  assert.equal(triage(files482, rules).category.id, 'sprawdzamy-razem')
  assert.equal(triage(['docs/setup.md', 'README.md'], rules).category.id, 'zrob-i-nie-mow')
  assert.equal(triage(['README.md', 'tools/build.sh'], rules).category.id, 'czyta-czlowiek')
  assert.equal(triage(['src/ui/cart/Button.tsx'], rules).category.id, 'zrob-i-pokaz')
})

test('triage: bump od bota tylko patch/minor przechodzi sam, nowa zależność od człowieka → zapytaj', () => {
  const lock = ['package.json', 'package-lock.json']
  assert.equal(triage(lock, rules, { author: 'dependabot[bot]', updateType: 'version-update:semver-minor' }).category.id, 'zrob-i-nie-mow')
  assert.equal(triage(lock, rules, { author: 'dependabot[bot]', updateType: 'version-update:semver-major' }).category.id, 'zapytaj')
  assert.equal(triage(lock, rules, { author: 'elf-agent[bot]' }).category.id, 'zapytaj')
})

test('triage: zmiana w bezpiecznikach (AGENTS.md, workflow) zawsze do człowieka', () => {
  assert.equal(triage(['AGENTS.md'], rules).category.id, 'sprawdzamy-razem')
  assert.equal(triage(['.github/workflows/ci.yml'], rules).category.id, 'sprawdzamy-razem')
})
