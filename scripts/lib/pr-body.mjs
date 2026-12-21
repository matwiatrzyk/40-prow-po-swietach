// Wspólne funkcje: czytanie opisu PR-a, sekcje, zakres, dopasowanie ścieżek.
// Bez zależności z npm, działa na Node 20+.

export const REQUIRED_SECTIONS = [
  'Co zmienia',
  'Ryzyka',
  'Dowód',
  'Odstępstwa i decyzje',
  'Jak cofnąć',
  'Potrzebuję od ciebie',
]

const PLACEHOLDERS = new Set(['', '-', '–', '—', '...', '…', 'todo', 'tbd', 'n/d', 'nd', 'uzupełnij', 'tu wpisz'])

export function stripComments(text) {
  return String(text ?? '').replace(/<!--[\s\S]*?-->/g, '').replace(/\r\n/g, '\n')
}

// Zwraca mapę: nazwa sekcji (z nagłówka ## lub ###) -> treść bez komentarzy.
export function parseSections(body) {
  const text = stripComments(body)
  const sections = new Map()
  let current = null
  for (const line of text.split('\n')) {
    const h = line.match(/^#{2,3}\s+(.+?)\s*#*\s*$/)
    if (h) {
      current = normalizeHeading(h[1])
      sections.set(current, '')
      continue
    }
    if (current) sections.set(current, sections.get(current) + line + '\n')
  }
  for (const [k, v] of sections) sections.set(k, v.trim())
  return sections
}

export function normalizeHeading(h) {
  return h.replace(/[*_`:]/g, '').trim().toLowerCase()
}

export function isEmptyContent(content) {
  const flat = content.replace(/^[\s>*-]+|[\s.]+$/g, '').trim().toLowerCase()
  return PLACEHOLDERS.has(flat)
}

// Sprawdza sekcje. Zwraca listę błędów (pusta = OK).
export function checkDescription(body) {
  const errors = []
  if (!stripComments(body).trim()) return ['Opis PR-a jest pusty. Wypełnij szablon z .github/pull_request_template.md.']
  const sections = parseSections(body)
  for (const name of REQUIRED_SECTIONS) {
    const key = normalizeHeading(name)
    if (!sections.has(key)) errors.push(`Brak sekcji „${name}” (nagłówek „## ${name}”).`)
    else if (isEmptyContent(sections.get(key))) errors.push(`Sekcja „${name}” jest pusta. Jeśli nie dotyczy, napisz „Brak” i dlaczego.`)
  }
  if (!parseScope(body)) errors.push('Brak linijki „Zakres:” ze ścieżkami, których dotyczy zadanie (np. „Zakres: src/cart/**”).')
  return errors
}

// Linijka „Zakres: a/**, b/c.ts” poza komentarzami. Zwraca tablicę wzorców albo null.
export function parseScope(body) {
  const m = stripComments(body).match(/^[ \t]*\**zakres\**[ \t]*:[ \t]*(\S.*)$/im)
  if (!m) return null
  const globs = m[1].split(/[,\s]+/).map(s => s.replace(/[`'"]/g, '').trim()).filter(Boolean)
  return globs.length ? globs : null
}

// Minimalny glob: ** dowolne katalogi, * w obrębie katalogu, ? jeden znak.
export function globToRegExp(glob) {
  let g = glob.replace(/^\.\//, '')
  if (g.endsWith('/')) g += '**'
  let re = ''
  for (let i = 0; i < g.length; i++) {
    const c = g[i]
    if (c === '*') {
      if (g[i + 1] === '*') {
        i++
        if (g[i + 1] === '/') { i++; re += '(?:.*/)?' } else re += '.*'
      } else re += '[^/]*'
    } else if (c === '?') re += '[^/]'
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&')
  }
  return new RegExp('^' + re + '$')
}

export function matchesAny(file, globs) {
  return globs.some(g => globToRegExp(g).test(file))
}
