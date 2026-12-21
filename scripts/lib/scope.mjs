import { parseScope, parseSections, normalizeHeading, matchesAny, globToRegExp } from './pr-body.mjs'

// Ścieżki wymienione w tekście: wszystko, co wygląda na plik, katalog albo wzorzec.
export function mentionedPaths(text) {
  const tokens = String(text).match(/[\w.@*?\-/]+\/[\w.@*?\-/]*|[\w@*?\-]+\.[a-z0-9]{1,8}\b/gi) ?? []
  return tokens.map(t => t.replace(/^\.\//, '').replace(/[.,;:)]+$/, ''))
}

// Wzorzec, który pasuje do wszystkiego („**”, „*”, „**/*”), nie jest zgłoszeniem odstępstwa.
export function isCatchAll(m) {
  return /^[*/.]+$/.test(m.replace(/^\.\//, ''))
}

function covered(file, mentions) {
  return mentions.filter(m => !isCatchAll(m)).some(m => {
    if (m === file) return true
    if (m.endsWith('/') && file.startsWith(m)) return true
    if (/[*?]/.test(m)) return globToRegExp(m).test(file)
    return false
  })
}

export function checkScope(body, files) {
  const scope = parseScope(body)
  if (!scope) return { errors: ['Brak linijki „Zakres:” w opisie PR-a, więc nie wiadomo, co jest poza zakresem.'], outside: [] }
  const outside = files.filter(f => !matchesAny(f, scope))
  const deviations = parseSections(body).get(normalizeHeading('Odstępstwa i decyzje')) ?? ''
  const mentions = mentionedPaths(deviations)
  const errors = outside.filter(f => !covered(f, mentions))
  return { errors, outside }
}
